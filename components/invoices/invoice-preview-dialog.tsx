"use client";

import { Droplets, MessageCircle, Download, QrCode } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import { invoiceStatusStyles } from "@/lib/status-styles";
import {
  customerById,
  companyById,
  jobById,
  serviceById,
  branches,
} from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Invoice } from "@/lib/types";

export function InvoicePreviewDialog({
  invoice,
  onClose,
}: {
  invoice: Invoice | null;
  onClose: () => void;
}) {
  if (!invoice) return null;

  const customer = invoice.customerId ? customerById.get(invoice.customerId) : undefined;
  const company = invoice.companyId ? companyById.get(invoice.companyId) : undefined;
  const job = invoice.jobId ? jobById.get(invoice.jobId) : undefined;
  const branch = branches[0];

  const lineItems = job
    ? job.serviceIds.map((id) => serviceById.get(id)).filter(Boolean)
    : null;

  const billedTo = customer?.name ?? company?.name ?? "Walk-in customer";
  const whatsappNumber = customer?.phone.replace(/\D/g, "") ?? company?.phone.replace(/\D/g, "");

  return (
    <Dialog open={!!invoice} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader className="sr-only">
          <DialogTitle>Invoice {invoice.number}</DialogTitle>
          <DialogDescription>Invoice preview</DialogDescription>
        </DialogHeader>

        {/* Document surface */}
        <div className="rounded-xl border border-border bg-background p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Droplets className="size-4.5" />
              </span>
              <div>
                <p className="text-sm font-bold text-foreground">SudsFlow</p>
                <p className="text-[11px] text-muted-foreground">{branch.address}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold tracking-tight text-foreground">INVOICE</p>
              <p className="text-xs text-muted-foreground">{invoice.number}</p>
            </div>
          </div>

          <div className="my-4 h-0.5 rounded-full bg-primary/70" />

          <div className="flex items-start justify-between text-sm">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Billed to</p>
              <p className="font-medium text-foreground">{billedTo}</p>
              {company && <p className="text-xs text-muted-foreground">{company.contactPerson}</p>}
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Date</p>
              <p className="text-foreground">{formatDate(invoice.createdAt)}</p>
              <p className="mt-1 text-[11px] uppercase tracking-wide text-muted-foreground">Due</p>
              <p className="text-foreground">{formatDate(invoice.dueDate)}</p>
            </div>
          </div>

          <div className="mt-5 overflow-hidden rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/60 text-left text-xs text-muted-foreground">
                  <th className="px-3 py-2 font-medium">Description</th>
                  <th className="px-3 py-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {lineItems && lineItems.length > 0 ? (
                  lineItems.map((s) => (
                    <tr key={s!.id} className="border-t border-border">
                      <td className="px-3 py-2 text-foreground">{s!.name}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{formatCurrency(s!.price)}</td>
                    </tr>
                  ))
                ) : (
                  <tr className="border-t border-border">
                    <td className="px-3 py-2 text-foreground">
                      {company ? `Wash services (${company.name})` : "Wash & detailing services"}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {formatCurrency(invoice.amount)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex justify-end">
            <div className="w-40 space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCurrency(invoice.amount)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-1.5 font-semibold text-foreground">
                <span>Total</span>
                <span className="tabular-nums">{formatCurrency(invoice.amount)}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-end justify-between border-t border-dashed border-border pt-4">
            <div>
              <p className="text-sm font-medium text-foreground">Thank you for choosing SudsFlow! 🚿</p>
              <div className="mt-1.5">
                <StatusPill {...invoiceStatusStyles[invoice.status]} />
              </div>
            </div>
            <span className="flex size-12 items-center justify-center rounded-lg border border-border text-muted-foreground">
              <QrCode className="size-7" />
            </span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" className="gap-1.5" disabled>
            <Download className="size-4" />
            Download PDF
          </Button>
          {whatsappNumber && (
            <Button
              className="gap-1.5"
              onClick={() =>
                window.open(
                  `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                    `Hi, here's your invoice ${invoice.number} for ${formatCurrency(invoice.amount)}. Thank you!`
                  )}`,
                  "_blank"
                )
              }
            >
              <MessageCircle className="size-4" />
              Share via WhatsApp
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
