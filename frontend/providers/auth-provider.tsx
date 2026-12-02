"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api-client";
import type { BackendUser, OtpRequestResult, SignupRole } from "@/lib/api-client";
import type { AppUser } from "@/lib/types";
import { getAvatarColor, getInitials } from "@/lib/user-display";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthContextValue {
  user: AppUser | null;
  status: AuthStatus;
  login: (phone: string, password: string) => Promise<void>;
  /** Step 1 of signup — sends an OTP, doesn't sign the user in yet. */
  startSignup: (
    name: string,
    phone: string,
    password: string,
    role: SignupRole,
  ) => Promise<OtpRequestResult>;
  resendSignupOtp: (phone: string) => Promise<OtpRequestResult>;
  /** Step 2 — correct code creates the account and signs the user in. */
  verifySignup: (phone: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

function toAppUser(user: BackendUser): AppUser {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    role: user.role,
    initials: getInitials(user.name),
    avatarColor: getAvatarColor(user.id),
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const queryClient = useQueryClient();

  // On mount, try to mint a fresh access token from the httpOnly refresh
  // cookie — this is what keeps the user signed in across a hard reload
  // even though the access token itself only lives in memory.
  useEffect(() => {
    let cancelled = false;
    api
      .refreshSession()
      .then((result) => {
        if (cancelled) return;
        if (result) {
          setUser(toAppUser(result.user));
          setStatus("authenticated");
        } else {
          setUser(null);
          setStatus("unauthenticated");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUser(null);
          setStatus("unauthenticated");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (phone: string, password: string) => {
    const result = await api.login(phone, password);
    queryClient.clear(); // never show a previous user's cached data
    setUser(toAppUser(result.user));
    setStatus("authenticated");
  }, [queryClient]);

  const startSignup = useCallback(
    (name: string, phone: string, password: string, role: SignupRole) =>
      api.startSignup(name, phone, password, role),
    [],
  );

  const resendSignupOtp = useCallback(
    (phone: string) => api.resendSignupOtp(phone),
    [],
  );

  const verifySignup = useCallback(async (phone: string, code: string) => {
    const result = await api.verifySignup(phone, code);
    queryClient.clear();
    setUser(toAppUser(result.user));
    setStatus("authenticated");
  }, [queryClient]);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      queryClient.clear(); // drop cached customers/vehicles with the session
      setUser(null);
      setStatus("unauthenticated");
    }
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      login,
      startSignup,
      resendSignupOtp,
      verifySignup,
      logout,
    }),
    [user, status, login, startSignup, resendSignupOtp, verifySignup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
