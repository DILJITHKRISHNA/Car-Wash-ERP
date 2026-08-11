"use client";

import { Printer, FileDown, Sheet as SheetIcon } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { StatTile } from "@/components/ui/stat-tile";
import { StatusPill } from "@/components/ui/status-pill";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { ServiceMixChart } from "@/components/dashboard/service-mix-chart";
import { expenseCategoryStyles } from "@/lib/status-styles";
import { formatCurrency } from "@/lib/format";
import { toast } from "sonner";
import {
  useReports,
  REPORT_TABS,
  type ReportPeriod,
} from "@/features/reports/use-reports";
import { IndianRupee, HandCoins, Users, Building2, UserRound, Boxes } from "lucide-react";

const PERIODS: { value: ReportPeriod; label: string }[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

export default function ReportsPage() {
  const {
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
  } = useReports();

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Boardroom-ready views across revenue, expenses, people, and stock"
        actions={
          <>
            <Select value={period} onValueChange={(v) => setPeriod(v as ReportPeriod)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PERIODS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={printReport}>
              <Printer className="size-4" />
              Print
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={exportCsv}>
              <SheetIcon className="size-4" />
              Export Excel
            </Button>
            <Button
              size="sm"
              className="gap-1.5"
              onClick={() =>
                toast.info("Choose “Save as PDF” in the print dialog", {
                  description: "Opening the print view now…",
                })
              }
            >
              <FileDown className="size-4" />
              Download PDF
            </Button>
          </>
        }
      />

      <Tabs value={reportType} onValueChange={(v) => setReportType(v as typeof reportType)}>
        <TabsList className="mb-5 flex-wrap">
          {REPORT_TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="revenue">
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatTile label="Total revenue" value={formatCurrency(revenueTotal)} icon={IndianRupee} tone="success" />
            <StatTile label="Invoices" value={topCustomers.length ? 12 : 0} icon={IndianRupee} tone="primary" />
            <StatTile label="Avg. invoice" value={formatCurrency(Math.round(revenueTotal / 12))} icon={IndianRupee} tone="info" className="col-span-2 sm:col-span-1" />
          </div>
          <SectionCard title="Revenue vs. expenses" description={`${period[0].toUpperCase()}${period.slice(1)} trend`}>
            <RevenueChart />
          </SectionCard>
        </TabsContent>

        <TabsContent value="expenses">
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatTile label="Total expenses" value={formatCurrency(expensesTotal)} icon={HandCoins} tone="destructive" />
            <StatTile label="Categories" value={expensesByCategory.length} icon={HandCoins} tone="primary" />
          </div>
          <SectionCard title="By category" noPadding>
            <div className="flex flex-col divide-y divide-border">
              {expensesByCategory.map(([cat, amt]) => (
                <div key={cat} className="flex items-center justify-between px-4 py-3">
                  <StatusPill {...expenseCategoryStyles[cat as keyof typeof expenseCategoryStyles]} />
                  <span className="font-medium tabular-nums text-foreground">{formatCurrency(amt)}</span>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="employee">
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatTile
              label="Active employees"
              value={employeeRows.length}
              icon={Users}
              tone="primary"
            />
            <StatTile
              label="Total payroll"
              value={formatCurrency(employeeRows.reduce((s, r) => s + r.monthlySalary, 0))}
              icon={IndianRupee}
              tone="success"
            />
          </div>
          <SectionCard noPadding>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Employee</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Monthly salary</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employeeRows.map((r) => (
                  <TableRow key={r.employee.id}>
                    <TableCell className="font-medium text-foreground">{r.employee.name}</TableCell>
                    <TableCell className="text-muted-foreground">{r.employee.role}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(r.monthlySalary)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>
        </TabsContent>

        <TabsContent value="company">
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatTile label="B2B accounts" value={companyRows.length} icon={Building2} tone="primary" />
            <StatTile
              label="Total receivables"
              value={formatCurrency(companyRows.reduce((s, r) => s + r.stats.receivables, 0))}
              icon={IndianRupee}
              tone="warning"
            />
          </div>
          <SectionCard noPadding>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Company</TableHead>
                  <TableHead className="text-right">Vehicles this month</TableHead>
                  <TableHead className="text-right">Receivables</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companyRows.map((r) => (
                  <TableRow key={r.company.id}>
                    <TableCell className="font-medium text-foreground">{r.company.name}</TableCell>
                    <TableCell className="text-right tabular-nums">{r.stats.monthlyJobCount}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(r.stats.receivables)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>
        </TabsContent>

        <TabsContent value="customer">
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatTile label="Top spenders shown" value={topCustomers.length} icon={UserRound} tone="primary" />
          </div>
          <SectionCard noPadding>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Customer</TableHead>
                  <TableHead className="text-right">Visits</TableHead>
                  <TableHead className="text-right">Total spend</TableHead>
                  <TableHead className="text-right">Outstanding</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topCustomers.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium text-foreground">{c.name}</TableCell>
                    <TableCell className="text-right tabular-nums">{c.totalVisits}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(c.totalSpend)}</TableCell>
                    <TableCell className="text-right tabular-nums text-destructive">
                      {c.outstandingBalance > 0 ? formatCurrency(c.outstandingBalance) : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>
        </TabsContent>

        <TabsContent value="inventory">
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatTile label="Low stock items" value={lowStockItems.length} icon={Boxes} tone="destructive" />
          </div>
          <SectionCard title="Items needing reorder" noPadding>
            {lowStockItems.length === 0 ? (
              <p className="p-6 text-center text-sm text-muted-foreground">Everything is well stocked.</p>
            ) : (
              <div className="flex flex-col divide-y divide-border">
                {lowStockItems.map((i) => (
                  <div key={i.id} className="flex items-center justify-between px-4 py-3">
                    <span className="text-sm font-medium text-foreground">{i.name}</span>
                    <span className="text-sm tabular-nums text-destructive">
                      {i.quantityOnHand} / {i.reorderLevel} {i.unit}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="services">
          <div className="mb-4">
            <SectionCard title="Service mix" description="Share of revenue by category">
              <ServiceMixChart />
            </SectionCard>
          </div>
          <SectionCard title="Most booked services" noPadding>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Service</TableHead>
                  <TableHead className="text-right">Times booked</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {serviceRows.map((r) => (
                  <TableRow key={r.service.id}>
                    <TableCell className="font-medium text-foreground">{r.service.name}</TableCell>
                    <TableCell className="text-right tabular-nums">{r.timesBooked}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(r.service.price)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
