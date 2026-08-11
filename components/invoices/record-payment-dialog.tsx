"use client";

import { useState } from "react";
import { IndianRupee } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { customerById, companyById } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/format";
import type { Invoice, PaymentMethod } from "@/lib/types";
import { cn } from "@/lib/utils";

const METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "CARD", label: "Card" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
  { value: "CREDIT", label: "Credit" },
];

export function RecordPaymentDialog({
  invoice,
  remaining,
  onClose,
  onSubmit,
}: {
  invoice: Invoice | null;
  remaining: number;
  onClose: () => void;
  onSubmit: (amount: number, method: PaymentMethod) => void;
}) {
  return (
    <Dialog open={!!invoice} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        {/* Keyed on the invoice id so the amount field resets to the fresh
            balance whenever a different invoice is opened, without an
            effect syncing state from props. */}
        {invoice && (
          <RecordPaymentForm
            key={invoice.id}
            invoice={invoice}
            remaining={remaining}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function RecordPaymentForm({
  invoice,
  remaining,
  onSubmit,
}: {
  invoice: Invoice;
  remaining: number;
  onSubmit: (amount: number, method: PaymentMethod) => void;
}) {
  const [amount, setAmount] = useState(String(remaining));
  const [method, setMethod] = useState<PaymentMethod>("CASH");

  const customer = invoice.customerId ? customerById.get(invoice.customerId) : undefined;
  const company = invoice.companyId ? companyById.get(invoice.companyId) : undefined;
  const numericAmount = Number(amount) || 0;

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <IndianRupee className="size-4 text-primary" />
          Record payment
        </DialogTitle>
        <DialogDescription>
          {invoice.number} · {customer?.name ?? company?.name} · balance{" "}
          {formatCurrency(remaining)}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-3.5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pay-amount">Amount</Label>
          <Input
            id="pay-amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            max={remaining}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Payment method</Label>
          <div className="grid grid-cols-3 gap-1.5">
            {METHODS.map((m) => (
              <button
                key={m.value}
                onClick={() => setMethod(m.value)}
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-xs font-medium transition-all",
                  method === m.value
                    ? "border-primary bg-primary/[0.06] text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40"
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button
          disabled={numericAmount <= 0 || numericAmount > remaining}
          onClick={() => onSubmit(numericAmount, method)}
        >
          Record {numericAmount > 0 ? formatCurrency(numericAmount) : "payment"}
        </Button>
      </DialogFooter>
    </>
  );
}
