"use client";

// Feature hook backing the Payments screen (app/(dashboard)/payments/page.tsx).

import { useMemo, useState } from "react";
import { payments, invoiceById, customerById, companyById } from "@/lib/mock-data";
import { MOCK_NOW } from "@/lib/clock";
import type { PaymentMethod } from "@/lib/types";

export type PaymentMethodFilter = PaymentMethod | "ALL";
export type PaymentPeriodFilter = "ALL" | "TODAY" | "WEEK" | "MONTH";

export function usePayments() {
  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState<PaymentMethodFilter>("ALL");
  const [period, setPeriod] = useState<PaymentPeriodFilter>("ALL");

  const enriched = useMemo(() => {
    return payments
      .map((p) => {
        const invoice = invoiceById.get(p.invoiceId);
        const customer = invoice?.customerId ? customerById.get(invoice.customerId) : undefined;
        const company = invoice?.companyId ? companyById.get(invoice.companyId) : undefined;
        return { payment: p, invoice, payerName: customer?.name ?? company?.name ?? "Walk-in" };
      })
      .sort((a, b) => new Date(b.payment.paidAt).getTime() - new Date(a.payment.paidAt).getTime());
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = MOCK_NOW;
    const DAY = 86_400_000;
    return enriched.filter(({ payment, invoice, payerName }) => {
      if (methodFilter !== "ALL" && payment.method !== methodFilter) return false;
      if (period !== "ALL") {
        const age = now - new Date(payment.paidAt).getTime();
        if (period === "TODAY" && age > DAY) return false;
        if (period === "WEEK" && age > DAY * 7) return false;
        if (period === "MONTH" && age > DAY * 30) return false;
      }
      if (!q) return true;
      return (
        payerName.toLowerCase().includes(q) ||
        invoice?.number.toLowerCase().includes(q)
      );
    });
  }, [enriched, search, methodFilter, period]);

  const summary = useMemo(() => {
    const totalCollected = filtered.reduce((sum, { payment }) => sum + payment.amount, 0);
    const byMethod = filtered.reduce<Record<string, number>>((acc, { payment }) => {
      acc[payment.method] = (acc[payment.method] ?? 0) + payment.amount;
      return acc;
    }, {});
    return { totalCollected, byMethod, count: filtered.length };
  }, [filtered]);

  return {
    payments: filtered,
    search,
    setSearch,
    methodFilter,
    setMethodFilter,
    period,
    setPeriod,
    summary,
    total: payments.length,
  };
}
