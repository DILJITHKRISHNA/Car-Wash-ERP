"use client";

import { useState } from "react";
import {
  Star,
  Phone,
  MapPin,
  Car,
  Clock,
  FileText,
  Plus,
  Save,
  MessageCircle,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { AvatarChip } from "@/components/ui/avatar-chip";
import { StatusPill } from "@/components/ui/status-pill";
import { AddVehicleForm } from "@/components/customers/add-vehicle-form";
import { invoiceStatusStyles } from "@/lib/status-styles";
import { formatCurrency, formatDate, timeAgoLive } from "@/lib/format";
import type { Customer } from "@/lib/types";
import type { CustomerPatch, CustomerProfile } from "@/lib/api/customers";
import type { NewVehicleInput } from "@/lib/api/vehicles";

export function CustomerDrawer({
  customer,
  details,
  detailsLoading,
  onClose,
  onSave,
  saving,
  onAddVehicle,
  addingVehicle,
}: {
  customer: Customer | null;
  /** Vehicles, timeline and invoices — arrive after the drawer opens. */
  details?: CustomerProfile;
  detailsLoading: boolean;
  onClose: () => void;
  onSave: (id: string, patch: CustomerPatch) => void;
  saving: boolean;
  onAddVehicle: (customerId: string, input: NewVehicleInput) => Promise<boolean>;
  addingVehicle: boolean;
}) {
  return (
    <Sheet open={!!customer} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-lg">
        {/* Keyed on the customer id AND the saved values, so the edit form
            resets when a different customer is opened and re-syncs after a
            save (the server normalizes e.g. phone numbers) — without an
            effect copying props into state. */}
        {customer && (
          <CustomerDrawerBody
            key={[
              customer.id,
              customer.name,
              customer.phone,
              customer.place,
              customer.isVip,
              customer.notes,
            ].join("|")}
            customer={customer}
            details={details}
            detailsLoading={detailsLoading}
            onSave={onSave}
            saving={saving}
            onAddVehicle={onAddVehicle}
            addingVehicle={addingVehicle}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function CustomerDrawerBody({
  customer,
  details,
  detailsLoading,
  onSave,
  saving,
  onAddVehicle,
  addingVehicle,
}: {
  customer: Customer;
  details?: CustomerProfile;
  detailsLoading: boolean;
  onSave: (id: string, patch: CustomerPatch) => void;
  saving: boolean;
  onAddVehicle: (customerId: string, input: NewVehicleInput) => Promise<boolean>;
  addingVehicle: boolean;
}) {
  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(customer.phone);
  const [place, setPlace] = useState(customer.place ?? "");
  const [isVip, setIsVip] = useState(customer.isVip);
  const [notes, setNotes] = useState(customer.notes ?? "");
  const [addingVehicleOpen, setAddingVehicleOpen] = useState(false);

  const vehicles = details?.vehicles ?? [];
  const timeline = details?.timeline ?? [];
  const customerInvoices = details?.invoices ?? [];

  // Send only what actually changed — keeps the audit log meaningful and
  // means a receptionist saving a note never trips the VIP/discount rule.
  const patch: CustomerPatch = {};
  if (name !== customer.name) patch.name = name;
  if (phone !== customer.phone) patch.phone = phone;
  if (place !== (customer.place ?? "")) patch.place = place;
  if (isVip !== customer.isVip) patch.isVip = isVip;
  if (notes !== (customer.notes ?? "")) patch.notes = notes;
  const dirty = Object.keys(patch).length > 0;

  return (
    <>
      <SheetHeader className="border-b border-border pb-4">
        <SheetTitle className="sr-only">{customer.name}</SheetTitle>
        <SheetDescription className="sr-only">Customer profile</SheetDescription>
        <div className="flex items-center gap-3 pr-8">
          <AvatarChip name={customer.name} color={customer.avatarColor} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h2 className="truncate text-base font-bold text-foreground">{customer.name}</h2>
              {customer.isVip && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-warning/20 px-1.5 py-0.5 text-[10px] font-bold text-warning-foreground">
                  <Star className="size-2.5 fill-current" /> VIP
                </span>
              )}
            </div>
            <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
              <Phone className="size-3" /> {customer.phone}
              <span className="mx-0.5">·</span>
              <MapPin className="size-3" /> {customer.place ?? "—"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="rounded-lg bg-muted/60 px-2.5 py-2 text-center">
            <p className="text-sm font-bold tabular-nums text-foreground">{customer.totalVisits}</p>
            <p className="text-[10px] text-muted-foreground">Visits</p>
          </div>
          <div className="rounded-lg bg-muted/60 px-2.5 py-2 text-center">
            <p className="text-sm font-bold tabular-nums text-foreground">
              {formatCurrency(customer.totalSpend)}
            </p>
            <p className="text-[10px] text-muted-foreground">Total spend</p>
          </div>
          <div className="rounded-lg bg-muted/60 px-2.5 py-2 text-center">
            <p
              className={`text-sm font-bold tabular-nums ${customer.outstandingBalance > 0 ? "text-destructive" : "text-foreground"}`}
            >
              {formatCurrency(customer.outstandingBalance)}
            </p>
            <p className="text-[10px] text-muted-foreground">Outstanding</p>
          </div>
        </div>
      </SheetHeader>

      <div className="flex flex-col gap-6 px-4 py-4">
        {/* Vehicles */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Car className="size-3.5" /> Vehicles
            </h3>
            {!addingVehicleOpen && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 gap-1 px-2 text-xs"
                onClick={() => setAddingVehicleOpen(true)}
              >
                <Plus className="size-3.5" /> Add vehicle
              </Button>
            )}
          </div>
          {detailsLoading ? (
            <Skeleton className="h-8 w-48" />
          ) : vehicles.length === 0 && !addingVehicleOpen ? (
            <p className="text-sm text-muted-foreground">No vehicles on file yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {vehicles.map((v) => (
                <span
                  key={v.id}
                  className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs"
                >
                  <span className="font-semibold">{v.regNumber}</span>
                  <span className="text-muted-foreground">{v.brand} {v.model}</span>
                </span>
              ))}
            </div>
          )}
          {addingVehicleOpen && (
            <AddVehicleForm
              onSubmit={(input) => onAddVehicle(customer.id, input)}
              onCancel={() => setAddingVehicleOpen(false)}
              submitting={addingVehicle}
            />
          )}
        </div>

        <Separator />

        {/* Invoices */}
        <div>
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <FileText className="size-3.5" /> Invoice history
          </h3>
          {detailsLoading ? (
            <Skeleton className="h-8 w-full" />
          ) : customerInvoices.length === 0 ? (
            <p className="text-sm text-muted-foreground">No invoices yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {customerInvoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-foreground">{inv.number}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(inv.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium tabular-nums">{formatCurrency(inv.amount)}</span>
                    <StatusPill {...invoiceStatusStyles[inv.status]} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Separator />

        {/* Timeline */}
        <div>
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Clock className="size-3.5" /> Timeline
          </h3>
          {detailsLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : timeline.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {timeline.map((t) => (
                <li key={t.id} className="flex gap-2.5 text-sm">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <div className="min-w-0 flex-1">
                    <p className="text-foreground">{t.description}</p>
                    <p className="text-xs text-muted-foreground">{timeAgoLive(t.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Separator />

        {/* Edit */}
        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Edit profile
          </h3>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-name">Name</Label>
                <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input id="edit-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-place">Place</Label>
              <Input id="edit-place" value={place} onChange={(e) => setPlace(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-notes">Notes</Label>
              <Input
                id="edit-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Prefers text over calls"
              />
            </div>
            <div className="flex items-center justify-between rounded-xl bg-muted/60 p-3">
              <span className="text-sm font-medium text-foreground">VIP customer</span>
              <Switch checked={isVip} onCheckedChange={setIsVip} />
            </div>

            <div className="flex gap-2 pt-1">
              <Button
                variant="outline"
                className="flex-1 gap-1.5"
                onClick={() => window.open(`https://wa.me/${customer.phone.replace(/\D/g, "")}`, "_blank")}
              >
                <MessageCircle className="size-4" />
                WhatsApp
              </Button>
              <Button
                className="flex-1 gap-1.5"
                disabled={!dirty || saving}
                onClick={() => onSave(customer.id, patch)}
              >
                <Save className="size-4" />
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
