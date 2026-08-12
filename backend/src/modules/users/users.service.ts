import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { createHash, timingSafeEqual } from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { Role } from '../../generated/prisma/enums';

const SALT_ROUNDS = 12;

/**
 * Refresh tokens are hashed with SHA-256, not bcrypt. bcrypt silently
 * truncates its input at 72 bytes, and a signed JWT refresh token is
 * ~170+ bytes — with the shared header + "sub" claim prefix identical
 * across every token issued for the same user, that truncation makes
 * bcrypt hash *any* of that user's refresh tokens to the same value,
 * defeating rotation entirely. SHA-256 has no such limit; the token
 * itself already has enough entropy that a slow salted hash buys
 * nothing here (unlike a user-chosen password, which still uses bcrypt
 * below).
 */
function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function tokensMatch(presented: string, storedHashHex: string): boolean {
  const presentedHash = Buffer.from(hashToken(presented), 'hex');
  const storedHash = Buffer.from(storedHashHex, 'hex');
  return (
    presentedHash.length === storedHash.length &&
    timingSafeEqual(presentedHash, storedHash)
  );
}

export interface CreateUserInput {
  branchId: string;
  name: string;
  phone: string;
  password: string;
  role?: Role;
}

export interface CreateUserFromHashInput {
  branchId: string;
  name: string;
  phone: string;
  passwordHash: string;
  role?: Role;
}

/**
 * No public controller yet — user management (invite/create/deactivate) is
 * a later phase. For now this backs auth (password hashing/verification,
 * refresh-token rotation) and the seed script.
 */
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findByPhone(phone: string) {
    return this.prisma.user.findUnique({ where: { phone } });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  async create(input: CreateUserInput) {
    const passwordHash = await this.hashPassword(input.password);
    return this.createFromHash({ ...input, passwordHash });
  }

  /**
   * For flows that already have a hash on hand — e.g. signup OTP, where
   * the password is hashed at /signup/start and only turned into a User
   * row once the code is verified (otp.service.ts), so the plaintext
   * never has to survive that round trip.
   */
  createFromHash(input: CreateUserFromHashInput) {
    return this.prisma.user.create({
      data: {
        branchId: input.branchId,
        name: input.name,
        phone: input.phone,
        passwordHash: input.passwordHash,
        role: input.role ?? Role.STAFF,
      },
    });
  }

  verifyPassword(plain: string, hash: string) {
    return bcrypt.compare(plain, hash);
  }

  /** Stores a hash of the refresh token, never the raw token (§12). */
  async setRefreshTokenHash(userId: string, refreshToken: string | null) {
    const hashedRefreshToken = refreshToken ? hashToken(refreshToken) : null;
    await this.prisma.user.update({
      where: { id: userId },
      data: { hashedRefreshToken },
    });
  }

  verifyRefreshToken(refreshToken: string, hash: string | null): boolean {
    if (!hash) return false;
    return tokensMatch(refreshToken, hash);
  }
}
