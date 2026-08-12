"use client";

import { Search, Boxes, AlertTriangle, Wallet } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { StatTile } from "@/components/ui/stat-tile";
import { InventoryTable } from "@/components/inventory/inventory-table";
import { StockTransactionDialog } from "@/components/inventory/stock-transaction-dialog";
import { useInventory } from "@/features/inventory/use-inventory";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function InventoryPage() {
  const {
    items,
    search,
    setSearch,
    lowStockOnly,
    setLowStockOnly,
    txItem,
    setTxItemId,
    applyTransaction,
    lowStockCount,
    totalValue,
    total,
  } = useInventory();

  return (
    <div>
      <PageHeader
        title="Inventory"
        description={`${total} stock items · restock or log usage as you go`}
      />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatTile label="Stock items" value={total} icon={Boxes} tone="primary" />
        <StatTile label="Low stock" value={lowStockCount} icon={AlertTriangle} tone="destructive" />
        <StatTile label="Stock value" value={formatCurrency(totalValue)} icon={Wallet} tone="success" className="col-span-2 sm:col-span-1" />
      </div>

      <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items…"
            className="pl-9"
          />
        </div>
        <button
          onClick={() => setLowStockOnly(!lowStockOnly)}
          className={cn(
            "inline-flex w-fit items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
            lowStockOnly
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-border text-muted-foreground hover:text-foreground"
          )}
        >
          <AlertTriangle className="size-3.5" />
          Low stock only
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-card card-shadow">
        {items.length === 0 ? (
          <EmptyState icon={Boxes} title="No items match your search" />
        ) : (
          <InventoryTable items={items} onManage={setTxItemId} />
        )}
      </div>

      <StockTransactionDialog item={txItem} onClose={() => setTxItemId(null)} onSubmit={applyTransaction} />
    </div>
  );
}
