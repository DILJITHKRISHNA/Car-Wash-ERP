"use client";

import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AvatarChip } from "@/components/ui/avatar-chip";
import { StatusPill } from "@/components/ui/status-pill";
import { attendanceStyles } from "@/lib/status-styles";
import { formatCurrency, formatDate } from "@/lib/format";
import type { AttendanceStatus, Employee } from "@/lib/types";

function nextPayrollLabel(): string {
  const now = new Date("2026-08-11T15:30:00.000Z");
  let target = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 10));
  if (now.getUTCDate() >= 10) target = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 10));
  return formatDate(target.toISOString());
}

export function EmployeeTable({
  employees,
  attendanceFor,
}: {
  employees: Employee[];
  attendanceFor: (id: string) => AttendanceStatus;
}) {
  const payrollLabel = nextPayrollLabel();
  const router = useRouter();

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Employee</TableHead>
          <TableHead className="hidden sm:table-cell">Role</TableHead>
          <TableHead>Today</TableHead>
          <TableHead className="hidden md:table-cell">Next salary</TableHead>
          <TableHead className="text-right">Monthly salary</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {employees.map((e) => (
          <TableRow key={e.id} onClick={() => router.push(`/employees/${e.id}`)} className="cursor-pointer">
            <TableCell>
              <div className="flex items-center gap-2.5">
                <AvatarChip name={e.name} color={e.avatarColor} size="sm" />
                <div className="min-w-0">
                  <span className="block truncate text-sm font-medium text-foreground">{e.name}</span>
                  <span className="block truncate text-xs text-muted-foreground sm:hidden">{e.role}</span>
                </div>
              </div>
            </TableCell>
            <TableCell className="hidden text-muted-foreground sm:table-cell">{e.role}</TableCell>
            <TableCell>
              <StatusPill {...attendanceStyles[attendanceFor(e.id)]} />
            </TableCell>
            <TableCell className="hidden text-muted-foreground md:table-cell">{payrollLabel}</TableCell>
            <TableCell className="text-right font-medium tabular-nums text-foreground">
              {formatCurrency(e.monthlySalary)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
