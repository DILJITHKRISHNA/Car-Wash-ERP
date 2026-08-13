"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Droplets,
  MessageSquareWarning,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/use-auth";
import { ApiError, peekSignupDevCode } from "@/lib/api-client";

const CODE_LENGTH = 6;
// Mirrors RESEND_COOLDOWN_SECONDS in backend/src/modules/auth/otp.service.ts —
// keep the two in sync if that constant changes.
const RESEND_COOLDOWN_SECONDS = 30;

function VerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { verifySignup, resendSignupOtp, status } = useAuth();

  const phone = searchParams.get("phone") ?? "";
  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(""));
  const [devCode, setDevCode] = useState(searchParams.get("devCode"));
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (status === "authenticated") router.replace("/dashboard");
  }, [status, router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Testing: if the URL lost ?devCode=, pull the plaintext OTP from Redis.
  useEffect(() => {
    if (!phone || devCode) return;
    let cancelled = false;
    void (async () => {
      try {
        const result = await peekSignupDevCode(phone);
        if (!cancelled && result.devCode) setDevCode(result.devCode);
      } catch {
        // Ignore — verify page still works if the user types the code manually.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [phone, devCode]);

  async function submitCode(code: string) {
    setError(null);
    setVerifying(true);
    try {
      await verifySignup(phone, code);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Couldn't reach the server. Check your connection and try again.",
      );
      setDigits(Array(CODE_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
      setVerifying(false);
    }
  }

  function handleDigitChange(index: number, value: string) {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    const chars = clean.split("");
    const nextIndex = Math.min(index + chars.length, CODE_LENGTH - 1);
    inputRefs.current[nextIndex]?.focus();

    setDigits((prev) => {
      const merged = [...prev];
      chars.forEach((ch, i) => {
        if (index + i < CODE_LENGTH) merged[index + i] = ch;
      });
      if (merged.every((d) => d !== "")) {
        void submitCode(merged.join(""));
      }
      return merged;
    });
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  async function handleResend() {
    setError(null);
    setResending(true);
    try {
      const result = await resendSignupOtp(phone);
      setDevCode(result.devCode ?? null);
      setDigits(Array(CODE_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Couldn't reach the server. Check your connection and try again.",
      );
    } finally {
      setResending(false);
    }
  }

  if (!phone) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6">
        <div className="w-full max-w-sm text-center">
          <p className="text-sm text-muted-foreground">
            Missing phone number — start signup again.
          </p>
          <Link href="/signup" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
            Back to sign up
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh items-center justify-center p-6 sm:p-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm"
      >
        <div className="mb-8 flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Droplets className="size-5" strokeWidth={2.3} />
          </span>
          <span className="text-lg font-bold tracking-tight">SudsFlow</span>
        </div>

        <Link
          href="/signup"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Change phone number
        </Link>

        <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
          Enter the code
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          We sent a {CODE_LENGTH}-digit code to <span className="font-medium text-foreground">{phone}</span>.
        </p>

        {devCode && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/10 px-3.5 py-2.5 text-xs text-foreground">
            <MessageSquareWarning className="size-4 shrink-0 text-warning" />
            <span>
              <strong className="font-semibold">Dev mode</strong> — no WhatsApp/SMS
              provider is configured yet, so here&apos;s the code instead of a real text:{" "}
              <span className="font-mono font-bold tracking-wider">{devCode}</span>
            </span>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex justify-between gap-2">
            {digits.map((digit, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={CODE_LENGTH}
                value={digit}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                disabled={verifying}
                className={cn(
                  "size-12 rounded-xl border border-border bg-background text-center text-lg font-bold text-foreground outline-none transition-colors",
                  "focus:border-primary focus:ring-2 focus:ring-primary/30",
                  "disabled:opacity-60",
                )}
              />
            ))}
          </div>

          <Button
            size="lg"
            className="w-full rounded-full"
            disabled={verifying || digits.some((d) => !d)}
            onClick={() => submitCode(digits.join(""))}
          >
            {verifying ? "Verifying…" : "Verify & continue"}
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            Didn&apos;t get a code?{" "}
            {cooldown > 0 ? (
              <span>Resend in {cooldown}s</span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="font-medium text-primary hover:underline disabled:opacity-60"
              >
                {resending ? "Sending…" : "Resend code"}
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2 rounded-xl bg-muted/60 px-3.5 py-2.5 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-success" />
          This code expires in 5 minutes and can only be used once.
        </div>
      </motion.div>
    </div>
  );
}

export default function SignupVerifyPage() {
  return (
    <Suspense fallback={null}>
      <VerifyForm />
    </Suspense>
  );
}
