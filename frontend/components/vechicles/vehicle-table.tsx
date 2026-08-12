"use client";

import { Car } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { customerById } from "@/lib/mock-data";
import type { Vehicle } from "@/lib/types";

export function VehicleTable({
  vehicles,
  onSelect,
}: {
  vehicles: Vehicle[];
  onSelect: (id: string) => void;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Reg. number</TableHead>
          <TableHead>Vehicle</TableHead>
          <TableHead className="hidden sm:table-cell">Owner</TableHead>
          <TableHead className="hidden md:table-cell">Type</TableHead>
          <TableHead className="hidden lg:table-cell text-right">Color</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {vehicles.map((v) => {
          const owner = customerById.get(v.customerId);
          return (
            <TableRow key={v.id} onClick={() => onSelect(v.id)} className="cursor-pointer">
              <TableCell>
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-primary">
                    <Car className="size-4" />
                  </span>
                  <span className="font-semibold text-foreground">{v.regNumber}</span>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">{v.brand} {v.model}</TableCell>
              <TableCell className="hidden text-muted-foreground sm:table-cell">{owner?.name}</TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">{v.vehicleType}</TableCell>
              <TableCell className="hidden text-right text-muted-foreground lg:table-cell">{v.color}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
