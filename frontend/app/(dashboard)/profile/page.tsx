"use client";

import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Phone,
  Hash,
  Building2,
  ShieldCheck,
  Sun,
  Moon,
  Laptop,
  MessageCircle,
  PackageX,
  Wallet,
  Mail,
  Lock,
  LogOut,
  Check,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { SectionCard } from "@/components/ui/section-card";
import { AvatarChip } from "@/components/ui/avatar-chip";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/use-auth";
import { useProfilePreferences } from "@/features/profile/use-profile-preferences";
import { branches } from "@/lib/mock-data";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  OWNER: "Full access across every branch — billing, payroll, reports, and settings.",
  ADMIN: "Manages day-to-day operations and staff for the branch.",
  MANAGER: "Runs branch operations — jobs, billing, staff, and inventory.",
  RECEPTION: "Handles walk-ins, new washes, and customer billing at the counter.",
  STAFF: "Updates job status on the wash floor.",
  ACCOUNTANT: "Manages invoices, payments, and financial reports.",
};

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Laptop },
] as const;

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { prefs, togglePref } = useProfilePreferences();
  const router = useRouter();

  if (!user) return null;

  const homeBranch = branches[0];

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Profile" description="Your account, access, and preferences" />

      <div className="flex flex-col gap-5">
        {/* Identity header */}
        <div className="card-shadow flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <AvatarChip name={user.name} color={user.avatarColor} size="lg" className="size-16" />
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-foreground">{user.name}</h2>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Phone className="size-3.5" /> {user.phone}
              </p>
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-primary">
                <ShieldCheck className="size-3" /> {user.role}
              </span>
            </div>
          </div>
          <Button
            variant="outline"
            className="w-fit gap-1.5 text-destructive hover:text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="size-4" />
            Log out
          </Button>
        </div>

        {/* Account details */}
        <SectionCard title="Account">
          <dl className="flex flex-col divide-y divide-border">
            <div className="flex items-center justify-between py-2.5 text-sm">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <Hash className="size-3.5" /> User ID
              </dt>
              <dd className="font-mono text-xs text-foreground">{user.id}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5 text-sm">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <Phone className="size-3.5" /> Phone
              </dt>
              <dd className="font-medium text-foreground">{user.phone}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5 text-sm">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <Building2 className="size-3.5" /> Branch access
              </dt>
              <dd className="font-medium text-foreground">
                {user.role === "OWNER" ? "All branches" : homeBranch.name}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5 text-sm">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <ShieldCheck className="size-3.5" /> Role
              </dt>
              <dd className="max-w-[65%] text-right text-muted-foreground">
                <span className="block font-medium text-foreground">{user.role}</span>
                {ROLE_DESCRIPTIONS[user.role]}
              </dd>
            </div>
          </dl>
        </SectionCard>

        {/* Branches (owners only) */}
        {user.role === "OWNER" && (
          <SectionCard title="Branches" description="You have owner access to every branch" noPadding>
            <div className="flex flex-col divide-y divide-border">
              {branches.map((b) => (
                <div key={b.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-primary">
                    <Building2 className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{b.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{b.address}</p>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {/* Appearance */}
        <SectionCard title="Appearance">
          <div className="grid grid-cols-3 gap-2">
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setTheme(opt.value)}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-xs font-medium transition-all",
                  theme === opt.value
                    ? "border-primary bg-primary/[0.06] text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                <opt.icon className="size-4" />
                {opt.label}
                {theme === opt.value && <Check className="size-3" />}
              </button>
            ))}
          </div>
        </SectionCard>

        {/* Notification preferences */}
        <SectionCard title="Notifications" description="Choose what SudsFlow should alert you about">
          <div className="flex flex-col divide-y divide-border">
            <PrefRow
              icon={MessageCircle}
              label="WhatsApp alerts"
              description="New replies and delivery updates"
              checked={prefs.whatsappAlerts}
              onCheckedChange={() => togglePref("whatsappAlerts")}
            />
            <PrefRow
              icon={PackageX}
              label="Low stock alerts"
              description="When an inventory item hits its reorder level"
              checked={prefs.lowStockAlerts}
              onCheckedChange={() => togglePref("lowStockAlerts")}
            />
            <PrefRow
              icon={Wallet}
              label="Payment reminders"
              description="Overdue and upcoming invoice nudges"
              checked={prefs.paymentReminders}
              onCheckedChange={() => togglePref("paymentReminders")}
            />
            <PrefRow
              icon={Mail}
              label="Daily summary email"
              description="A recap of revenue, jobs, and expenses each evening"
              checked={prefs.dailySummaryEmail}
              onCheckedChange={() => togglePref("dailySummaryEmail")}
            />
          </div>
        </SectionCard>

        {/* Security */}
        <SectionCard title="Security">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <Lock className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">Password</p>
                  <p className="text-xs text-muted-foreground">Last changed unknown</p>
                </div>
              </div>
              <Button variant="outline" size="sm" disabled>
                Change password
              </Button>
            </div>
            <Alert>
              <AlertDescription>
                Account self-service (password changes, avatar uploads) isn&rsquo;t wired up on the
                backend yet — this is next on the roadmap.
              </AlertDescription>
            </Alert>
          </div>
        </SectionCard>

        <Separator />

        <Button
          variant="outline"
          className="w-fit gap-1.5 self-center text-destructive hover:text-destructive"
          onClick={handleLogout}
        >
          <LogOut className="size-4" />
          Log out of SudsFlow
        </Button>
      </div>
    </div>
  );
}

function PrefRow({
  icon: Icon,
  label,
  description,
  checked,
  onCheckedChange,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <Icon className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">{label}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}
