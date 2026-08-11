"use client";

// Feature hook backing the Invoices screen (app/(dashboard)/invoices/page.tsx).
// Keeps a local, mutable copy of the invoice list so recording a payment
// actually flips status (UNPAID/PARTIAL -> PARTIAL/PAID) live in the table —
// the same transition a real `POST /payments` response would drive.

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  invoices as seedInvoices,
  payments as seedPayments,
  customerById,
  companyById,
} from "@/lib/mock-data";
import { MOCK_NOW } from "@/lib/clock";
import type { Invoice, InvoiceStatus, Payment, PaymentMethod } from "@/lib/types";

export type InvoiceStatusFilter = InvoiceStatus | "ALL";

export function useInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>(seedInvoices);
  const [payments, setPayments] = useState<Payment[]>(seedPayments);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<InvoiceStatusFilter>("ALL");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);

  function paidAmountFor(invoiceId: string) {
    return payments
      .filter((p) => p.invoiceId === invoiceId)
      .reduce((sum, p) => sum + p.amount, 0);
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== "ALL" && inv.status !== statusFilter) return false;
      if (!q) return true;
      const customer = inv.customerId ? customerById.get(inv.customerId) : undefined;
      const company = inv.companyId ? companyById.get(inv.companyId) : undefined;
      return (
        inv.number.toLowerCase().includes(q) ||
        customer?.name.toLowerCase().includes(q) ||
        company?.name.toLowerCase().includes(q)
      );
    });
  }, [invoices, search, statusFilter]);

  const previewInvoice = invoices.find((i) => i.id === previewId) ?? null;
  const paymentInvoice = invoices.find((i) => i.id === paymentId) ?? null;

  function recordPayment(invoiceId: string, amount: number, method: PaymentMethod) {
    const invoice = invoices.find((i) => i.id === invoiceId);
    if (!invoice) return;

    const payment: Payment = {
      id: `pay-new-${Date.now()}`,
      invoiceId,
      method,
      amount,
      paidAt: new Date(MOCK_NOW).toISOString(),
      recordedBy: "Diljith Krishna",
    };
    setPayments((prev) => [...prev, payment]);

    const totalPaid = paidAmountFor(invoiceId) + amount;
    const nextStatus: InvoiceStatus = totalPaid >= invoice.amount ? "PAID" : "PARTIAL";
    setInvoices((prev) =>
      prev.map((i) => (i.id === invoiceId ? { ...i, status: nextStatus } : i))
    );

    toast.success(`Payment of ${amount.toLocaleString("en-IN")} recorded`, {
      description: `${invoice.number} is now ${nextStatus === "PAID" ? "fully paid" : "partially paid"}`,
    });
    setPaymentId(null);
  }

  const summary = useMemo(() => {
    return {
      unpaid: invoices.filter((i) => i.status === "UNPAID").length,
      overdue: invoices.filter((i) => i.status === "OVERDUE").length,
      outstanding: invoices
        .filter((i) => i.status !== "PAID")
        .reduce((sum, i) => sum + (i.amount - paidAmountFor(i.id)), 0),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invoices, payments]);

  return {
    invoices: filtered,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    previewInvoice,
    setPreviewId,
    paymentInvoice,
    setPaymentId,
    recordPayment,
    paidAmountFor,
    summary,
    total: invoices.length,
  };
}
