"use client";

// Feature hook backing the Inventory screen (app/(dashboard)/inventory/page.tsx).
// Keeps a local, mutable stock list so restock/usage transactions actually
// move quantityOnHand live — standing in for `POST /inventory/items/:id/transactions`.

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { inventoryItems as seedItems } from "@/lib/mock-data";
import type { InventoryItem } from "@/lib/types";

export function useInventory() {
  const [items, setItems] = useState<InventoryItem[]>(seedItems);
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [txItemId, setTxItemId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((i) => {
      if (lowStockOnly && i.quantityOnHand > i.reorderLevel) return false;
      if (!q) return true;
      return i.name.toLowerCase().includes(q);
    });
  }, [items, search, lowStockOnly]);

  const txItem = items.find((i) => i.id === txItemId) ?? null;
  const lowStockCount = items.filter((i) => i.quantityOnHand <= i.reorderLevel).length;
  const totalValue = items.reduce((s, i) => s + i.quantityOnHand * i.costPerUnit, 0);

  function applyTransaction(itemId: string, type: "RESTOCK" | "USAGE", quantity: number) {
    const item = items.find((i) => i.id === itemId);
    if (!item) return;
    const delta = type === "RESTOCK" ? quantity : -quantity;
    const nextQty = Math.max(0, item.quantityOnHand + delta);
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, quantityOnHand: nextQty } : i))
    );
    toast.success(
      type === "RESTOCK" ? `Restocked ${quantity} ${item.unit} of ${item.name}` : `Logged usage of ${quantity} ${item.unit}`,
      { description: `${item.name} now at ${nextQty} ${item.unit}` }
    );
    setTxItemId(null);
  }

  return {
    items: filtered,
    search,
    setSearch,
    lowStockOnly,
    setLowStockOnly,
    txItem,
    setTxItemId,
    applyTransaction,
    lowStockCount,
    totalValue,
    total: items.length,
  };
}
