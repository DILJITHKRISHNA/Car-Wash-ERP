import { Role } from '../../generated/prisma/enums';

/** Roles that may create/edit customers and vehicles (reception desk + management). */
export const CRM_WRITE_ROLES: Role[] = [
  Role.OWNER,
  Role.ADMIN,
  Role.MANAGER,
  Role.RECEPTION,
];

/**
 * Roles that may change what a customer pays (VIP flag, discount %) —
 * kept narrower than CRM_WRITE_ROLES because it directly affects revenue.
 */
export const PRICING_ROLES: Role[] = [Role.OWNER, Role.ADMIN, Role.MANAGER];
