"use client";

// Feature hook backing the Expenses screen (app/(dashboard)/expenses/page.tsx).

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { expenses as seedExpenses, currentUser } from "@/lib/mock-data";
import { MOCK_NOW } from "@/lib/clock";
import type { Expense, ExpenseCategory } from "@/lib/types";

export type ExpenseCategoryFilter = ExpenseCategory | "ALL";

export interface NewExpenseInput {
  category: ExpenseCategory;
  amount: number;
  note: string;
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>(seedExpenses);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategoryFilter>("ALL");

  const sorted = useMemo(
    () => [...expenses].sort((a, b) => new Date(b.spentAt).getTime() - new Date(a.spentAt).getTime()),
    [expenses]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sorted.filter((e) => {
      if (categoryFilter !== "ALL" && e.category !== categoryFilter) return false;
      if (!q) return true;
      return e.note.toLowerCase().includes(q) || e.category.toLowerCase().includes(q);
    });
  }, [sorted, search, categoryFilter]);

  const total = filtered.reduce((s, e) => s + e.amount, 0);
  const unpaidCount = expenses.filter((e) => !e.isPaid).length;

  function addExpense(input: NewExpenseInput) {
    const expense: Expense = {
      id: `ex-new-${Date.now()}`,
      branchId: "br-1",
      category: input.category,
      amount: input.amount,
      note: input.note || "—",
      spentAt: new Date(MOCK_NOW).toISOString(),
      recordedBy: currentUser.name,
      isPaid: true,
    };
    setExpenses((prev) => [expense, ...prev]);
    toast.success("Expense logged", {
      description: `${input.category.replace("_", " ")} · ₹${input.amount.toLocaleString("en-IN")}`,
    });
  }

  return {
    expenses: filtered,
    search,
    setSearch,
    categoryFilter,
    setCategoryFilter,
    total,
    unpaidCount,
    addExpense,
    count: expenses.length,
  };
}
