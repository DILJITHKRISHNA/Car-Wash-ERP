import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import type { StringValue } from 'ms';
import { UsersService } from '../users/users.service';
import { BranchesService } from '../branches/branches.service';
import { AuditService } from '../audit/audit.service';
import { OtpService } from './otp.service';
import type { SignupDto } from './dto/signup.dto';
import type {
  JwtAccessPayload,
  JwtRefreshPayload,
} from './types/jwt-payload.interface';
import type { User } from '../../generated/prisma/client';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface SafeUser {
  id: string;
  branchId: string;
  name: string;
  phone: string;
  role: User['role'];
}

function toSafeUser(user: User): SafeUser {
  return {
    id: user.id,
    branchId: user.branchId,
    name: user.name,
    phone: user.phone,
    role: user.role,
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly branches: BranchesService,
    private readonly otp: OtpService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
  ) {}

  /**
   * POST /auth/signup/start — public self-signup, Owner or Manager only
   * (§ SignupDto). Doesn't create the User yet: hashes the password,
   * stashes the pending signup + a one-time code in Redis, and "sends"
   * it (see OtpService — logged in dev, no SMS/WhatsApp provider
   * configured yet). The account is only created once /signup/verify
   * confirms the code, so a phone number gets a User row only after its
   * owner has proven they can receive something sent to it.
   */
  async startSignup(
    dto: SignupDto,
  ): Promise<{ phone: string; expiresInSeconds: number; devCode?: string }> {
    const existing = await this.users.findByPhone(dto.phone);
    if (existing) {
      throw new ConflictException(
        'An account with this phone number already exists',
      );
    }

    const passwordHash = await this.users.hashPassword(dto.password);
    const result = await this.otp.requestOtp({
      name: dto.name,
      phone: dto.phone,
      passwordHash,
      role: dto.role,
    });
    if (result === 'cooldown') {
      throw new BadRequestException(
        'A code was already sent recently — wait a bit before requesting another.',
      );
    }

    await this.audit.record({
      action: 'auth.signup.otp_requested',
      entity: 'Auth',
      meta: { phone: dto.phone, role: dto.role },
    });

    return { phone: dto.phone, ...result };
  }

  /** POST /auth/signup/resend — new code, same pending signup details. */
  async resendSignupOtp(
    phone: string,
  ): Promise<{ phone: string; expiresInSeconds: number; devCode?: string }> {
    const result = await this.otp.resendOtp(phone);
    if (result === 'not_found') {
      throw new BadRequestException(
        'No signup in progress for this phone number — start again.',
      );
    }
    if (result === 'cooldown') {
      throw new BadRequestException(
        'A code was already sent recently — wait a bit before requesting another.',
      );
    }
    return { phone, ...result };
  }

  /** Testing helper — return the OTP currently in Redis for this phone. */
  async peekSignupDevCode(phone: string): Promise<{ phone: string; devCode: string | null }> {
    return { phone, devCode: await this.otp.peekDevCode(phone) };
  }

  /**
   * POST /auth/signup/verify — checks the code, and only now creates the
   * User + branch attach + tokens. Same response shape as /auth/login.
   */
  async verifySignup(
    phone: string,
    code: string,
  ): Promise<{ user: SafeUser; tokens: AuthTokens }> {
    const result = await this.otp.verifyOtp(phone, code);

    if (result.status === 'expired') {
      throw new BadRequestException(
        'That code has expired — request a new one.',
      );
    }
    if (result.status === 'too_many_attempts') {
      throw new BadRequestException(
        'Too many incorrect attempts — request a new code.',
      );
    }
    if (result.status === 'invalid_code') {
      throw new UnauthorizedException(
        `Incorrect code — ${result.attemptsRemaining} attempt(s) left.`,
      );
    }

    const { name, passwordHash, role } = result.payload;
    const branch = await this.branches.findOrCreateDefault();
    const user = await this.users.createFromHash({
      branchId: branch.id,
      name,
      phone,
      passwordHash,
      role,
    });

    const tokens = await this.issueTokens(user);
    await this.users.setRefreshTokenHash(user.id, tokens.refreshToken);
    await this.audit.record({
      userId: user.id,
      branchId: user.branchId,
      action: 'auth.signup',
      entity: 'User',
      entityId: user.id,
      meta: { role: user.role },
    });

    return { user: toSafeUser(user), tokens };
  }

  /** POST /auth/login — phone + password → access + refresh token. */
  async login(
    phone: string,
    password: string,
  ): Promise<{ user: SafeUser; tokens: AuthTokens }> {
    const user = await this.users.findByPhone(phone);

    // Same error whether the phone doesn't exist or the password is wrong —
    // never let the response reveal which one it was.
    const passwordOk = user
      ? await this.users.verifyPassword(password, user.passwordHash)
      : false;

    if (!user || !passwordOk) {
      await this.audit.record({
        action: 'auth.login.failed',
        entity: 'Auth',
        meta: { phone },
      });
      throw new UnauthorizedException('Invalid phone or password');
    }

    if (!user.active) {
      await this.audit.record({
        userId: user.id,
        branchId: user.branchId,
        action: 'auth.login.blocked',
        entity: 'Auth',
        entityId: user.id,
      });
      throw new UnauthorizedException('Account is deactivated');
    }

    const tokens = await this.issueTokens(user);
    await this.users.setRefreshTokenHash(user.id, tokens.refreshToken);
    await this.audit.record({
      userId: user.id,
      branchId: user.branchId,
      action: 'auth.login',
      entity: 'Auth',
      entityId: user.id,
    });

    return { user: toSafeUser(user), tokens };
  }

  /**
   * POST /auth/refresh — validates the presented refresh token against the
   * stored hash, then rotates it (old token is invalidated even if it
   * hadn't expired yet — §12 "refresh tokens rotated and revocable").
   */
  async refresh(
    payload: JwtRefreshPayload,
    presentedRefreshToken: string,
  ): Promise<{ user: SafeUser; tokens: AuthTokens }> {
    const user = await this.users.findById(payload.sub);
    const tokenOk = user
      ? this.users.verifyRefreshToken(
          presentedRefreshToken,
          user.hashedRefreshToken,
        )
      : false;

    if (!user || !tokenOk || !user.active) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const tokens = await this.issueTokens(user);
    await this.users.setRefreshTokenHash(user.id, tokens.refreshToken);
    await this.audit.record({
      userId: user.id,
      branchId: user.branchId,
      action: 'auth.refresh',
      entity: 'Auth',
      entityId: user.id,
    });

    return { user: toSafeUser(user), tokens };
  }

  /** POST /auth/logout — revokes the refresh token server-side. */
  async logout(userId: string): Promise<void> {
    await this.users.setRefreshTokenHash(userId, null);
    const user = await this.users.findById(userId);
    await this.audit.record({
      userId,
      branchId: user?.branchId,
      action: 'auth.logout',
      entity: 'Auth',
      entityId: userId,
    });
  }

  private async issueTokens(user: User): Promise<AuthTokens> {
    const accessPayload: JwtAccessPayload = {
      sub: user.id,
      branchId: user.branchId,
      phone: user.phone,
      name: user.name,
      role: user.role,
    };
    const refreshPayload: JwtRefreshPayload = {
      sub: user.id,
      jti: randomUUID(),
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(accessPayload, {
        secret: this.config.get<string>('JWT_ACCESS_SECRET'),
        expiresIn: this.config.get<string>(
          'JWT_ACCESS_EXPIRES_IN',
        ) as StringValue,
      }),
      this.jwt.signAsync(refreshPayload, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.config.get<string>(
          'JWT_REFRESH_EXPIRES_IN',
        ) as StringValue,
      }),
    ]);

    return { accessToken, refreshToken };
  }
}
