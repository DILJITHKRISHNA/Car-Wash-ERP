"use client";

// Feature hook backing the New Wash screen (app/(dashboard)/new-wash/page.tsx).
// Owns every bit of state for the progressive phone -> vehicle -> services
// flow so the page component stays presentational. Runs entirely on the
// mock data layer for now; swapping in real POST /jobs + customer lookup
// calls later only touches this file.

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { customers, vehiclesByCustomer, services, companies } from "@/lib/mock-data";
import type { Customer, Vehicle } from "@/lib/types";
import { formatCurrency } from "@/lib/format";

function digitsOnly(v: string) {
  return v.replace(/\D/g, "");
}

export const serviceCategories = ["Exterior", "Interior", "Detailing", "Add-on"] as const;

export interface JustStartedJob {
  code: string;
  customerName: string;
}

export function useNewWashForm() {
  const [phone, setPhone] = useState("");
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPlace, setNewCustomerPlace] = useState("");
  const [resetKey, setResetKey] = useState(0);

  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [addingVehicle, setAddingVehicle] = useState(false);
  const [newVehicleReg, setNewVehicleReg] = useState("");
  const [newVehicleModel, setNewVehicleModel] = useState("");

  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [billToCompany, setBillToCompany] = useState(false);
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "");
  const [justStarted, setJustStarted] = useState<JustStartedJob | null>(null);

  const digits = digitsOnly(phone);

  const matchedCustomer: Customer | undefined = useMemo(() => {
    if (digits.length < 6) return undefined;
    return customers.find((c) => digitsOnly(c.phone).endsWith(digits));
  }, [digits]);

  const isNewCustomerFlow = digits.length >= 10 && !matchedCustomer;
  const customerVehicles: Vehicle[] = matchedCustomer
    ? (vehiclesByCustomer.get(matchedCustomer.id) ?? [])
    : [];

  const customerResolved =
    !!matchedCustomer || (isNewCustomerFlow && newCustomerName.trim().length > 1);

  const vehicleResolved =
    !!selectedVehicleId || (addingVehicle && newVehicleReg.trim().length >= 4);

  const selectedServices = services.filter((s) => selectedServiceIds.includes(s.id));
  const subtotal = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const discountPct = matchedCustomer?.isVip ? matchedCustomer.discountPct : 0;
  const discountAmount = Math.round((subtotal * discountPct) / 100);
  const total = subtotal - discountAmount;
  const estimatedMinutes = selectedServices.reduce((sum, s) => sum + s.estimatedMinutes, 0);

  function toggleService(id: string) {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  function quickFillCustomer(c: Customer) {
    setPhone(c.phone);
  }

  function quickFillNewNumber() {
    setPhone("+91 99999 00011");
  }

  function selectVehicle(id: string) {
    setSelectedVehicleId(id);
    setAddingVehicle(false);
  }

  function startAddingVehicle() {
    setAddingVehicle(true);
    setSelectedVehicleId(null);
  }

  function resetForm() {
    setPhone("");
    setNewCustomerName("");
    setNewCustomerPlace("");
    setSelectedVehicleId(null);
    setAddingVehicle(false);
    setNewVehicleReg("");
    setNewVehicleModel("");
    setSelectedServiceIds([]);
    setBillToCompany(false);
    setJustStarted(null);
    setResetKey((k) => k + 1);
  }

  function startJob() {
    const code = `JB-${2050 + Math.floor(Math.random() * 900)}`;
    const customerName = matchedCustomer?.name ?? (newCustomerName || "New customer");
    toast.success(`Job ${code} started`, {
      description: `${customerName} · ${selectedServices.length} service${selectedServices.length === 1 ? "" : "s"} · ${formatCurrency(total)}`,
    });
    setJustStarted({ code, customerName });
  }

  return {
    // step 1
    phone,
    setPhone,
    matchedCustomer,
    isNewCustomerFlow,
    newCustomerName,
    setNewCustomerName,
    newCustomerPlace,
    setNewCustomerPlace,
    quickFillCustomer,
    quickFillNewNumber,
    customerResolved,
    // step 2
    customerVehicles,
    selectedVehicleId,
    selectVehicle,
    addingVehicle,
    startAddingVehicle,
    newVehicleReg,
    setNewVehicleReg,
    newVehicleModel,
    setNewVehicleModel,
    vehicleResolved,
    // step 3
    selectedServiceIds,
    toggleService,
    selectedServices,
    billToCompany,
    setBillToCompany,
    companyId,
    setCompanyId,
    // totals
    subtotal,
    discountPct,
    discountAmount,
    total,
    estimatedMinutes,
    // lifecycle
    justStarted,
    startJob,
    resetForm,
    resetKey,
  };
}
