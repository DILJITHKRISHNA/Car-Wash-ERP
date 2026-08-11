"use client";

import { Search, UserPlus, Star, Download } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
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
import { cn } from "@/lib/utils";

export default function CustomersPage() {
  const {
    search,
    setSearch,
    vipOnly,
    setVipOnly,
    sort,
    setSort,
    filtered,
    openCustomer,
    setOpenCustomerId,
    total,
    addOpen,
    setAddOpen,
    addCustomer,
    updateCustomer,
  } = useCustomerDirectory();

  return (
    <div>
      <PageHeader
        title="Customers"
        description={`${total} total · instant search by name, phone, or place`}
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
            placeholder="Search name, phone, or place…"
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
        {filtered.length === 0 ? (
          <EmptyState
            icon={UserPlus}
            title="No customers match your search"
            description="Try a different name, phone number, or place — or add a new customer to get started."
            action={
              <Button onClick={() => setAddOpen(true)} className="gap-1.5">
                <UserPlus className="size-4" />
                Add Customer
              </Button>
            }
          />
        ) : (
          <CustomerTable customers={filtered} onSelect={setOpenCustomerId} />
        )}
      </div>

      <CustomerDrawer
        customer={openCustomer}
        onClose={() => setOpenCustomerId(null)}
        onSave={updateCustomer}
      />
      <AddCustomerDialog open={addOpen} onOpenChange={setAddOpen} onCreate={addCustomer} />
    </div>
  );
}
