"use client";

import { AlertCircle, Search, UserPlus, Star, Download } from "lucide-react";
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
import { CustomerTable } from "@/components/customers/customer-table";
import { CustomerDrawer } from "@/components/customers/customer-drawer";
import { AddCustomerDialog } from "@/components/customers/add-customer-dialog";
import { useCustomerDirectory, type CustomerSort } from "@/features/customers/use-customer-directory";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";

export default function CustomersPage() {
  const {
    search,
    setSearch,
    vipOnly,
    setVipOnly,
    sort,
    setSort,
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
    openCustomer,
    setOpenCustomerId,
    details,
    detailsLoading,
    addOpen,
    setAddOpen,
    addCustomer,
    isAdding,
    saveCustomer,
    isSaving,
    addVehicle,
    isAddingVehicle,
  } = useCustomerDirectory();

  return (
    <div>
      <PageHeader
        title="Customers"
        description={`${total} ${isFiltered ? "matching" : "total"} · instant search by name, phone, place, or vehicle number`}
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="size-4" />
              Export
            </Button>
            <Button size="sm" className="gap-1.5" onClick={() => setAddOpen(true)}>
              <UserPlus className="size-4" />
              Add Customer
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, place, or vehicle no…"
            className="pl-9"
          />
        </div>
        <button
          onClick={() => setVipOnly(!vipOnly)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
            vipOnly
              ? "border-warning/40 bg-warning/15 text-warning-foreground"
              : "border-border text-muted-foreground hover:border-warning/30 hover:text-foreground"
          )}
        >
          <Star className={cn("size-3.5", vipOnly && "fill-current")} />
          VIP only
        </button>
        <Select value={sort} onValueChange={(v) => setSort(v as CustomerSort)}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Recent visit</SelectItem>
            <SelectItem value="name">Name (A–Z)</SelectItem>
            <SelectItem value="spend">Total spend</SelectItem>
            <SelectItem value="outstanding">Outstanding</SelectItem>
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
                    : "Couldn't load customers. Check your connection and try again."}
                </span>
                <Button size="sm" variant="outline" onClick={() => void refetch()}>
                  Retry
                </Button>
              </AlertDescription>
            </Alert>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={UserPlus}
            title={isFiltered ? "No customers match your search" : "No customers yet"}
            description={
              isFiltered
                ? "Try a different name, phone number, place, or vehicle number — or add a new customer."
                : "Add your first customer to get started — vehicles and washes build up from there."
            }
            action={
              <Button onClick={() => setAddOpen(true)} className="gap-1.5">
                <UserPlus className="size-4" />
                Add Customer
              </Button>
            }
          />
        ) : (
          <>
            <CustomerTable customers={filtered} onSelect={setOpenCustomerId} />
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

      <CustomerDrawer
        customer={openCustomer}
        details={details}
        detailsLoading={detailsLoading}
        onClose={() => setOpenCustomerId(null)}
        onSave={saveCustomer}
        saving={isSaving}
        onAddVehicle={addVehicle}
        addingVehicle={isAddingVehicle}
      />
      <AddCustomerDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onCreate={addCustomer}
        submitting={isAdding}
      />
    </div>
  );
}
