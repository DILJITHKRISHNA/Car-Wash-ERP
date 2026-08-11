"use client";

// Feature hook backing the Reports screen (app/(dashboard)/reports/page.tsx).
// Aggregates the mock data layer into report-shaped rows and provides real
// CSV export + print — the two actions that don't need a backend to work.

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  expenses,
  employees,
  companies,
  customers,
  inventoryItems,
  services,
  invoices,
  jobs,
} from "@/lib/mock-data";
import { companyStats } from "@/features/billing/use-company-directory";

export type ReportPeriod = "daily" | "weekly" | "monthly" | "yearly";
export type ReportType =
  | "revenue"
  | "expenses"
  | "employee"
  | "company"
  | "customer"
  | "inventory"
  | "services";

export const REPORT_TABS: { value: ReportType; label: string }[] = [
  { value: "revenue", label: "Revenue" },
  { value: "expenses", label: "Expenses" },
  { value: "employee", label: "Employee" },
  { value: "company", label: "Company" },
  { value: "customer", label: "Customer" },
  { value: "inventory", label: "Inventory" },
  { value: "services", label: "Services" },
];

function toCsv(headers: string[], rows: (string | number)[][]) {
  const escape = (v: string | number) => {
    const s = String(v);
    return /[,"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers, ...rows].map((r) => r.map(escape).join(",")).join("\n");
}

export function useReports() {
  const [period, setPeriod] = useState<ReportPeriod>("monthly");
  const [reportType, setReportType] = useState<ReportType>("revenue");

  const expensesByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of expenses) map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, []);

  const employeeRows = useMemo(
    () =>
      employees
        .filter((e) => e.active)
        .map((e) => ({ employee: e, monthlySalary: e.monthlySalary })),
    []
  );

  const companyRows = useMemo(
    () => companies.map((c) => ({ company: c, stats: companyStats(c.id) })),
    []
  );

  const topCustomers = useMemo(
    () => [...customers].sort((a, b) => b.totalSpend - a.totalSpend).slice(0, 8),
    []
  );

  const lowStockItems = useMemo(
    () => inventoryItems.filter((i) => i.quantityOnHand <= i.reorderLevel),
    []
  );

  const serviceRows = useMemo(() => {
    const counts = new Map<string, number>();
    for (const j of jobs) {
      for (const sid of j.serviceIds) counts.set(sid, (counts.get(sid) ?? 0) + 1);
    }
    return services
      .map((s) => ({ service: s, timesBooked: counts.get(s.id) ?? 0 }))
      .sort((a, b) => b.timesBooked - a.timesBooked);
  }, []);

  const revenueTotal = invoices.reduce((s, i) => s + i.amount, 0);
  const expensesTotal = expenses.reduce((s, e) => s + e.amount, 0);

  function exportCsv() {
    let headers: string[] = [];
    let rows: (string | number)[][] = [];
    const filename = `report-${reportType}-${period}.csv`;

    switch (reportType) {
      case "revenue":
        headers = ["Invoice", "Amount", "Status"];
        rows = invoices.map((i) => [i.number, i.amount, i.status]);
        break;
      case "expenses":
        headers = ["Category", "Total"];
        rows = expensesByCategory.map(([cat, amt]) => [cat, amt]);
        break;
      case "employee":
        headers = ["Name", "Role", "Monthly Salary"];
        rows = employeeRows.map((r) => [r.employee.name, r.employee.role, r.monthlySalary]);
        break;
      case "company":
        headers = ["Company", "Vehicles this month", "Receivables"];
        rows = companyRows.map((r) => [r.company.name, r.stats.monthlyJobCount, r.stats.receivables]);
        break;
      case "customer":
        headers = ["Name", "Visits", "Total spend", "Outstanding"];
        rows = topCustomers.map((c) => [c.name, c.totalVisits, c.totalSpend, c.outstandingBalance]);
        break;
      case "inventory":
        headers = ["Item", "Qty on hand", "Reorder level"];
        rows = inventoryItems.map((i) => [i.name, i.quantityOnHand, i.reorderLevel]);
        break;
      case "services":
        headers = ["Service", "Times booked", "Price"];
        rows = serviceRows.map((r) => [r.service.name, r.timesBooked, r.service.price]);
        break;
    }

    const csv = toCsv(headers, rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Excel export ready", { description: filename });
  }

  function printReport() {
    window.print();
  }

  return {
    period,
    setPeriod,
    reportType,
    setReportType,
    expensesByCategory,
    employeeRows,
    companyRows,
    topCustomers,
    lowStockItems,
    serviceRows,
    revenueTotal,
    expensesTotal,
    exportCsv,
    printReport,
  };
}
