"use client";

import Link from "next/link";
import { AlertCircle, Search, Car } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { ApiError } from "@/lib/api-client";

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
    isFiltered,
    filtered,
    total,
    page,
    setPage,
    pageSize,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    openVehicle,
    setOpenVehicleId,
    details,
    detailsLoading,
    saveVehicle,
    isSaving,
  } = useVehicleDirectory();

  return (
    <div>
      <PageHeader
        title="Vehicles"
        description={`${total} ${isFiltered ? "matching" : "vehicles on file"} · search by reg number, brand, or owner`}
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
        {isLoading ? (
          <div className="flex flex-col gap-3 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-4">
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription className="flex items-center justify-between gap-3">
                <span>
                  {error instanceof ApiError
                    ? error.message
                    : "Couldn't load vehicles. Check your connection and try again."}
                </span>
                <Button size="sm" variant="outline" onClick={() => void refetch()}>
                  Retry
                </Button>
              </AlertDescription>
            </Alert>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Car}
            title={isFiltered ? "No vehicles match your search" : "No vehicles yet"}
            description={
              isFiltered
                ? "Try a different registration number, brand, or owner name."
                : "Vehicles are added from a customer's profile — open a customer and choose Add vehicle."
            }
            action={
              !isFiltered ? (
                <Button render={<Link href="/customers" />}>Go to customers</Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <VehicleTable vehicles={filtered} onSelect={setOpenVehicleId} />
            <PaginationBar
              page={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              busy={isFetching}
            />
          </>
        )}
      </div>

      <VehicleDrawer
        vehicle={openVehicle}
        details={details}
        detailsLoading={detailsLoading}
        onClose={() => setOpenVehicleId(null)}
        onSave={saveVehicle}
        saving={isSaving}
      />
    </div>
  );
}
