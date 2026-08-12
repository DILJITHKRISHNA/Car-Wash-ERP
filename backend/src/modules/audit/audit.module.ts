import { Global, Module } from '@nestjs/common';
import { AuditService } from './audit.service';

/**
 * Global: nearly every future module (jobs, billing, payroll, ...) will
 * want to write audit entries, so it's imported once here.
 */
@Global()
@Module({
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
