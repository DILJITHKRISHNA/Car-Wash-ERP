"use client";

import { AlertTriangle, Package } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { InventoryItem } from "@/lib/types";

export function InventoryTable({
  items,
  onManage,
}: {
  items: InventoryItem[];
  onManage: (id: string) => void;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Item</TableHead>
          <TableHead className="w-48">Stock level</TableHead>
          <TableHead className="hidden sm:table-cell text-right">Cost / unit</TableHead>
          <TableHead className="hidden md:table-cell text-right">Stock value</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => {
          const low = item.quantityOnHand <= item.reorderLevel;
          const pct = Math.min(100, Math.round((item.quantityOnHand / (item.reorderLevel * 2)) * 100));
          return (
            <TableRow key={item.id}>
              <TableCell>
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg",
                      low ? "bg-destructive/10 text-destructive" : "bg-brand-100 text-primary"
                    )}
                  >
                    {low ? <AlertTriangle className="size-4" /> : <Package className="size-4" />}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.quantityOnHand} {item.unit} on hand
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Progress
                    value={pct}
                    className={cn(
                      "flex-1 [&_[data-slot=progress-track]]:h-1.5",
                      low && "[&_[data-slot=progress-indicator]]:bg-destructive"
                    )}
                  />
                  <span className={cn("shrink-0 text-xs font-medium", low ? "text-destructive" : "text-muted-foreground")}>
                    {low ? "Low" : "OK"}
                  </span>
                </div>
              </TableCell>
              <TableCell className="hidden text-right text-muted-foreground sm:table-cell">
                {formatCurrency(item.costPerUnit)}
              </TableCell>
              <TableCell className="hidden text-right text-muted-foreground md:table-cell">
                {formatCurrency(item.quantityOnHand * item.costPerUnit)}
              </TableCell>
              <TableCell className="text-right">
                <Button variant="outline" size="sm" onClick={() => onManage(item.id)}>
                  Manage
                </Button>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
