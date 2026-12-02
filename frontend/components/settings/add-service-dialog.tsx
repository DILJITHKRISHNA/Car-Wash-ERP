"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SERVICE_CATEGORIES,
  type NewServiceInput,
} from "@/lib/api/services";

export function AddServiceDialog({
  open,
  onOpenChange,
  onCreate,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Resolves true when the service was created, false if the request failed. */
  onCreate: (input: NewServiceInput) => Promise<boolean>;
  submitting: boolean;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<NewServiceInput["category"]>("Exterior");
  const [price, setPrice] = useState("");
  const [minutes, setMinutes] = useState("");
  const [staff, setStaff] = useState("1");

  function reset() {
    setName("");
    setCategory("Exterior");
    setPrice("");
    setMinutes("");
    setStaff("1");
  }

  const priceNum = Number(price);
  const minutesNum = Number(minutes);
  const staffNum = Number(staff);
  const valid =
    name.trim().length >= 2 &&
    price.trim() !== "" &&
    Number.isFinite(priceNum) &&
    priceNum >= 0 &&
    Number.isInteger(minutesNum) &&
    minutesNum >= 1 &&
    Number.isInteger(staffNum) &&
    staffNum >= 1;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || submitting) return;
    const created = await onCreate({
      name: name.trim(),
      category,
      price: priceNum,
      estimatedMinutes: minutesNum,
      requiredStaff: staffNum,
    });
    // Keep what was typed if the request failed, so nothing has to be re-entered.
    if (created) {
      reset();
      onOpenChange(false);
    }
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
            <Sparkles className="size-4 text-primary" />
            Add service
          </DialogTitle>
          <DialogDescription>
            It appears in the New Wash picker straight away. You can switch it off later.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="svc-name">Service name *</Label>
            <Input
              id="svc-name"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Wax Polish"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Category *</Label>
            <Select
              value={category}
              onValueChange={(v) => v && setCategory(v as NewServiceInput["category"])}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SERVICE_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="svc-price">Price (₹) *</Label>
              <Input
                id="svc-price"
                type="number"
                min={0}
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="249"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="svc-minutes">Minutes *</Label>
              <Input
                id="svc-minutes"
                type="number"
                min={1}
                step="1"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                placeholder="20"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="svc-staff">Staff *</Label>
              <Input
                id="svc-staff"
                type="number"
                min={1}
                step="1"
                value={staff}
                onChange={(e) => setStaff(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter className="mt-1">
            <Button type="submit" disabled={!valid || submitting}>
              {submitting ? "Adding…" : "Add service"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
