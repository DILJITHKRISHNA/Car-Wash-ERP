import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomInt } from 'node:crypto';
import { RedisService } from '../../redis/redis.service';
import type { SignupRole } from './dto/signup.dto';

const OTP_TTL_SECONDS = 5 * 60; // code + pending signup payload expire together
const RESEND_COOLDOWN_SECONDS = 30;
const MAX_ATTEMPTS = 5;

export interface PendingSignup {
  name: string;
  phone: string;
  passwordHash: string;
  role: SignupRole;
}

interface StoredOtp extends PendingSignup {
  codeHash: string;
  /** Plaintext code — testing only; omitted when OTP_EXPOSE_DEV_CODE is off. */
  code?: string;
  attempts: number;
}

export type VerifyOtpResult =
  | { status: 'success'; payload: PendingSignup }
  | { status: 'invalid_code'; attemptsRemaining: number }
  | { status: 'expired' }
  | { status: 'too_many_attempts' };

function otpKey(phone: string) {
  return `otp:signup:${phone}`;
}
function cooldownKey(phone: string) {
  return `otp:signup:cooldown:${phone}`;
}
function hashCode(code: string): string {
  return createHash('sha256').update(code).digest('hex');
}
function generateCode(): string {
  // 6-digit numeric code, zero-padded (000000–999999).
  return randomInt(0, 1_000_000).toString().padStart(6, '0');
}

function toPendingSignup(stored: StoredOtp): PendingSignup {
  return {
    name: stored.name,
    phone: stored.phone,
    passwordHash: stored.passwordHash,
    role: stored.role,
  };
}

/**
 * Signup phone verification. Pending signup details (name, phone,
 * pre-hashed password, role) live in Redis alongside the OTP — the User
 * row is only created once the code checks out (auth.service.ts).
 *
 * No WhatsApp/SMS provider is configured yet (WHATSAPP_API_TOKEN is
 * blank), so delivery is stubbed: the code is logged server-side and the
 * plaintext is stored in Redis temporarily so the UI can show it while
 * we test. Set OTP_EXPOSE_DEV_CODE=false (or configure WhatsApp) to stop
 * returning codes in API responses. Swap `deliver()` for a real
 * WhatsApp Business API / SMS call once credentials exist (blueprint
 * §10) — everything else (expiry, attempt limiting, cooldown) stays.
 */
@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);

  constructor(
    private readonly redis: RedisService,
    private readonly config: ConfigService,
  ) {}

  /** Temporary testing aid — drop once WhatsApp/SMS delivery is live. */
  private get shouldExposeDevCode(): boolean {
    const override = this.config.get<string>('OTP_EXPOSE_DEV_CODE');
    if (override === 'true') return true;
    if (override === 'false') return false;
    // Default: expose whenever no WhatsApp token is configured.
    return !this.config.get<string>('WHATSAPP_API_TOKEN');
  }

  async requestOtp(
    pending: PendingSignup,
  ): Promise<{ expiresInSeconds: number; devCode?: string } | 'cooldown'> {
    const onCooldown = await this.redis.client.get(cooldownKey(pending.phone));
    if (onCooldown) return 'cooldown';

    const code = generateCode();
    const stored: StoredOtp = {
      ...pending,
      codeHash: hashCode(code),
      // Plaintext kept only so testing UIs can surface the code while SMS
      // isn't wired. Never rely on this for verification — that uses codeHash.
      code: this.shouldExposeDevCode ? code : undefined,
      attempts: 0,
    };
    await this.redis.client.set(
      otpKey(pending.phone),
      JSON.stringify(stored),
      'EX',
      OTP_TTL_SECONDS,
    );
    await this.redis.client.set(
      cooldownKey(pending.phone),
      '1',
      'EX',
      RESEND_COOLDOWN_SECONDS,
    );
    this.deliver(pending.phone, code);

    return {
      expiresInSeconds: OTP_TTL_SECONDS,
      devCode: this.shouldExposeDevCode ? code : undefined,
    };
  }

  /** Re-sends using the same pending signup payload already on file. */
  async resendOtp(
    phone: string,
  ): Promise<
    { expiresInSeconds: number; devCode?: string } | 'cooldown' | 'not_found'
  > {
    const raw = await this.redis.client.get(otpKey(phone));
    if (!raw) return 'not_found';
    const pending = toPendingSignup(JSON.parse(raw) as StoredOtp);
    return this.requestOtp(pending);
  }

  /**
   * Testing helper — reads the plaintext OTP currently stored in Redis
   * for this phone (if expose mode is on). Does not regenerate or
   * invalidate the code.
   */
  async peekDevCode(phone: string): Promise<string | null> {
    if (!this.shouldExposeDevCode) return null;
    const raw = await this.redis.client.get(otpKey(phone));
    if (!raw) return null;
    const stored = JSON.parse(raw) as StoredOtp;
    return stored.code ?? null;
  }

  async verifyOtp(phone: string, code: string): Promise<VerifyOtpResult> {
    const raw = await this.redis.client.get(otpKey(phone));
    if (!raw) return { status: 'expired' };

    const stored = JSON.parse(raw) as StoredOtp;
    if (stored.attempts >= MAX_ATTEMPTS) {
      await this.redis.client.del(otpKey(phone));
      return { status: 'too_many_attempts' };
    }

    if (stored.codeHash !== hashCode(code)) {
      stored.attempts += 1;
      const ttl = await this.redis.client.ttl(otpKey(phone));
      await this.redis.client.set(
        otpKey(phone),
        JSON.stringify(stored),
        'EX',
        Math.max(ttl, 1),
      );
      return {
        status: 'invalid_code',
        attemptsRemaining: MAX_ATTEMPTS - stored.attempts,
      };
    }

    await this.redis.client.del(otpKey(phone));
    return { status: 'success', payload: toPendingSignup(stored) };
  }

  private deliver(phone: string, code: string) {
    this.logger.warn(
      `[DEV OTP] ${phone} → ${code} — no WhatsApp/SMS provider configured, logging instead of sending`,
    );
  }
}
