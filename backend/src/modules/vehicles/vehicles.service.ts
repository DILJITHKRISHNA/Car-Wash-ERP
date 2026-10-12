import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { Prisma, Vehicle } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CustomersService } from '../customers/customers.service';
import type { Paginated } from '../../common/dto/pagination-query.dto';
import {
  resolveListBranchId,
  singleRecordBranchFilter,
} from '../../common/utils/branch-scope';
import { normalizeRegNumber } from '../../common/utils/normalize';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.interface';
import type { CreateVehicleDto } from './dto/create-vehicle.dto';
import type { UpdateVehicleDto } from './dto/update-vehicle.dto';
import type { VehicleQueryDto } from './dto/vehicle-query.dto';

const OWNER_SUMMARY = {
  select: { id: true, name: true, phone: true },
} as const;

function isUniqueViolation(err: unknown): boolean {
  return (
    err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002'
  );
}

@Injectable()
export class VehiclesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    @Inject(forwardRef(() => CustomersService))
    private readonly customers: CustomersService,
  ) {}

  /** Used by the customer profile (GET /customers/:id). */
  findByCustomer(customerId: string): Promise<Vehicle[]> {
    return this.prisma.vehicle.findMany({
      where: { customerId },
      orderBy: { createdAt: 'asc' },
    });
  }

  /** GET /vehicles — branch-scoped through the owning customer. */
  async list(
    user: AuthenticatedUser,
    query: VehicleQueryDto,
  ): Promise<
    Paginated<
      Prisma.VehicleGetPayload<{ include: { customer: typeof OWNER_SUMMARY } }>
    >
  > {
    const branchId = resolveListBranchId(user, query.branchId);
    const search = query.search?.trim();

    const where: Prisma.VehicleWhereInput = { customer: { branchId } };
    if (query.type) where.vehicleType = query.type;
    if (search) {
      const regQuery = normalizeRegNumber(search) as string;
      where.OR = [
        { brand: { contains: search, mode: 'insensitive' } },
        { model: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } },
        ...(regQuery ? [{ regNumber: { contains: regQuery } }] : []),
      ];
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.vehicle.findMany({
        where,
        include: { customer: OWNER_SUMMARY },
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.prisma.vehicle.count({ where }),
    ]);

    return { items, total, page: query.page, limit: query.limit };
  }

  /** GET /vehicles/:id — vehicle + owner + wash/invoice history (§5). */
  async findOne(user: AuthenticatedUser, id: string) {
    const vehicle = await this.prisma.vehicle.findFirst({
      where: { id, customer: singleRecordBranchFilter(user) },
      include: { customer: OWNER_SUMMARY },
    });
    if (!vehicle) throw new NotFoundException('Vehicle not found');

    return {
      ...vehicle,
      jobs: [], // Jobs land in Phase 2
      invoices: [], // Billing lands in Phase 3
    };
  }

  /** POST /customers/:customerId/vehicles */
  async create(
    user: AuthenticatedUser,
    customerId: string,
    dto: CreateVehicleDto,
  ) {
    const customer = await this.customers.assertInBranch(user, customerId);

    try {
      const vehicle = await this.prisma.vehicle.create({
        data: { ...dto, customerId },
        include: { customer: OWNER_SUMMARY },
      });
      await this.audit.record({
        userId: user.id,
        branchId: customer.branchId,
        action: 'vehicle.create',
        entity: 'Vehicle',
        entityId: vehicle.id,
        meta: { customerId, regNumber: vehicle.regNumber },
      });
      return vehicle;
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException(
          'This customer already has a vehicle with that registration number',
        );
      }
      throw err;
    }
  }

  /** PATCH /vehicles/:id */
  async update(user: AuthenticatedUser, id: string, dto: UpdateVehicleDto) {
    const existing = await this.prisma.vehicle.findFirst({
      where: { id, customer: singleRecordBranchFilter(user) },
      include: { customer: { select: { branchId: true } } },
    });
    if (!existing) throw new NotFoundException('Vehicle not found');

    const changes: Record<string, { from: unknown; to: unknown }> = {};
    for (const [key, to] of Object.entries(dto)) {
      if (to === undefined) continue;
      const from = existing[key as keyof Vehicle];
      if (from !== to) changes[key] = { from, to };
    }

    if (Object.keys(changes).length === 0) {
      return this.findOne(user, id);
    }

    try {
      await this.prisma.vehicle.update({ where: { id }, data: dto });
      await this.audit.record({
        userId: user.id,
        branchId: existing.customer.branchId,
        action: 'vehicle.update',
        entity: 'Vehicle',
        entityId: id,
        meta: { changes } as Prisma.InputJsonObject,
      });
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException(
          'This customer already has a vehicle with that registration number',
        );
      }
      throw err;
    }
    return this.findOne(user, id);
  }
}
