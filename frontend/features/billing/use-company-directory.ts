"use client";

// Feature hook backing the Company Accounts list (app/(dashboard)/companies/page.tsx).

import { useMemo, useState } from "react";
import { companies, jobs, invoices, payments } from "@/lib/mock-data";

export function companyStats(companyId: string) {
  const companyJobs = jobs.filter((j) => j.companyId === companyId);
  const companyInvoices = invoices.filter((i) => i.companyId === companyId);
  const receivables = companyInvoices
    .filter((i) => i.status !== "PAID")
    .reduce((sum, inv) => {
      const paid = payments
        .filter((p) => p.invoiceId === inv.id)
        .reduce((s, p) => s + p.amount, 0);
      return sum + (inv.amount - paid);
    }, 0);
  return {
    monthlyJobCount: companyJobs.length,
    receivables,
    invoiceCount: companyInvoices.length,
  };
}

export function useCompanyDirectory() {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter(
      (c) => c.name.toLowerCase().includes(q) || c.contactPerson.toLowerCase().includes(q)
    );
  }, [search]);

  return { search, setSearch, filtered, total: companies.length };
}
