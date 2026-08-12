"use client";

// Feature hook backing the Employees screen (app/(dashboard)/employees/page.tsx).

import { useMemo, useState } from "react";
import { employees, attendanceToday } from "@/lib/mock-data";

export function useEmployeeDirectory() {
  const [search, setSearch] = useState("");
  const [activeOnly, setActiveOnly] = useState(true);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((e) => {
      if (activeOnly && !e.active) return false;
      if (!q) return true;
      return e.name.toLowerCase().includes(q) || e.role.toLowerCase().includes(q);
    });
  }, [search, activeOnly]);

  function attendanceFor(employeeId: string) {
    return attendanceToday.find((a) => a.employeeId === employeeId)?.status ?? "ABSENT";
  }

  return { search, setSearch, activeOnly, setActiveOnly, filtered, attendanceFor, total: employees.length };
}
