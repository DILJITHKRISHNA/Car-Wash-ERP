"use client";

import { useState } from "react";
import { PackagePlus, PackageMinus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { InventoryItem } from "@/lib/types";
import { cn } from "@/lib/utils";

export function StockTransactionDialog({
  item,
  onClose,
  onSubmit,
}: {
  item: InventoryItem | null;
  onClose: () => void;
  onSubmit: (itemId: string, type: "RESTOCK" | "USAGE", quantity: number) => void;
}) {
  const [type, setType] = useState<"RESTOCK" | "USAGE">("RESTOCK");
  const [quantity, setQuantity] = useState("1");

  if (!item) return null;

  const qty = Number(quantity) || 0;

  return (
    <Dialog open={!!item} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{item.name}</DialogTitle>
          <DialogDescription>
            {item.quantityOnHand} {item.unit} on hand · reorder at {item.reorderLevel}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3.5">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setType("RESTOCK")}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-all",
                type === "RESTOCK"
                  ? "border-success/40 bg-success/10 text-success"
                  : "border-border text-muted-foreground hover:border-success/30"
              )}
            >
              <PackagePlus className="size-4" /> Restock
            </button>
            <button
              onClick={() => setType("USAGE")}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-all",
                type === "USAGE"
                  ? "border-destructive/40 bg-destructive/10 text-destructive"
                  : "border-border text-muted-foreground hover:border-destructive/30"
              )}
            >
              <PackageMinus className="size-4" /> Usage
            </button>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tx-qty">Quantity ({item.unit})</Label>
            <Input
              id="tx-qty"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button disabled={qty <= 0} onClick={() => onSubmit(item.id, type, qty)}>
            {type === "RESTOCK" ? "Add stock" : "Log usage"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
