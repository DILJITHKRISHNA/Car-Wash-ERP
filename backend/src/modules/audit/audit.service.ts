import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '../../generated/prisma/client';

export interface RecordAuditLogInput {
  userId?: string | null;
  branchId?: string | null;
  action: string; // e.g. "auth.login"
  entity: string; // e.g. "Auth", "User"
  entityId?: string | null;
  meta?: Prisma.InputJsonValue;
}

/**
 * Every mutating action writes an AuditLog row — who, what, when
 * (blueprint §12). Failures to write an audit row are logged but never
 * block the request: losing an audit entry is bad, but it must not be
 * the reason a login or refresh fails for the user.
 */
@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  async record(input: RecordAuditLogInput): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: input.userId ?? null,
          branchId: input.branchId ?? null,
          action: input.action,
          entity: input.entity,
          entityId: input.entityId ?? null,
          meta: input.meta,
        },
      });
    } catch (err) {
      this.logger.error(
        `Failed to write audit log for action="${input.action}"`,
        err instanceof Error ? err.stack : String(err),
      );
    }
  }
}
