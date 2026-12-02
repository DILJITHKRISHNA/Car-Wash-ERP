"use client";

import { useState } from "react";
import { Car, Palette, User, Clock, FileText, Save } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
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
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { AvatarChip } from "@/components/ui/avatar-chip";
import { StatusPill } from "@/components/ui/status-pill";
import { jobStatusStyles, invoiceStatusStyles } from "@/lib/status-styles";
// The services catalog is still mock data until the Services/Jobs phase;
// it's only used to name services on wash-history rows (none exist yet).
import { serviceById } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/format";
import { getAvatarColor } from "@/lib/user-display";
import {
  VEHICLE_TYPE_OPTIONS,
  type VehicleDetail,
  type VehiclePatch,
  type VehicleType,
  type VehicleWithOwner,
} from "@/lib/api/vehicles";

export function VehicleDrawer({
  vehicle,
  details,
  detailsLoading,
  onClose,
  onSave,
  saving,
}: {
  vehicle: VehicleWithOwner | null;
  /** Wash + invoice history — arrives after the drawer opens. */
  details?: VehicleDetail;
  detailsLoading: boolean;
  onClose: () => void;
  onSave: (id: string, patch: VehiclePatch) => void;
  saving: boolean;
}) {
  return (
    <Sheet open={!!vehicle} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-lg">
        {/* Keyed on the id AND saved values so the edit form re-syncs after a
            save (the server normalizes reg numbers). */}
        {vehicle && (
          <VehicleDrawerBody
            key={[
              vehicle.id,
              vehicle.regNumber,
              vehicle.vehicleType,
              vehicle.brand,
              vehicle.model,
              vehicle.color,
              vehicle.notes,
            ].join("|")}
            vehicle={vehicle}
            details={details}
            detailsLoading={detailsLoading}
            onSave={onSave}
            saving={saving}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function VehicleDrawerBody({
  vehicle,
  details,
  detailsLoading,
  onSave,
  saving,
}: {
  vehicle: VehicleWithOwner;
  details?: VehicleDetail;
  detailsLoading: boolean;
  onSave: (id: string, patch: VehiclePatch) => void;
  saving: boolean;
}) {
  const [regNumber, setRegNumber] = useState(vehicle.regNumber);
  const [vehicleType, setVehicleType] = useState<VehicleType>(vehicle.vehicleType);
  const [brand, setBrand] = useState(vehicle.brand);
  const [model, setModel] = useState(vehicle.model);
  const [color, setColor] = useState(vehicle.color);
  const [notes, setNotes] = useState(vehicle.notes ?? "");

  const owner = vehicle.owner;
  const history = [...(details?.jobs ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const vehicleInvoices = details?.invoices ?? [];

  const patch: VehiclePatch = {};
  if (regNumber.trim() !== vehicle.regNumber) patch.regNumber = regNumber.trim();
  if (vehicleType !== vehicle.vehicleType) patch.vehicleType = vehicleType;
  if (brand.trim() !== vehicle.brand) patch.brand = brand.trim();
  if (model.trim() !== vehicle.model) patch.model = model.trim();
  if (color.trim() !== vehicle.color) patch.color = color.trim();
  if (notes.trim() !== (vehicle.notes ?? "")) patch.notes = notes.trim();
  const dirty = Object.keys(patch).length > 0;
  const valid =
    regNumber.trim().length >= 4 && brand.trim() && model.trim() && color.trim();

  return (
    <>
      <SheetHeader className="border-b border-border pb-4">
        <SheetTitle className="sr-only">{vehicle.regNumber}</SheetTitle>
        <SheetDescription className="sr-only">Vehicle history</SheetDescription>
        <div className="flex items-center gap-3 pr-8">
          <span className="flex size-11 items-center justify-center rounded-xl bg-brand-100 text-primary">
            <Car className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-bold text-foreground">{vehicle.regNumber}</h2>
            <p className="truncate text-xs text-muted-foreground">
              {vehicle.brand} {vehicle.model} · {vehicle.vehicleType}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1">
            <Palette className="size-3" /> {vehicle.color}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1">
            <User className="size-3" /> {owner.name}
          </span>
        </div>
      </SheetHeader>

      <div className="flex flex-col gap-6 px-4 py-4">
        <div>
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Clock className="size-3.5" /> Wash history
          </h3>
          {detailsLoading ? (
            <Skeleton className="h-16 w-full" />
          ) : history.length === 0 ? (
            <p className="text-sm text-muted-foreground">No washes recorded yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {history.map((j) => (
                <li key={j.id} className="rounded-xl border border-border p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{j.code}</span>
                    <StatusPill {...jobStatusStyles[j.status]} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {j.serviceIds.map((id) => serviceById.get(id)?.name).filter(Boolean).join(", ")}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{formatDate(j.createdAt)}</span>
                    <span className="font-medium text-foreground">{formatCurrency(j.totalAmount)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Separator />

        <div>
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <FileText className="size-3.5" /> Invoices
          </h3>
          {detailsLoading ? (
            <Skeleton className="h-8 w-full" />
          ) : vehicleInvoices.length === 0 ? (
            <p className="text-sm text-muted-foreground">No invoices for this vehicle yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {vehicleInvoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{inv.number}</span>
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums">{formatCurrency(inv.amount)}</span>
                    <StatusPill {...invoiceStatusStyles[inv.status]} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Separator />

        <div className="flex items-center gap-2.5 rounded-xl bg-muted/60 p-3">
          <AvatarChip name={owner.name} color={getAvatarColor(owner.id)} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{owner.name}</p>
            <p className="truncate text-xs text-muted-foreground">{owner.phone}</p>
          </div>
        </div>

        <Separator />

        {/* Edit */}
        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Edit vehicle
          </h3>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-reg">Reg. number</Label>
                <Input
                  id="edit-reg"
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  className="uppercase"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Type</Label>
                <Select value={vehicleType} onValueChange={(v) => v && setVehicleType(v as VehicleType)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VEHICLE_TYPE_OPTIONS.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-brand">Brand</Label>
                <Input id="edit-brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-model">Model</Label>
                <Input id="edit-model" value={model} onChange={(e) => setModel(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-color">Color</Label>
                <Input id="edit-color" value={color} onChange={(e) => setColor(e.target.value)} />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-vnotes">Notes</Label>
              <Input
                id="edit-vnotes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Scratch on rear bumper"
              />
            </div>
            <Button
              className="gap-1.5"
              disabled={!dirty || !valid || saving}
              onClick={() => onSave(vehicle.id, patch)}
            >
              <Save className="size-4" />
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
