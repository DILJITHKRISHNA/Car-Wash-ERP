import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ServiceItem } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import {
  resolveListBranchId,
  singleRecordBranchFilter,
} from '../../common/utils/branch-scope';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.interface';
import type { CreateServiceDto } from './dto/create-service.dto';
import type { UpdateServiceDto } from './dto/update-service.dto';
import type { ServiceQueryDto } from './dto/service-query.dto';

/** Prisma returns price as a Decimal (serialized as a string); the API sends a number. */
export function toServiceResponse(service: ServiceItem) {
  return { ...service, price: service.price.toNumber() };
}
export type ServiceResponse = ReturnType<typeof toServiceResponse>;

function isUniqueViolation(err: unknown): boolean {
  return (
    err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002'
  );
}

@Injectable()
export class ServicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  /** GET /services — grouped by category (enum order), then by name. */
  async list(
    user: AuthenticatedUser,
    query: ServiceQueryDto,
  ): Promise<ServiceResponse[]> {
    const search = query.search?.trim();
    const where: Prisma.ServiceItemWhereInput = {
      branchId: resolveListBranchId(user, query.branchId),
    };
    if (query.active !== undefined) where.active = query.active;
    if (query.category) where.category = query.category;
    if (search) where.name = { contains: search, mode: 'insensitive' };

    const rows = await this.prisma.serviceItem.findMany({
      where,
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
    return rows.map(toServiceResponse);
  }

  /** POST /services */
  async create(user: AuthenticatedUser, dto: CreateServiceDto) {
    await this.assertNameFree(user.branchId, dto.name);

    try {
      const service = await this.prisma.serviceItem.create({
        data: { ...dto, branchId: user.branchId },
      });
      await this.audit.record({
        userId: user.id,
        branchId: user.branchId,
        action: 'service.create',
        entity: 'ServiceItem',
        entityId: service.id,
        meta: {
          name: service.name,
          category: service.category,
          price: service.price.toNumber(),
        },
      });
      return toServiceResponse(service);
    } catch (err) {
      // Two simultaneous creates can both pass the name check above;
      // the unique index is the real guarantee.
      if (isUniqueViolation(err)) throw this.duplicateName(dto.name);
      throw err;
    }
  }

  /** PATCH /services/:id — also how a deactivated service is switched back on. */
  async update(user: AuthenticatedUser, id: string, dto: UpdateServiceDto) {
    const existing = await this.assertInBranch(user, id);

    if (dto.name !== undefined && dto.name !== existing.name) {
      await this.assertNameFree(existing.branchId, dto.name, id);
    }

    const changes: Record<string, { from: unknown; to: unknown }> = {};
    for (const [key, to] of Object.entries(dto)) {
      if (to === undefined) continue;
      const stored = existing[key as keyof ServiceItem];
      const from =
        key === 'price' ? existing.price.toNumber() : (stored as unknown);
      if (from !== to) changes[key] = { from, to };
    }
    if (Object.keys(changes).length === 0) return toServiceResponse(existing);

    try {
      const service = await this.prisma.serviceItem.update({
        where: { id },
        data: dto,
      });
      await this.audit.record({
        userId: user.id,
        branchId: service.branchId,
        action: 'service.update',
        entity: 'ServiceItem',
        entityId: id,
        meta: { changes } as Prisma.InputJsonObject,
      });
      return toServiceResponse(service);
    } catch (err) {
      if (isUniqueViolation(err)) throw this.duplicateName(dto.name ?? '');
      throw err;
    }
  }

  /**
   * DELETE /services/:id — soft delete (blueprint §5). Past jobs keep
   * referencing the service, so it's switched off rather than removed.
   * Safe to call twice.
   */
  async deactivate(user: AuthenticatedUser, id: string) {
    const existing = await this.assertInBranch(user, id);
    if (!existing.active) return toServiceResponse(existing);

    const service = await this.prisma.serviceItem.update({
      where: { id },
      data: { active: false },
    });
    await this.audit.record({
      userId: user.id,
      branchId: service.branchId,
      action: 'service.deactivate',
      entity: 'ServiceItem',
      entityId: id,
      meta: { name: service.name },
    });
    return toServiceResponse(service);
  }

  /**
   * Loads a service the caller may see, or 404s. Exposed for the Jobs module
   * (Phase 2) so it never reads this table directly (§3).
   */
  async assertInBranch(user: AuthenticatedUser, id: string) {
    const service = await this.prisma.serviceItem.findFirst({
      where: { id, ...singleRecordBranchFilter(user) },
    });
    if (!service) throw new NotFoundException('Service not found');
    return service;
  }

  /** Names are unique per branch, ignoring case ("Foam Wash" = "foam wash"). */
  private async assertNameFree(
    branchId: string,
    name: string,
    excludeId?: string,
  ) {
    const clash = await this.prisma.serviceItem.findFirst({
      where: {
        branchId,
        name: { equals: name, mode: 'insensitive' },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { name: true },
    });
    if (clash) throw this.duplicateName(clash.name);
  }

  private duplicateName(name: string) {
    return new ConflictException(
      name
        ? `A service named "${name}" already exists`
        : 'A service with that name already exists',
    );
  }
}
