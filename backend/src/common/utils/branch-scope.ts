import { Role } from '../../generated/prisma/enums';
import type { AuthenticatedUser } from '../../modules/auth/types/authenticated-user.interface';

/**
 * Blueprint §3: list queries are branch-scoped by default; an OWNER may
 * look at another branch by passing ?branchId=. Everyone else is pinned to
 * their own branch, whatever they send.
 */
export function resolveListBranchId(
  user: AuthenticatedUser,
  requestedBranchId?: string,
): string {
  return user.role === Role.OWNER && requestedBranchId
    ? requestedBranchId
    : user.branchId;
}

/**
 * Prisma `where` fragment for fetching a single record by id: OWNER can
 * open records in any branch, everyone else only their own. Callers answer
 * "not found" (404, not 403) when it misses, so a record's existence in
 * another branch is never revealed.
 */
export function singleRecordBranchFilter(user: AuthenticatedUser): {
  branchId?: string;
} {
  return user.role === Role.OWNER ? {} : { branchId: user.branchId };
}
