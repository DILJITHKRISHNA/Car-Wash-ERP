"use client";

import { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Phone,
  Calendar,
  IndianRupee,
  FileText,
  Car,
  Wallet,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { StatTile } from "@/components/ui/stat-tile";
import { StatusPill } from "@/components/ui/status-pill";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { SectionCard } from "@/components/ui/section-card";
import { invoiceStatusStyles } from "@/lib/status-styles";
import { formatCurrency, formatDate } from "@/lib/format";
import { useCompanyDetail } from "@/features/billing/use-company-detail";

export default function CompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { company, jobLog, invoiceHistory, stats, projectedAmount, generated, generateMonthlyInvoice } =
    useCompanyDetail(id);

  if (!company || !stats) notFound();

  return (
    <div>
      <Link
        href="/companies"
        className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> Company Accounts
      </Link>

      <PageHeader
        title={company.name}
        description={`${company.contactPerson} · ${company.paymentTerms} · ${company.creditDays}-day credit`}
        actions={
          <Button className="gap-1.5" onClick={generateMonthlyInvoice} disabled={generated}>
            {generated ? <CheckCircle2 className="size-4" /> : <Sparkles className="size-4" />}
            {generated ? "Invoice generated" : "Generate Monthly Invoice"}
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Vehicles this month" value={stats.monthlyJobCount} icon={Car} tone="primary" />
        <StatTile label="Rate / vehicle" value={formatCurrency(company.ratePerVehicle)} icon={IndianRupee} tone="info" />
        <StatTile label="Receivables" value={formatCurrency(stats.receivables)} icon={Wallet} tone="warning" />
        <StatTile label="Projected invoice" value={formatCurrency(projectedAmount)} icon={FileText} tone="success" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Tabs defaultValue="log">
            <TabsList>
              <TabsTrigger value="log">Job log</TabsTrigger>
              <TabsTrigger value="payments">Payment timeline</TabsTrigger>
            </TabsList>
            <TabsContent value="log" className="mt-4">
              <SectionCard noPadding>
                {jobLog.length === 0 ? (
                  <p className="p-6 text-center text-sm text-muted-foreground">
                    No jobs logged for {company.name} yet.
                  </p>
                ) : (
                  <div className="flex flex-col divide-y divide-border">
                    {jobLog.map(({ job, customer, vehicle, services }) => (
                      <div key={job.id} className="flex items-center justify-between gap-3 px-4 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">
                            {vehicle?.regNumber} · {customer?.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {services.join(", ")}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-medium tabular-nums text-foreground">
                            {formatCurrency(company.ratePerVehicle)}
                          </p>
                          <p className="text-xs text-muted-foreground">{formatDate(job.createdAt)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            </TabsContent>
            <TabsContent value="payments" className="mt-4">
              <SectionCard noPadding>
                {invoiceHistory.length === 0 ? (
                  <p className="p-6 text-center text-sm text-muted-foreground">
                    No invoices generated yet.
                  </p>
                ) : (
                  <div className="flex flex-col divide-y divide-border">
                    {invoiceHistory.map(({ invoice, paid }) => (
                      <div key={invoice.id} className="flex items-center justify-between gap-3 px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-foreground">{invoice.number}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(invoice.createdAt)} · due {formatDate(invoice.dueDate)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="text-sm font-medium tabular-nums text-foreground">
                              {formatCurrency(invoice.amount)}
                            </p>
                            {paid > 0 && paid < invoice.amount && (
                              <p className="text-xs text-muted-foreground">
                                {formatCurrency(paid)} received
                              </p>
                            )}
                          </div>
                          <StatusPill {...invoiceStatusStyles[invoice.status]} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            </TabsContent>
          </Tabs>
        </div>

        <div className="flex flex-col gap-4">
          <SectionCard title="Agreement">
            <dl className="flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Phone className="size-3.5" /> Contact
                </dt>
                <dd className="font-medium text-foreground">{company.phone}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <IndianRupee className="size-3.5" /> Rate
                </dt>
                <dd className="font-medium text-foreground">{formatCurrency(company.ratePerVehicle)}/vehicle</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar className="size-3.5" /> Terms
                </dt>
                <dd className="font-medium text-foreground">{company.paymentTerms}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <StatusPill
                    label={company.active ? "Active" : "Inactive"}
                    className={company.active ? "bg-success/14 text-success" : "bg-muted text-muted-foreground"}
                  />
                </dd>
              </div>
            </dl>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
