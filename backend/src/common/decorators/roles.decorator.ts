import { SetMetadata } from '@nestjs/common';
import { Role } from '../../generated/prisma/enums';

export const ROLES_KEY = 'roles';

/**
 * Restricts a route to the given roles. Enforced by RolesGuard at the
 * route-guard level (blueprint §12 — "not just hidden in the UI").
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
