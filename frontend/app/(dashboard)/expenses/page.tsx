"use client";

import { Search, HandCoins } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { StatTile } from "@/components/ui/stat-tile";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QuickAddForm } from "@/components/expenses/quick-add-form";
import { ExpenseTable } from "@/components/expenses/expense-table";
import { useExpenses, type ExpenseCategoryFilter } from "@/features/expenses/use-expenses";
import { expenseCategoryStyles } from "@/lib/status-styles";
import { formatCurrency } from "@/lib/format";
import type { ExpenseCategory } from "@/lib/types";

const CATEGORIES = Object.keys(expenseCategoryStyles) as ExpenseCategory[];

export default function ExpensesPage() {
  const {
    expenses,
    search,
    setSearch,
    categoryFilter,
    setCategoryFilter,
    total,
    unpaidCount,
    addExpense,
    count,
  } = useExpenses();

  return (
    <div>
      <PageHeader
        title="Expenses"
        description={`${count} expenses logged · quick-add below, filter and export the rest`}
      />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatTile label="Filtered total" value={formatCurrency(total)} icon={HandCoins} tone="destructive" />
        <StatTile label="Entries" value={expenses.length} icon={HandCoins} tone="primary" />
        <StatTile label="Unpaid" value={unpaidCount} icon={HandCoins} tone="warning" className="col-span-2 sm:col-span-1" />
      </div>

      <div className="mb-5">
        <QuickAddForm onAdd={addExpense} />
      </div>

      <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search note or category…"
            className="pl-9"
          />
        </div>
        <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v as ExpenseCategoryFilter)}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All categories</SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {expenseCategoryStyles[c].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-2xl border border-border bg-card card-shadow">
        {expenses.length === 0 ? (
          <EmptyState icon={HandCoins} title="No expenses match your filters" />
        ) : (
          <ExpenseTable expenses={expenses} />
        )}
      </div>
    </div>
  );
}
