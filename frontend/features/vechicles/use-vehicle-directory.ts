"use client";

// Feature hook backing the Vehicles screen (app/(dashboard)/vehicles/page.tsx).

import { useMemo, useState } from "react";
import { vehicles, customerById } from "@/lib/mock-data";
import type { Vehicle } from "@/lib/types";

export type VehicleTypeFilter = Vehicle["vehicleType"] | "ALL";

export function useVehicleDirectory() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<VehicleTypeFilter>("ALL");
  const [openVehicleId, setOpenVehicleId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (typeFilter !== "ALL" && v.vehicleType !== typeFilter) return false;
      if (!q) return true;
      const owner = customerById.get(v.customerId);
      return (
        v.regNumber.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        owner?.name.toLowerCase().includes(q)
      );
    });
  }, [search, typeFilter]);

  const openVehicle = vehicles.find((v) => v.id === openVehicleId) ?? null;

  return {
    search,
    setSearch,
    typeFilter,
    setTypeFilter,
    filtered,
    openVehicleId,
    setOpenVehicleId,
    openVehicle,
    total: vehicles.length,
  };
}
