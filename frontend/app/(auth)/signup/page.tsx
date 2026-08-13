"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Briefcase,
  Crown,
  Droplets,
  Eye,
  EyeOff,
  Lock,
  Phone,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  User as UserIcon,
  Car,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/use-auth";
import { ApiError } from "@/lib/api-client";
import type { SignupRole } from "@/lib/api-client";

const ROLES: { value: SignupRole; label: string; description: string; icon: typeof Crown }[] = [
  {
    value: "OWNER",
    label: "Owner",
    description: "Full access, every branch",
    icon: Crown,
  },
  {
    value: "MANAGER",
    label: "Manager",
    description: "Runs day-to-day branch ops",
    icon: Briefcase,
  },
];

export default function SignupPage() {
  const router = useRouter();
  const { startSignup, status } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<SignupRole>("MANAGER");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "authenticated") router.replace("/dashboard");
  }, [status, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const result = await startSignup(name, phone, password, role);
      const params = new URLSearchParams({ phone: result.phone });
      if (result.devCode) params.set("devCode", result.devCode);
      router.push(`/signup/verify?${params.toString()}`);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Couldn't reach the server. Check your connection and try again.",
      );
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            background:
              "radial-gradient(60% 50% at 20% 15%, color-mix(in oklch, var(--brand-600), white 12%) 0%, transparent 60%), radial-gradient(50% 45% at 90% 85%, color-mix(in oklch, var(--success), transparent 40%) 0%, transparent 65%)",
          }}
        />
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 size-96 rounded-full bg-black/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
            <Droplets className="size-5" strokeWidth={2.3} />
          </span>
          <span className="text-lg font-bold tracking-tight">SudsFlow</span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-md"
        >
          <h1 className="text-[2.3rem] font-bold leading-[1.1] tracking-tight">
            Set up your branch team.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-primary-foreground/80">
            One account for the Owner, one for the Manager — both get the
            same live dashboard, scoped to what their role can see and do.
          </p>
        </motion.div>

        <div className="relative z-10 grid grid-cols-3 gap-3">
          {[
            { icon: Car, label: "Vehicles today", value: "128" },
            { icon: TrendingUp, label: "Revenue today", value: "₹34.2K" },
            { icon: Sparkles, label: "Ready for pickup", value: "6" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-sm"
            >
              <stat.icon className="size-4 text-primary-foreground/70" />
              <p className="mt-2 text-lg font-bold tabular-nums">{stat.value}</p>
              <p className="text-[11px] text-primary-foreground/65">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm"
        >
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Droplets className="size-5" strokeWidth={2.3} />
            </span>
            <span className="text-lg font-bold tracking-tight">SudsFlow</span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-foreground">Create your account</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            We&apos;ll send a 6-digit code to confirm your number.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col gap-1.5">
              <Label>I am the…</Label>
              <div className="grid grid-cols-2 gap-2">
                {ROLES.map((r) => {
                  const active = role === r.value;
                  return (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setRole(r.value)}
                      aria-pressed={active}
                      className={cn(
                        "flex flex-col items-start gap-1 rounded-xl border px-3.5 py-3 text-left transition-colors",
                        active
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border hover:bg-muted/60",
                      )}
                    >
                      <r.icon
                        className={cn("size-4", active ? "text-primary" : "text-muted-foreground")}
                      />
                      <span className="text-sm font-medium text-foreground">{r.label}</span>
                      <span className="text-[11px] leading-tight text-muted-foreground">
                        {r.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Username</Label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Choose a username"
                  className="pl-9"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phone">Phone number</Label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9999999999"
                  className="pl-9"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="px-9"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" className="mt-1 w-full rounded-full" disabled={loading}>
              {loading ? "Sending code…" : "Send verification code"}
            </Button>
          </form>

          <div className="mt-6 flex items-center gap-2 rounded-xl bg-muted/60 px-3.5 py-2.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-success" />
            Role-based access — Owners see every branch, Managers see theirs.
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            SudsFlow Car Wash ERP · Marine Drive Branch
          </p>
        </motion.div>
      </div>
    </div>
  );
}
