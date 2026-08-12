import { Role } from '../../../generated/prisma/enums';

/** Shape attached to `request.user` after a request passes JwtAuthGuard. */
export interface AuthenticatedUser {
  id: string;
  branchId: string;
  phone: string;
  name: string;
  role: Role;
}
