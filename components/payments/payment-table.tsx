"use client";

import { CheckCircle2, Clock3 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusPill } from "@/components/ui/status-pill";
import { paymentMethodStyles } from "@/lib/status-styles";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { Invoice, Payment } from "@/lib/types";

export function PaymentTable({
  rows,
}: {
  rows: { payment: Payment; invoice?: Invoice; payerName: string }[];
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Payer</TableHead>
          <TableHead className="hidden sm:table-cell">Invoice</TableHead>
          <TableHead>Method</TableHead>
          <TableHead className="hidden md:table-cell">Recorded by</TableHead>
          <TableHead className="hidden lg:table-cell">Date</TableHead>
          <TableHead>Reconciled</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ payment, invoice, payerName }) => (
          <TableRow key={payment.id}>
            <TableCell className="font-medium text-foreground">{payerName}</TableCell>
            <TableCell className="hidden text-muted-foreground sm:table-cell">
              {invoice?.number ?? "—"}
            </TableCell>
            <TableCell>
              <StatusPill {...paymentMethodStyles[payment.method]} />
            </TableCell>
            <TableCell className="hidden text-muted-foreground md:table-cell">
              {payment.recordedBy}
            </TableCell>
            <TableCell className="hidden text-muted-foreground lg:table-cell">
              {formatDateTime(payment.paidAt)}
            </TableCell>
            <TableCell>
              {invoice?.status === "PAID" ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                  <CheckCircle2 className="size-3.5" /> Settled
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-warning-foreground">
                  <Clock3 className="size-3.5" /> Balance due
                </span>
              )}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums text-foreground">
              {formatCurrency(payment.amount)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
