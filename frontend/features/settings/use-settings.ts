"use client";

// Feature hook backing the Settings screen (app/(dashboard)/settings/page.tsx).
// Each section keeps its own local, mutable copy of the relevant mock data
// so toggles/edits/adds all give real, immediate feedback in the UI.

import { useState } from "react";
import { toast } from "sonner";
import {
  branches,
  services as seedServices,
  appUsers as seedUsers,
  waTemplates as seedTemplates,
} from "@/lib/mock-data";
import type { ServiceItem, AppUser, WaTemplate } from "@/lib/types";

export function useSettings() {
  // Branch details
  const [branch, setBranch] = useState(branches[0]);
  const [branchDraft, setBranchDraft] = useState(branches[0]);
  const branchDirty =
    branchDraft.name !== branch.name ||
    branchDraft.address !== branch.address ||
    branchDraft.phone !== branch.phone;

  function saveBranch() {
    setBranch(branchDraft);
    toast.success("Branch details updated");
  }

  // Service catalog
  const [services, setServices] = useState<ServiceItem[]>(seedServices);
  function toggleService(id: string) {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s)));
  }
  function updateServicePrice(id: string, price: number) {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, price } : s)));
  }

  // Users & roles
  const [users, setUsers] = useState<AppUser[]>(seedUsers);
  function updateUserRole(id: string, role: AppUser["role"]) {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
    toast.success("Role updated");
  }

  // WhatsApp templates
  const [templates, setTemplates] = useState<WaTemplate[]>(seedTemplates);
  function updateTemplate(id: string, body: string) {
    setTemplates((prev) => prev.map((t) => (t.id === id ? { ...t, body } : t)));
    toast.success("Template saved");
  }

  // Tax / discount defaults
  const [taxPct, setTaxPct] = useState(0);
  const [vipDiscountPct, setVipDiscountPct] = useState(10);
  function saveBillingDefaults() {
    toast.success("Billing defaults saved", {
      description: `Tax ${taxPct}% · VIP discount ${vipDiscountPct}%`,
    });
  }

  // Backups
  const [lastBackup] = useState("Today, 3:00 AM");
  function runBackupNow() {
    toast.success("Backup started", { description: "This usually takes under a minute." });
  }

  return {
    branch,
    branchDraft,
    setBranchDraft,
    branchDirty,
    saveBranch,
    services,
    toggleService,
    updateServicePrice,
    users,
    updateUserRole,
    templates,
    updateTemplate,
    taxPct,
    setTaxPct,
    vipDiscountPct,
    setVipDiscountPct,
    saveBillingDefaults,
    lastBackup,
    runBackupNow,
  };
}
