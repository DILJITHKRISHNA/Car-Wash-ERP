"use client";

// Feature hook backing the Customers screen (app/(dashboard)/customers/page.tsx).
// Search, VIP filter, sort and paging are all done by the API
// (GET /customers); this hook owns the UI state around that, which
// customer's profile drawer is open, and the add/edit mutations.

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
  createCustomer,
  getCustomerProfile,
  listCustomers,
  updateCustomer,
  type CustomerPatch,
  type CustomerSort,
  type NewCustomerInput,
} from "@/lib/api/customers";
import { createVehicle, type NewVehicleInput } from "@/lib/api/vehicles";

export type { CustomerSort, NewCustomerInput };

export const CUSTOMERS_PAGE_SIZE = 20;

function errorMessage(err: unknown): string {
  return err instanceof ApiError
    ? err.message
    : "Couldn't reach the server. Check your connection and try again.";
}

export function useCustomerDirectory() {
  const queryClient = useQueryClient();
  const [search, setSearchState] = useState("");
  const [vipOnly, setVipOnlyState] = useState(false);
  const [sort, setSortState] = useState<CustomerSort>("recent");
  const [page, setPage] = useState(1);
  const [openCustomerId, setOpenCustomerId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  // Any change to what's being asked for starts again from the first page.
  const setSearch = (v: string) => {
    setSearchState(v);
    setPage(1);
  };
  const setVipOnly = (v: boolean) => {
    setVipOnlyState(v);
    setPage(1);
  };
  const setSort = (v: CustomerSort) => {
    setSortState(v);
    setPage(1);
  };

  const debouncedSearch = useDebouncedValue(search, 250);

  const list = useQuery({
    queryKey: ["customers", { search: debouncedSearch, vipOnly, sort, page }],
    queryFn: () =>
      listCustomers({
        search: debouncedSearch,
        vip: vipOnly,
        sort,
        page,
        limit: CUSTOMERS_PAGE_SIZE,
      }),
    placeholderData: keepPreviousData, // keep rows on screen while the next page/search loads
  });

  const profile = useQuery({
    queryKey: ["customer", openCustomerId],
    queryFn: () => getCustomerProfile(openCustomerId!),
    enabled: !!openCustomerId,
  });

  const items = list.data?.items ?? [];
  // The row from the table opens the drawer instantly; the full profile
  // (vehicles, timeline, invoices) fills in behind it.
  const openCustomer =
    profile.data?.customer ?? items.find((c) => c.id === openCustomerId) ?? null;

  const addMutation = useMutation({
    mutationFn: createCustomer,
    onSuccess: (customer) => {
      void queryClient.invalidateQueries({ queryKey: ["customers"] });
      setAddOpen(false);
      setOpenCustomerId(customer.id);
      toast.success("Customer added", {
        description: `${customer.name} · ${customer.phone}`,
      });
    },
    onError: (err) =>
      toast.error("Couldn't add customer", { description: errorMessage(err) }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: CustomerPatch }) =>
      updateCustomer(id, patch),
    onSuccess: (customer) => {
      void queryClient.invalidateQueries({ queryKey: ["customers"] });
      void queryClient.invalidateQueries({ queryKey: ["customer", customer.id] });
      toast.success("Customer updated");
    },
    onError: (err) =>
      toast.error("Couldn't save changes", { description: errorMessage(err) }),
  });

  const addVehicleMutation = useMutation({
    mutationFn: ({
      customerId,
      input,
    }: {
      customerId: string;
      input: NewVehicleInput;
    }) => createVehicle(customerId, input),
    onSuccess: (vehicle) => {
      void queryClient.invalidateQueries({ queryKey: ["customer", vehicle.customerId] });
      void queryClient.invalidateQueries({ queryKey: ["vehicles"] });
      toast.success("Vehicle added", { description: vehicle.regNumber });
    },
    onError: (err) =>
      toast.error("Couldn't add vehicle", { description: errorMessage(err) }),
  });

  /** Resolves true on success so the form can clear itself only then. */
  async function addCustomer(input: NewCustomerInput): Promise<boolean> {
    try {
      await addMutation.mutateAsync(input);
      return true;
    } catch {
      return false; // toast already shown by onError
    }
  }

  async function addVehicle(
    customerId: string,
    input: NewVehicleInput,
  ): Promise<boolean> {
    try {
      await addVehicleMutation.mutateAsync({ customerId, input });
      return true;
    } catch {
      return false;
    }
  }

  function saveCustomer(id: string, patch: CustomerPatch) {
    updateMutation.mutate({ id, patch });
  }

  return {
    // filters
    search,
    setSearch,
    vipOnly,
    setVipOnly,
    sort,
    setSort,
    isFiltered: debouncedSearch.trim() !== "" || vipOnly,
    // list
    filtered: items,
    total: list.data?.total ?? 0,
    page,
    setPage,
    pageSize: CUSTOMERS_PAGE_SIZE,
    isLoading: list.isLoading,
    isFetching: list.isFetching,
    isError: list.isError,
    error: list.error,
    refetch: list.refetch,
    // drawer
    openCustomerId,
    setOpenCustomerId,
    openCustomer,
    details: profile.data,
    detailsLoading: profile.isLoading,
    // actions
    addOpen,
    setAddOpen,
    addCustomer,
    isAdding: addMutation.isPending,
    saveCustomer,
    isSaving: updateMutation.isPending,
    addVehicle,
    isAddingVehicle: addVehicleMutation.isPending,
  };
}
