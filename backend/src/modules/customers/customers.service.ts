import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { Customer, Prisma } from '../../generated/prisma/client';
import { TimelineEventType } from '../../generated/prisma/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { VehiclesService } from '../vehicles/vehicles.service';
import { PRICING_ROLES } from '../../common/constants/role-groups';
import type { Paginated } from '../../common/dto/pagination-query.dto';
import {
  resolveListBranchId,
  singleRecordBranchFilter,
} from '../../common/utils/branch-scope';
import {
  normalizePhone,
  normalizeRegNumber,
} from '../../common/utils/normalize';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.interface';
import type { CreateCustomerDto } from './dto/create-customer.dto';
import type { UpdateCustomerDto } from './dto/update-customer.dto';
import type { CustomerQueryDto } from './dto/customer-query.dto';

/** What a VIP gets when the flag is set without an explicit discount (matches the UI). */
const DEFAULT_VIP_DISCOUNT_PCT = 10;
const TIMELINE_LIMIT = 50;

/** Prisma returns Decimal objects (serialized as strings); the API sends numbers. */
export function toCustomerResponse(customer: Customer) {
  return {
    ...customer,
    totalSpend: customer.totalSpend.toNumber(),
    outstandingBalance: customer.outstandingBalance.toNumber(),
  };
}
export type CustomerResponse = ReturnType<typeof toCustomerResponse>;

function isUniqueViolation(err: unknown): boolean {
  return (
    err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002'
  );
}

/** Blank strings from forms mean "cleared" — store NULL, not "". */
function blankToNull<T extends { place?: string; notes?: string }>(
  patch: T,
): T {
  const out = { ...patch };
  if (out.place === '') (out as Record<string, unknown>).place = null;
  if (out.notes === '') (out as Record<string, unknown>).notes = null;
  return out;
}

@Injectable()
export class CustomersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    @Inject(forwardRef(() => VehiclesService))
    private readonly vehicles: VehiclesService,
  ) {}

  /** GET /customers — branch-scoped, searchable, paginated. */
  async list(
    user: AuthenticatedUser,
    query: CustomerQueryDto,
  ): Promise<Paginated<CustomerResponse>> {
    const branchId = resolveListBranchId(user, query.branchId);
    const search = query.search?.trim();

    const where: Prisma.CustomerWhereInput = { branchId };
    if (query.vip) where.isVip = true;
    if (search) {
      const phoneQuery = normalizePhone(search) as string;
      const regQuery = normalizeRegNumber(search) as string;
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { place: { contains: search, mode: 'insensitive' } },
        ...(phoneQuery ? [{ phone: { contains: phoneQuery } }] : []),
        // §5: "instant search by name/phone/vehicle reg"
        ...(regQuery
          ? [{ vehicles: { some: { regNumber: { contains: regQuery } } } }]
          : []),
      ];
    }

    const orderBy: Prisma.CustomerOrderByWithRelationInput =
      query.sort === 'name'
        ? { name: 'asc' }
        : query.sort === 'spend'
          ? { totalSpend: 'desc' }
          : query.sort === 'outstanding'
            ? { outstandingBalance: 'desc' }
            : { lastVisit: { sort: 'desc', nulls: 'last' } };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.customer.findMany({
        where,
        orderBy: [orderBy, { createdAt: 'desc' }],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.prisma.customer.count({ where }),
    ]);

    return {
      items: rows.map(toCustomerResponse),
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  /** GET /customers/:id — profile + vehicles + timeline + totals (§5). */
  async findProfile(user: AuthenticatedUser, id: string) {
    const customer = await this.assertInBranch(user, id);

    const [vehicles, timeline] = await Promise.all([
      this.vehicles.findByCustomer(id),
      this.prisma.customerTimelineEvent.findMany({
        where: { customerId: id },
        orderBy: { createdAt: 'desc' },
        take: TIMELINE_LIMIT,
      }),
    ]);

    return {
      ...toCustomerResponse(customer),
      vehicles,
      timeline,
      invoices: [], // Billing lands in Phase 3
    };
  }

  /** POST /customers */
  async create(user: AuthenticatedUser, dto: CreateCustomerDto) {
    const isVip = dto.isVip ?? false;
    const discountPct =
      dto.discountPct ?? (isVip ? DEFAULT_VIP_DISCOUNT_PCT : 0);

    // Reception may add customers, but only management may grant a discount.
    if ((isVip || discountPct > 0) && !PRICING_ROLES.includes(user.role)) {
      throw new ForbiddenException(
        'Only an Owner, Admin or Manager can create VIP or discounted customers',
      );
    }

    const data = blankToNull(dto);
    try {
      const customer = await this.prisma.customer.create({
        data: {
          ...data,
          isVip,
          discountPct,
          branchId: user.branchId,
          timeline: {
            create: {
              type: TimelineEventType.NOTE,
              description: 'Customer created',
            },
          },
        },
      });

      await this.audit.record({
        userId: user.id,
        branchId: user.branchId,
        action: 'customer.create',
        entity: 'Customer',
        entityId: customer.id,
        meta: { name: customer.name, phone: customer.phone },
      });
      return toCustomerResponse(customer);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException(
          'A customer with this phone number already exists',
        );
      }
      throw err;
    }
  }

  /** PATCH /customers/:id */
  async update(user: AuthenticatedUser, id: string, dto: UpdateCustomerDto) {
    const existing = await this.assertInBranch(user, id);

    const pricingChanged =
      (dto.isVip !== undefined && dto.isVip !== existing.isVip) ||
      (dto.discountPct !== undefined &&
        dto.discountPct !== existing.discountPct);
    if (pricingChanged && !PRICING_ROLES.includes(user.role)) {
      throw new ForbiddenException(
        'Only an Owner, Admin or Manager can change VIP status or discounts',
      );
    }

    const patch = blankToNull(dto);
    // Toggling VIP from the profile drawer sends only `isVip` — keep the
    // discount in step with it unless the caller set one explicitly.
    if (
      dto.isVip !== undefined &&
      dto.isVip !== existing.isVip &&
      dto.discountPct === undefined
    ) {
      patch.discountPct = dto.isVip
        ? existing.discountPct > 0
          ? existing.discountPct
          : DEFAULT_VIP_DISCOUNT_PCT
        : 0;
    }

    const changes: Record<string, { from: unknown; to: unknown }> = {};
    for (const [key, to] of Object.entries(patch)) {
      if (to === undefined) continue;
      const from = existing[key as keyof Customer];
      if (from !== to) changes[key] = { from, to };
    }
    if (Object.keys(changes).length === 0) return toCustomerResponse(existing);

    try {
      const customer = await this.prisma.customer.update({
        where: { id },
        data: patch,
      });
      await this.audit.record({
        userId: user.id,
        branchId: customer.branchId,
        action: 'customer.update',
        entity: 'Customer',
        entityId: id,
        meta: { changes } as Prisma.InputJsonObject,
      });
      return toCustomerResponse(customer);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException(
          'A customer with this phone number already exists',
        );
      }
      throw err;
    }
  }

  /**
   * Loads a customer the caller is allowed to see, or 404s. Also used by
   * VehiclesService so it never reads the customers table itself (§3).
   */
  async assertInBranch(user: AuthenticatedUser, id: string) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, ...singleRecordBranchFilter(user) },
    });
    if (!customer) throw new NotFoundException('Customer not found');
    return customer;
  }
}
