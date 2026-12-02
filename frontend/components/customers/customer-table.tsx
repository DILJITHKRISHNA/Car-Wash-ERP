"use client";

import { Star } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AvatarChip } from "@/components/ui/avatar-chip";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Customer } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CustomerTable({
  customers,
  onSelect,
}: {
  customers: Customer[];
  onSelect: (id: string) => void;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Customer</TableHead>
          <TableHead className="hidden sm:table-cell">Phone</TableHead>
          <TableHead className="hidden md:table-cell">Visits</TableHead>
          <TableHead className="hidden lg:table-cell">Last visit</TableHead>
          <TableHead className="text-right">Outstanding</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customers.map((c) => (
          <TableRow
            key={c.id}
            onClick={() => onSelect(c.id)}
            className="cursor-pointer"
          >
            <TableCell>
              <div className="flex items-center gap-2.5">
                <AvatarChip name={c.name} color={c.avatarColor} size="sm" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-medium text-foreground">{c.name}</span>
                    {c.isVip && (
                      <Star className="size-3 shrink-0 fill-warning text-warning" />
                    )}
                  </div>
                  <span className="block truncate text-xs text-muted-foreground sm:hidden">
                    {c.phone}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">{c.place ?? "—"}</span>
                </div>
              </div>
            </TableCell>
            <TableCell className="hidden text-muted-foreground sm:table-cell">{c.phone}</TableCell>
            <TableCell className="hidden tabular-nums text-muted-foreground md:table-cell">
              {c.totalVisits}
            </TableCell>
            <TableCell className="hidden text-muted-foreground lg:table-cell">
              {c.lastVisit ? formatDate(c.lastVisit) : "—"}
            </TableCell>
            <TableCell
              className={cn(
                "text-right font-medium tabular-nums",
                c.outstandingBalance > 0 ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {c.outstandingBalance > 0 ? formatCurrency(c.outstandingBalance) : "—"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
