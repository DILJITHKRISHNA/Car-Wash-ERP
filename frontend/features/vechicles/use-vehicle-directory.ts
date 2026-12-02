"use client";

// Feature hook backing the Vehicles screen (app/(dashboard)/vehicles/page.tsx).
// Search, type filter and paging are done by the API (GET /vehicles).

import { useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { ApiError } from "@/lib/api-client";
import {
  getVehicleDetail,
  listVehicles,
  updateVehicle,
  type VehiclePatch,
  type VehicleType,
} from "@/lib/api/vehicles";

export type VehicleTypeFilter = VehicleType | "ALL";

export const VEHICLES_PAGE_SIZE = 20;

export function useVehicleDirectory() {
  const queryClient = useQueryClient();
  const [search, setSearchState] = useState("");
  const [typeFilter, setTypeFilterState] = useState<VehicleTypeFilter>("ALL");
  const [page, setPage] = useState(1);
  const [openVehicleId, setOpenVehicleId] = useState<string | null>(null);

  const setSearch = (v: string) => {
    setSearchState(v);
    setPage(1);
  };
  const setTypeFilter = (v: VehicleTypeFilter) => {
    setTypeFilterState(v);
    setPage(1);
  };

  const debouncedSearch = useDebouncedValue(search, 250);

  const list = useQuery({
    queryKey: ["vehicles", { search: debouncedSearch, typeFilter, page }],
    queryFn: () =>
      listVehicles({
        search: debouncedSearch,
        type: typeFilter === "ALL" ? undefined : typeFilter,
        page,
        limit: VEHICLES_PAGE_SIZE,
      }),
    placeholderData: keepPreviousData,
  });

  const detail = useQuery({
    queryKey: ["vehicle", openVehicleId],
    queryFn: () => getVehicleDetail(openVehicleId!),
    enabled: !!openVehicleId,
  });

  const items = list.data?.items ?? [];
  const openVehicle =
    detail.data?.vehicle ?? items.find((v) => v.id === openVehicleId) ?? null;

  const updateMutation = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: VehiclePatch }) =>
      updateVehicle(id, patch),
    onSuccess: ({ vehicle }) => {
      void queryClient.invalidateQueries({ queryKey: ["vehicles"] });
      void queryClient.invalidateQueries({ queryKey: ["vehicle", vehicle.id] });
      // The owner's profile lists this vehicle too.
      void queryClient.invalidateQueries({ queryKey: ["customer", vehicle.customerId] });
      toast.success("Vehicle updated");
    },
    onError: (err) =>
      toast.error("Couldn't save changes", {
        description:
          err instanceof ApiError
            ? err.message
            : "Couldn't reach the server. Check your connection and try again.",
      }),
  });

  return {
    search,
    setSearch,
    typeFilter,
    setTypeFilter,
    isFiltered: debouncedSearch.trim() !== "" || typeFilter !== "ALL",
    filtered: items,
    total: list.data?.total ?? 0,
    page,
    setPage,
    pageSize: VEHICLES_PAGE_SIZE,
    isLoading: list.isLoading,
    isFetching: list.isFetching,
    isError: list.isError,
    error: list.error,
    refetch: list.refetch,
    openVehicleId,
    setOpenVehicleId,
    openVehicle,
    details: detail.data,
    detailsLoading: detail.isLoading,
    saveVehicle: (id: string, patch: VehiclePatch) =>
      updateMutation.mutate({ id, patch }),
    isSaving: updateMutation.isPending,
  };
}
