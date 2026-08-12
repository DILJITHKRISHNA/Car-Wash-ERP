"use client";

// Feature hook backing the Employee detail screen
// (app/(dashboard)/employees/[id]/page.tsx).

import { useState } from "react";
import { toast } from "sonner";
import {
  employeeById,
  attendanceMonthFor,
  advances,
  bonuses,
  leaveRequests,
} from "@/lib/mock-data";

export function useEmployeeDetail(employeeId: string) {
  const employee = employeeById.get(employeeId) ?? null;
  const [slipGenerated, setSlipGenerated] = useState(false);

  const attendance = attendanceMonthFor(employeeId);
  const employeeAdvances = advances.filter((a) => a.employeeId === employeeId);
  const employeeBonuses = bonuses.filter((b) => b.employeeId === employeeId);
  const employeeLeaves = leaveRequests.filter((l) => l.employeeId === employeeId);

  const totalAdvance = employeeAdvances.reduce((s, a) => s + a.amount, 0);
  const totalBonus = employeeBonuses.reduce((s, b) => s + b.amount, 0);
  const netPay = employee ? employee.monthlySalary - totalAdvance + totalBonus : 0;

  const presentDays = attendance.filter((a) => a.status === "PRESENT").length;
  const absentDays = attendance.filter((a) => a.status === "ABSENT").length;

  function generateSalarySlip() {
    if (!employee) return;
    setSlipGenerated(true);
    toast.success("Salary slip generated", {
      description: `${employee.name} · Net pay ${netPay.toLocaleString("en-IN")}`,
    });
  }

  return {
    employee,
    attendance,
    employeeAdvances,
    employeeBonuses,
    employeeLeaves,
    totalAdvance,
    totalBonus,
    netPay,
    presentDays,
    absentDays,
    slipGenerated,
    generateSalarySlip,
  };
}
