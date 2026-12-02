"use client";

// Feature hook backing the Settings screen (app/(dashboard)/settings/page.tsx).
// Each section keeps its own local, mutable copy of the relevant mock data
// so toggles/edits/adds all give real, immediate feedback in the UI.

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { ApiError } from "@/lib/api-client";
import {
  createService,
  deactivateService,
  listServices,
  updateService,
  type NewServiceInput,
  type ServicePatch,
} from "@/lib/api/services";
import {
  branches,
  appUsers as seedUsers,
  waTemplates as seedTemplates,
} from "@/lib/mock-data";
import type { AppUser, WaTemplate } from "@/lib/types";

/** Same rule as the API (PRICING_ROLES): who may change the catalog. */
const CATALOG_ROLES: AppUser["role"][] = ["OWNER", "ADMIN", "MANAGER"];

function errorMessage(err: unknown): string {
  return err instanceof ApiError
    ? err.message
    : "Couldn't reach the server. Check your connection and try again.";
}

export function useSettings() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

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

  // Service catalog — backed by the API (GET/POST/PATCH/DELETE /services).
  // Settings needs every service, including switched-off ones.
  const canManageCatalog = !!user && CATALOG_ROLES.includes(user.role);

  const servicesQuery = useQuery({
    queryKey: ["services", "all"],
    queryFn: () => listServices(),
  });

  const refreshServices = () =>
    queryClient.invalidateQueries({ queryKey: ["services"] });

  const addServiceMutation = useMutation({
    mutationFn: createService,
    onSuccess: (service) => {
      void refreshServices();
      toast.success("Service added", { description: service.name });
    },
    onError: (err) =>
      toast.error("Couldn't add service", { description: errorMessage(err) }),
  });

  const updateServiceMutation = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: ServicePatch }) =>
      updateService(id, patch),
    onSuccess: () => {
      void refreshServices();
      toast.success("Service updated");
    },
    onError: (err) =>
      toast.error("Couldn't update service", { description: errorMessage(err) }),
  });

  const deactivateServiceMutation = useMutation({
    mutationFn: deactivateService,
    onSuccess: (service) => {
      void refreshServices();
      toast.success("Service switched off", { description: service.name });
    },
    onError: (err) =>
      toast.error("Couldn't switch service off", { description: errorMessage(err) }),
  });

  /** Resolves true on success so the Add dialog closes only then. */
  async function addService(input: NewServiceInput): Promise<boolean> {
    try {
      await addServiceMutation.mutateAsync(input);
      return true;
    } catch {
      return false; // toast already shown by onError
    }
  }

  function toggleService(id: string, active: boolean) {
    // Switching off is the API's soft delete; switching on is a plain update.
    if (active) updateServiceMutation.mutate({ id, patch: { active: true } });
    else deactivateServiceMutation.mutate(id);
  }

  function updateServicePrice(id: string, price: number) {
    updateServiceMutation.mutate({ id, patch: { price } });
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
    services: servicesQuery.data ?? [],
    servicesLoading: servicesQuery.isLoading,
    servicesError: servicesQuery.error,
    refetchServices: servicesQuery.refetch,
    canManageCatalog,
    addService,
    isAddingService: addServiceMutation.isPending,
    isSavingService:
      updateServiceMutation.isPending || deactivateServiceMutation.isPending,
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
