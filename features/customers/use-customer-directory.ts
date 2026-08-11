"use client";

// Feature hook backing the Customers screen (app/(dashboard)/customers/page.tsx).
// Owns search/filter state for the table, which customer's profile drawer is
// open, and a local copy of the customer list so Add/Edit actually mutate
// the table live — the same shape a real POST/PATCH /customers would return.

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { customers as seedCustomers } from "@/lib/mock-data";
import { MOCK_NOW } from "@/lib/clock";
import type { Customer } from "@/lib/types";

export type CustomerSort = "recent" | "name" | "spend" | "outstanding";

const AVATAR_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

export interface NewCustomerInput {
  name: string;
  phone: string;
  place: string;
  isVip: boolean;
}

export function useCustomerDirectory() {
  const [customers, setCustomers] = useState<Customer[]>(seedCustomers);
  const [search, setSearch] = useState("");
  const [vipOnly, setVipOnly] = useState(false);
  const [sort, setSort] = useState<CustomerSort>("recent");
  const [openCustomerId, setOpenCustomerId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = customers.filter((c) => {
      if (vipOnly && !c.isVip) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.replace(/\s/g, "").includes(q.replace(/\s/g, "")) ||
        c.place.toLowerCase().includes(q)
      );
    });

    list = [...list].sort((a, b) => {
      switch (sort) {
        case "name":
          return a.name.localeCompare(b.name);
        case "spend":
          return b.totalSpend - a.totalSpend;
        case "outstanding":
          return b.outstandingBalance - a.outstandingBalance;
        default:
          return new Date(b.lastVisit).getTime() - new Date(a.lastVisit).getTime();
      }
    });

    return list;
  }, [customers, search, vipOnly, sort]);

  const openCustomer = customers.find((c) => c.id === openCustomerId) ?? null;

  function addCustomer(input: NewCustomerInput) {
    const customer: Customer = {
      id: `cu-new-${Date.now()}`,
      name: input.name,
      phone: input.phone,
      place: input.place || "—",
      customerType: "INDIVIDUAL",
      isVip: input.isVip,
      discountPct: input.isVip ? 10 : 0,
      totalVisits: 0,
      totalSpend: 0,
      outstandingBalance: 0,
      lastVisit: new Date(MOCK_NOW).toISOString(),
      waOptOut: false,
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    };
    setCustomers((prev) => [customer, ...prev]);
    setAddOpen(false);
    toast.success("Customer added", { description: `${customer.name} · ${customer.phone}` });
    setOpenCustomerId(customer.id);
  }

  function updateCustomer(id: string, patch: Partial<Customer>) {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    toast.success("Customer updated");
  }

  return {
    search,
    setSearch,
    vipOnly,
    setVipOnly,
    sort,
    setSort,
    filtered,
    openCustomerId,
    setOpenCustomerId,
    openCustomer,
    total: customers.length,
    addOpen,
    setAddOpen,
    addCustomer,
    updateCustomer,
  };
}
