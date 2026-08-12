"use client";

import { Eye, IndianRupee, Building2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import { invoiceStatusStyles } from "@/lib/status-styles";
import { customerById, companyById } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Invoice } from "@/lib/types";

export function InvoiceTable({
  invoices,
  onPreview,
  onRecordPayment,
}: {
  invoices: Invoice[];
  onPreview: (id: string) => void;
  onRecordPayment: (id: string) => void;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Invoice</TableHead>
          <TableHead>Billed to</TableHead>
          <TableHead className="hidden md:table-cell">Date</TableHead>
          <TableHead className="hidden lg:table-cell">Due</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((inv) => {
          const customer = inv.customerId ? customerById.get(inv.customerId) : undefined;
          const company = inv.companyId ? companyById.get(inv.companyId) : undefined;
          return (
            <TableRow key={inv.id}>
              <TableCell className="font-medium text-foreground">{inv.number}</TableCell>
              <TableCell className="text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  {company && <Building2 className="size-3.5 text-info" />}
                  {customer?.name ?? company?.name ?? "Walk-in"}
                </span>
              </TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">
                {formatDate(inv.createdAt)}
              </TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">
                {formatDate(inv.dueDate)}
              </TableCell>
              <TableCell>
                <StatusPill {...invoiceStatusStyles[inv.status]} />
              </TableCell>
              <TableCell className="text-right font-medium tabular-nums text-foreground">
                {formatCurrency(inv.amount)}
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-1">
                  <Button variant="ghost" size="icon-sm" onClick={() => onPreview(inv.id)}>
                    <Eye className="size-4" />
                  </Button>
                  {inv.status !== "PAID" && (
                    <Button variant="ghost" size="icon-sm" onClick={() => onRecordPayment(inv.id)}>
                      <IndianRupee className="size-4" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
