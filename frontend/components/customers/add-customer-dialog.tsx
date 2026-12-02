"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import type { NewCustomerInput } from "@/features/customers/use-customer-directory";

export function AddCustomerDialog({
  open,
  onOpenChange,
  onCreate,
  submitting = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Resolves true when the customer was created, false if the request failed. */
  onCreate: (input: NewCustomerInput) => Promise<boolean>;
  submitting?: boolean;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [place, setPlace] = useState("");
  const [isVip, setIsVip] = useState(false);

  function reset() {
    setName("");
    setPhone("");
    setPlace("");
    setIsVip(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || submitting) return;
    const created = await onCreate({
      name: name.trim(),
      phone: phone.trim(),
      place: place.trim(),
      isVip,
    });
    // Keep what was typed if the request failed, so nothing has to be re-entered.
    if (created) reset();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) reset();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="size-4 text-primary" />
            Add customer
          </DialogTitle>
          <DialogDescription>
            Just the essentials — vehicles and services get added on their first wash.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cust-name">Full name *</Label>
            <Input id="cust-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ravi Shankar" required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cust-phone">Phone *</Label>
            <Input id="cust-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 90000 00000" required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cust-place">Place</Label>
            <Input id="cust-place" value={place} onChange={(e) => setPlace(e.target.value)} placeholder="e.g. Kaloor" />
          </div>
          <div className="flex items-center justify-between rounded-xl bg-muted/60 p-3">
            <div>
              <p className="text-sm font-medium text-foreground">Mark as VIP</p>
              <p className="text-xs text-muted-foreground">Applies a 10% auto-discount on jobs</p>
            </div>
            <Switch checked={isVip} onCheckedChange={setIsVip} />
          </div>
          <DialogFooter className="mt-1">
            <Button type="submit" disabled={!name.trim() || !phone.trim() || submitting}>
              {submitting ? "Adding…" : "Add customer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
