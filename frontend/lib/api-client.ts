import { getAccessToken, setAccessToken } from "./auth-token";
import type { Role } from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

// Mirrors AuthController's SafeUser (backend/src/modules/auth/auth.service.ts).
export interface BackendUser {
  id: string;
  branchId: string;
  name: string;
  phone: string;
  role: Role;
}

export interface LoginResult {
  user: BackendUser;
  accessToken: string;
}

// Public self-signup only ever creates these two roles (backend/src/modules/auth/dto/signup.dto.ts).
export type SignupRole = Extract<Role, "OWNER" | "MANAGER">;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function parseErrorMessage(res: Response): Promise<string> {
  try {
    const body: unknown = await res.json();
    if (body && typeof body === "object" && "message" in body) {
      const message = (body as { message: unknown }).message;
      if (typeof message === "string") return message;
      // Input-validation failures come back as a list of messages.
      if (Array.isArray(message) && message.every((m) => typeof m === "string")) {
        return message.join(". ");
      }
    }
  } catch {
    // response wasn't JSON — fall through to the generic message below
  }
  return res.statusText || `Request failed with status ${res.status}`;
}

/**
 * Dedupes concurrent refresh attempts — if five requests all 401 at once,
 * only one POST /auth/refresh goes out and the rest await its result.
 */
let refreshInFlight: Promise<LoginResult | null> | null = null;

async function doRefresh(): Promise<LoginResult | null> {
  const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) {
    setAccessToken(null);
    return null;
  }
  const data = (await res.json()) as LoginResult;
  setAccessToken(data.accessToken);
  return data;
}

/** Silent refresh using the httpOnly cookie — no phone/password needed. */
export function refreshSession(): Promise<LoginResult | null> {
  if (!refreshInFlight) {
    refreshInFlight = doRefresh().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

export interface OtpRequestResult {
  phone: string;
  expiresInSeconds: number;
  /** Only present while OTP_EXPOSE_DEV_CODE / no WhatsApp — testing aid. */
  devCode?: string;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new ApiError(res.status, await parseErrorMessage(res));
  }
  return res.json() as Promise<T>;
}

/** Step 1 of signup — sends an OTP, doesn't create the account yet. */
export function startSignup(
  name: string,
  phone: string,
  password: string,
  role: SignupRole,
): Promise<OtpRequestResult> {
  return postJson<OtpRequestResult>("/auth/signup/start", {
    name,
    phone,
    password,
    role,
  });
}

export function resendSignupOtp(phone: string): Promise<OtpRequestResult> {
  return postJson<OtpRequestResult>("/auth/signup/resend", { phone });
}

/** Testing helper — reads the plaintext OTP currently in Redis for this phone. */
export function peekSignupDevCode(
  phone: string,
): Promise<{ phone: string; devCode: string | null }> {
  return postJson<{ phone: string; devCode: string | null }>(
    "/auth/signup/dev-code",
    { phone },
  );
}

/** Step 2 — verifying the code creates the account and logs it straight in. */
export async function verifySignup(
  phone: string,
  code: string,
): Promise<LoginResult> {
  const data = await postJson<LoginResult>("/auth/signup/verify", {
    phone,
    code,
  });
  setAccessToken(data.accessToken);
  return data;
}

export async function login(
  phone: string,
  password: string,
): Promise<LoginResult> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ phone, password }),
  });
  if (!res.ok) {
    throw new ApiError(res.status, await parseErrorMessage(res));
  }
  const data = (await res.json()) as LoginResult;
  setAccessToken(data.accessToken);
  return data;
}

export async function logout(): Promise<void> {
  try {
    await apiFetch("/auth/logout", { method: "POST" });
  } finally {
    setAccessToken(null);
  }
}

export async function fetchMe(): Promise<BackendUser> {
  const data = await apiFetch<{ user: BackendUser }>("/auth/me");
  return data.user;
}

interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Internal: prevents infinite retry loops on the refresh call itself. */
  _isRetry?: boolean;
}

/**
 * Fetch wrapper for authenticated calls: attaches the in-memory access
 * token, sends the refresh cookie along for the ride, and on a 401
 * transparently refreshes once and retries — callers never have to think
 * about token expiry.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { body, _isRetry, headers, ...rest } = options;
  const token = getAccessToken();

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && !_isRetry && !path.startsWith("/auth/")) {
    const refreshed = await refreshSession();
    if (refreshed) {
      return apiFetch<T>(path, { ...options, _isRetry: true });
    }
  }

  if (!res.ok) {
    throw new ApiError(res.status, await parseErrorMessage(res));
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
