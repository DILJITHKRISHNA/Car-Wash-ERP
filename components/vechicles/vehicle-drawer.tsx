"use client";

import { Car, Palette, User, Clock, FileText } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { AvatarChip } from "@/components/ui/avatar-chip";
import { StatusPill } from "@/components/ui/status-pill";
import { jobStatusStyles, invoiceStatusStyles } from "@/lib/status-styles";
import { customerById, jobs, invoices, serviceById } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Vehicle } from "@/lib/types";

export function VehicleDrawer({
  vehicle,
  onClose,
}: {
  vehicle: Vehicle | null;
  onClose: () => void;
}) {
  if (!vehicle) return null;

  const owner = customerById.get(vehicle.customerId);
  const history = jobs
    .filter((j) => j.vehicleId === vehicle.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const vehicleInvoices = invoices.filter((i) => history.some((j) => j.id === i.jobId));

  return (
    <Sheet open={!!vehicle} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-lg">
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
            {owner && (
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1">
                <User className="size-3" /> {owner.name}
              </span>
            )}
          </div>
        </SheetHeader>

        <div className="flex flex-col gap-6 px-4 py-4">
          <div>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Clock className="size-3.5" /> Wash history
            </h3>
            {history.length === 0 ? (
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
            {vehicleInvoices.length === 0 ? (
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

          {owner && (
            <>
              <Separator />
              <div className="flex items-center gap-2.5 rounded-xl bg-muted/60 p-3">
                <AvatarChip name={owner.name} color={owner.avatarColor} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{owner.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{owner.phone}</p>
                </div>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
