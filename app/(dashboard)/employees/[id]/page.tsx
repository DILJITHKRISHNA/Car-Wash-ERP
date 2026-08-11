"use client";

import { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  CalendarX,
  IndianRupee,
  Wallet,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { StatTile } from "@/components/ui/stat-tile";
import { StatusPill } from "@/components/ui/status-pill";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { SectionCard } from "@/components/ui/section-card";
import { AvatarChip } from "@/components/ui/avatar-chip";
import { AttendanceCalendar } from "@/components/employees/attendance-calendar";
import { formatCurrency, formatDate } from "@/lib/format";
import { useEmployeeDetail } from "@/features/payroll/use-employee-detail";

export default function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const {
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
  } = useEmployeeDetail(id);

  if (!employee) notFound();

  return (
    <div>
      <Link
        href="/employees"
        className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> Employees
      </Link>

      <PageHeader
        title={employee.name}
        description={`${employee.role} · joined ${formatDate(employee.joinedAt)}`}
        actions={
          <Button className="gap-1.5" onClick={generateSalarySlip} disabled={slipGenerated}>
            {slipGenerated ? <CheckCircle2 className="size-4" /> : <FileText className="size-4" />}
            {slipGenerated ? "Slip generated" : "Generate Salary Slip"}
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Present (30d)" value={presentDays} icon={CalendarCheck} tone="success" />
        <StatTile label="Absent (30d)" value={absentDays} icon={CalendarX} tone="destructive" />
        <StatTile label="Base salary" value={formatCurrency(employee.monthlySalary)} icon={IndianRupee} tone="primary" />
        <StatTile label="Net pay" value={formatCurrency(netPay)} icon={Wallet} tone="success" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Tabs defaultValue="attendance">
            <TabsList>
              <TabsTrigger value="attendance">Attendance</TabsTrigger>
              <TabsTrigger value="pay">Advances & Bonuses</TabsTrigger>
              <TabsTrigger value="leaves">Leaves</TabsTrigger>
            </TabsList>
            <TabsContent value="attendance" className="mt-4">
              <SectionCard title="Last 30 days">
                <AttendanceCalendar days={attendance} />
              </SectionCard>
            </TabsContent>
            <TabsContent value="pay" className="mt-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SectionCard title="Advances" noPadding>
                  {employeeAdvances.length === 0 ? (
                    <p className="p-4 text-sm text-muted-foreground">No advances taken.</p>
                  ) : (
                    <div className="flex flex-col divide-y divide-border">
                      {employeeAdvances.map((a) => (
                        <div key={a.id} className="flex items-center justify-between px-4 py-3">
                          <div>
                            <p className="text-sm text-foreground">{a.note}</p>
                            <p className="text-xs text-muted-foreground">{formatDate(a.takenAt)}</p>
                          </div>
                          <span className="text-sm font-medium tabular-nums text-destructive">
                            -{formatCurrency(a.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </SectionCard>
                <SectionCard title="Bonuses" noPadding>
                  {employeeBonuses.length === 0 ? (
                    <p className="p-4 text-sm text-muted-foreground">No bonuses given.</p>
                  ) : (
                    <div className="flex flex-col divide-y divide-border">
                      {employeeBonuses.map((b) => (
                        <div key={b.id} className="flex items-center justify-between px-4 py-3">
                          <div>
                            <p className="text-sm text-foreground">{b.reason}</p>
                            <p className="text-xs text-muted-foreground">{formatDate(b.givenAt)}</p>
                          </div>
                          <span className="text-sm font-medium tabular-nums text-success">
                            +{formatCurrency(b.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </SectionCard>
              </div>
            </TabsContent>
            <TabsContent value="leaves" className="mt-4">
              <SectionCard noPadding>
                {employeeLeaves.length === 0 ? (
                  <p className="p-6 text-center text-sm text-muted-foreground">No leave requests.</p>
                ) : (
                  <div className="flex flex-col divide-y divide-border">
                    {employeeLeaves.map((l) => (
                      <div key={l.id} className="flex items-center justify-between px-4 py-3">
                        <div>
                          <p className="text-sm text-foreground">{l.reason}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(l.startDate)} – {formatDate(l.endDate)}
                          </p>
                        </div>
                        <StatusPill
                          label={l.status}
                          className={
                            l.status === "APPROVED"
                              ? "bg-success/14 text-success"
                              : l.status === "REJECTED"
                                ? "bg-destructive/10 text-destructive"
                                : "bg-warning/15 text-warning-foreground"
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            </TabsContent>
          </Tabs>
        </div>

        <div className="flex flex-col gap-4">
          <SectionCard title="Profile">
            <div className="flex items-center gap-3">
              <AvatarChip name={employee.name} color={employee.avatarColor} size="lg" />
              <div>
                <p className="text-sm font-semibold text-foreground">{employee.name}</p>
                <p className="text-xs text-muted-foreground">{employee.phone}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total advances</span>
                <span className="font-medium text-foreground">{formatCurrency(totalAdvance)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total bonuses</span>
                <span className="font-medium text-foreground">{formatCurrency(totalBonus)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2.5">
                <span className="font-medium text-foreground">Net pay</span>
                <span className="font-bold text-foreground">{formatCurrency(netPay)}</span>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
