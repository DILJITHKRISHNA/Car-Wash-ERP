"use client";

import { Search, FileText, AlertTriangle, Wallet } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { StatTile } from "@/components/ui/stat-tile";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InvoiceTable } from "@/components/invoices/invoice-table";
import { InvoicePreviewDialog } from "@/components/invoices/invoice-preview-dialog";
import { RecordPaymentDialog } from "@/components/invoices/record-payment-dialog";
import { useInvoices, type InvoiceStatusFilter } from "@/features/billing/use-invoices";
import { formatCompactCurrency } from "@/lib/format";

const TABS: { value: InvoiceStatusFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "UNPAID", label: "Unpaid" },
  { value: "PARTIAL", label: "Partial" },
  { value: "PAID", label: "Paid" },
  { value: "OVERDUE", label: "Overdue" },
];

export default function InvoicesPage() {
  const {
    invoices,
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
    total,
  } = useInvoices();

  return (
    <div>
      <PageHeader
        title="Invoices"
        description={`${total} invoices · filter by status, customer, or company`}
      />

      <div className="mb-5 grid grid-cols-3 gap-3">
        <StatTile label="Unpaid invoices" value={summary.unpaid} icon={FileText} tone="warning" />
        <StatTile label="Overdue" value={summary.overdue} icon={AlertTriangle} tone="destructive" />
        <StatTile
          label="Total outstanding"
          value={formatCompactCurrency(summary.outstanding)}
          icon={Wallet}
          tone="info"
        />
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as InvoiceStatusFilter)}>
          <TabsList>
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value}>
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice, customer, company…"
            className="pl-9"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card card-shadow">
        {invoices.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No invoices match your filters"
            description="Try a different status or search term."
          />
        ) : (
          <InvoiceTable
            invoices={invoices}
            onPreview={setPreviewId}
            onRecordPayment={setPaymentId}
          />
        )}
      </div>

      <InvoicePreviewDialog invoice={previewInvoice} onClose={() => setPreviewId(null)} />
      <RecordPaymentDialog
        invoice={paymentInvoice}
        remaining={paymentInvoice ? paymentInvoice.amount - paidAmountFor(paymentInvoice.id) : 0}
        onClose={() => setPaymentId(null)}
        onSubmit={(amount, method) => paymentInvoice && recordPayment(paymentInvoice.id, amount, method)}
      />
    </div>
  );
}
