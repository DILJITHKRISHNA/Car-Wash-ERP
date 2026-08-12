import Link from "next/link";
import { ArrowUpRight, Car, Wallet } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { companyStats } from "@/features/billing/use-company-directory";
import type { Company } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CompanyCard({ company }: { company: Company }) {
  const stats = companyStats(company.id);

  return (
    <Link
      href={`/companies/${company.id}`}
      className="card-shadow group flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:card-shadow-lg"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span
            className="flex size-11 items-center justify-center rounded-xl text-base font-bold text-white"
            style={{ backgroundColor: company.color }}
          >
            {company.logoInitial}
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">{company.name}</p>
            <p className="text-xs text-muted-foreground">{company.contactPerson}</p>
          </div>
        </div>
        <ArrowUpRight className="size-4 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg bg-muted/60 p-2.5">
          <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Car className="size-3" /> This month
          </p>
          <p className="font-semibold tabular-nums text-foreground">{stats.monthlyJobCount} vehicles</p>
        </div>
        <div className="rounded-lg bg-muted/60 p-2.5">
          <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Wallet className="size-3" /> Receivables
          </p>
          <p
            className={cn(
              "font-semibold tabular-nums",
              stats.receivables > 0 ? "text-destructive" : "text-foreground"
            )}
          >
            {formatCurrency(stats.receivables)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>₹{company.ratePerVehicle}/vehicle · {company.paymentTerms}</span>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 font-medium",
            company.active ? "bg-success/12 text-success" : "bg-muted text-muted-foreground"
          )}
        >
          {company.active ? "Active" : "Inactive"}
        </span>
      </div>
    </Link>
  );
}
