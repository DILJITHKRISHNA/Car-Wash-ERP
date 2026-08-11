"use client";

import { Search, UserRound } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { EmployeeTable } from "@/components/employees/employee-table";
import { useEmployeeDirectory } from "@/features/payroll/use-employee-directory";
import { cn } from "@/lib/utils";

export default function EmployeesPage() {
  const { search, setSearch, activeOnly, setActiveOnly, filtered, attendanceFor, total } =
    useEmployeeDirectory();

  return (
    <div>
      <PageHeader
        title="Employees"
        description={`${total} team members · attendance, advances, bonuses, and payroll`}
      />

      <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or role…"
            className="pl-9"
          />
        </div>
        <button
          onClick={() => setActiveOnly(!activeOnly)}
          className={cn(
            "inline-flex w-fit items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
            activeOnly
              ? "border-primary/40 bg-primary/[0.06] text-primary"
              : "border-border text-muted-foreground hover:text-foreground"
          )}
        >
          Active only
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-card card-shadow">
        {filtered.length === 0 ? (
          <EmptyState icon={UserRound} title="No employees match your search" />
        ) : (
          <EmployeeTable employees={filtered} attendanceFor={attendanceFor} />
        )}
      </div>
    </div>
  );
}
