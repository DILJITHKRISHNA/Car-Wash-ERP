"use client";

// Feature hook backing the Company detail screen
// (app/(dashboard)/companies/[id]/page.tsx).

import { useState } from "react";
import { toast } from "sonner";
import {
  companyById,
  jobs,
  invoices,
  payments,
  customerById,
  vehicleById,
  serviceById,
} from "@/lib/mock-data";
import { companyStats } from "./use-company-directory";

export function useCompanyDetail(companyId: string) {
  const company = companyById.get(companyId) ?? null;
  const [generated, setGenerated] = useState(false);

  const jobLog = jobs
    .filter((j) => j.companyId === companyId)
    .map((j) => ({
      job: j,
      customer: customerById.get(j.customerId),
      vehicle: vehicleById.get(j.vehicleId),
      services: j.serviceIds.map((id) => serviceById.get(id)?.name).filter(Boolean),
    }))
    .sort((a, b) => new Date(b.job.createdAt).getTime() - new Date(a.job.createdAt).getTime());

  const invoiceHistory = invoices
    .filter((i) => i.companyId === companyId)
    .map((inv) => ({
      invoice: inv,
      paid: payments.filter((p) => p.invoiceId === inv.id).reduce((s, p) => s + p.amount, 0),
    }))
    .sort((a, b) => new Date(b.invoice.createdAt).getTime() - new Date(a.invoice.createdAt).getTime());

  const stats = company ? companyStats(company.id) : null;
  const projectedAmount = company ? jobLog.length * company.ratePerVehicle : 0;

  function generateMonthlyInvoice() {
    if (!company) return;
    setGenerated(true);
    toast.success("Monthly invoice generated", {
      description: `${company.name} · ${jobLog.length} vehicles × ${company.ratePerVehicle.toLocaleString("en-IN")} = ${projectedAmount.toLocaleString("en-IN")}`,
    });
  }

  return { company, jobLog, invoiceHistory, stats, projectedAmount, generated, generateMonthlyInvoice };
}
