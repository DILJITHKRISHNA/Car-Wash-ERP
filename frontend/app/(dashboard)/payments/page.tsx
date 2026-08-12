"use client";

import { Search, Wallet, Receipt } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { StatTile } from "@/components/ui/stat-tile";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PaymentTable } from "@/components/payments/payment-table";
import {
  usePayments,
  type PaymentMethodFilter,
  type PaymentPeriodFilter,
} from "@/features/billing/use-payments";
import { formatCurrency } from "@/lib/format";

const METHODS: { value: PaymentMethodFilter; label: string }[] = [
  { value: "ALL", label: "All methods" },
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "CARD", label: "Card" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
  { value: "CREDIT", label: "Credit" },
];

const PERIODS: { value: PaymentPeriodFilter; label: string }[] = [
  { value: "ALL", label: "All time" },
  { value: "TODAY", label: "Today" },
  { value: "WEEK", label: "This week" },
  { value: "MONTH", label: "This month" },
];

export default function PaymentsPage() {
  const {
    payments,
    search,
    setSearch,
    methodFilter,
    setMethodFilter,
    period,
    setPeriod,
    summary,
    total,
  } = usePayments();

  return (
    <div>
      <PageHeader
        title="Payments"
        description={`${total} payments logged · reconciled against invoices automatically`}
      />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatTile
          label="Collected (filtered)"
          value={formatCurrency(summary.totalCollected)}
          icon={Wallet}
          tone="success"
        />
        <StatTile label="Payments" value={summary.count} icon={Receipt} tone="primary" />
        <StatTile
          label="Top method"
          value={
            Object.entries(summary.byMethod).sort((a, b) => b[1] - a[1])[0]?.[0].replace("_", " ") ??
            "—"
          }
          icon={Wallet}
          tone="info"
          className="col-span-2 sm:col-span-1"
        />
      </div>

      <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search payer or invoice…"
            className="pl-9"
          />
        </div>
        <Select value={methodFilter} onValueChange={(v) => setMethodFilter(v as PaymentMethodFilter)}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Method" />
          </SelectTrigger>
          <SelectContent>
            {METHODS.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={period} onValueChange={(v) => setPeriod(v as PaymentPeriodFilter)}>
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="Period" />
          </SelectTrigger>
          <SelectContent>
            {PERIODS.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-2xl border border-border bg-card card-shadow">
        {payments.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="No payments match your filters"
            description="Try a different method, period, or search term."
          />
        ) : (
          <PaymentTable rows={payments} />
        )}
      </div>
    </div>
  );
}
