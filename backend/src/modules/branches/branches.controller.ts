import { Body, Controller, Get, Post } from '@nestjs/common';
import { BranchesService } from './branches.service';
import { CreateBranchDto } from './dto/create-branch.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../generated/prisma/enums';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.service';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.interface';

/**
 * Branch management is OWNER-only — an ADMIN/MANAGER is scoped to the
 * branch they belong to (§3 multi-branch model).
 */
@Controller('branches')
export class BranchesController {
  constructor(
    private readonly branches: BranchesService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  @Roles(Role.OWNER)
  findAll() {
    return this.branches.findAll();
  }

  @Post()
  @Roles(Role.OWNER)
  async create(
    @Body() dto: CreateBranchDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const branch = await this.branches.create(dto);
    await this.audit.record({
      userId: user.id,
      branchId: branch.id,
      action: 'branch.create',
      entity: 'Branch',
      entityId: branch.id,
      meta: { name: branch.name },
    });
    return branch;
  }
}
