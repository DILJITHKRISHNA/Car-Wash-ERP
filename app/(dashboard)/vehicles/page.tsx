"use client";

import { Search, Car } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VehicleTable } from "@/components/vechicles/vehicle-table";
import { VehicleDrawer } from "@/components/vechicles/vehicle-drawer";
import { useVehicleDirectory, type VehicleTypeFilter } from "@/features/vechicles/use-vehicle-directory";

const TYPES: { value: VehicleTypeFilter; label: string }[] = [
  { value: "ALL", label: "All types" },
  { value: "HATCHBACK", label: "Hatchback" },
  { value: "SEDAN", label: "Sedan" },
  { value: "SUV", label: "SUV" },
  { value: "VAN", label: "Van" },
  { value: "TRUCK", label: "Truck" },
  { value: "BIKE", label: "Bike" },
];

export default function VehiclesPage() {
  const {
    search,
    setSearch,
    typeFilter,
    setTypeFilter,
    filtered,
    openVehicle,
    setOpenVehicleId,
    total,
  } = useVehicleDirectory();

  return (
    <div>
      <PageHeader
        title="Vehicles"
        description={`${total} vehicles on file · search by reg number, brand, or owner`}
      />

      <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reg number, brand, or owner…"
            className="pl-9"
          />
        </div>
        <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as VehicleTypeFilter)}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            {TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-2xl border border-border bg-card card-shadow">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Car}
            title="No vehicles match your search"
            description="Try a different registration number, brand, or owner name."
          />
        ) : (
          <VehicleTable vehicles={filtered} onSelect={setOpenVehicleId} />
        )}
      </div>

      <VehicleDrawer vehicle={openVehicle} onClose={() => setOpenVehicleId(null)} />
    </div>
  );
}
