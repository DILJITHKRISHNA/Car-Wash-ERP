import { IsIn, IsString, MaxLength, MinLength } from 'class-validator';
import { Role } from '../../../generated/prisma/enums';

// Public self-signup only ever creates these two roles — RECEPTION,
// STAFF, ACCOUNTANT, ADMIN accounts are created by an OWNER/ADMIN from
// inside the app (a later phase), never through this open endpoint.
export const SIGNUP_ROLES = [Role.OWNER, Role.MANAGER] as const;
export type SignupRole = (typeof SIGNUP_ROLES)[number];

export class SignupDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsString()
  @MinLength(6)
  @MaxLength(32)
  phone!: string;

  @IsString()
  @MinLength(6)
  @MaxLength(72) // bcrypt's own limit — see users.service.ts
  password!: string;

  @IsIn(SIGNUP_ROLES)
  role!: SignupRole;
}
