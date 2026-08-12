"use client";

import { Search, Building2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { CompanyCard } from "@/components/companies/company-card";
import { useCompanyDirectory } from "@/features/billing/use-company-directory";

export default function CompaniesPage() {
  const { search, setSearch, filtered, total } = useCompanyDirectory();

  return (
    <div>
      <PageHeader
        title="Company Accounts"
        description={`${total} B2B accounts · monthly billing at an agreed rate per vehicle`}
      />

      <div className="relative mb-5 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search company or contact…"
          className="pl-9"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Building2} title="No companies match your search" />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <CompanyCard key={c.id} company={c} />
          ))}
        </div>
      )}
    </div>
  );
}
