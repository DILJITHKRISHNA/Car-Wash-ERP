"use client";

import { useState } from "react";
import { Plus, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { expenseCategoryStyles } from "@/lib/status-styles";
import type { ExpenseCategory } from "@/lib/types";
import type { NewExpenseInput } from "@/features/expenses/use-expenses";

const CATEGORIES = Object.keys(expenseCategoryStyles) as ExpenseCategory[];

export function QuickAddForm({ onAdd }: { onAdd: (input: NewExpenseInput) => void }) {
  const [category, setCategory] = useState<ExpenseCategory>("MISC");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numeric = Number(amount);
    if (!numeric || numeric <= 0) return;
    onAdd({ category, amount: numeric, note });
    setAmount("");
    setNote("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 card-shadow sm:flex-row sm:items-end"
    >
      <div className="flex flex-1 flex-col gap-1.5">
        <label className="text-xs font-medium text-muted-foreground">Category</label>
        <Select value={category} onValueChange={(v) => setCategory(v as ExpenseCategory)}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {expenseCategoryStyles[c].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        <label className="text-xs font-medium text-muted-foreground">Amount</label>
        <div className="relative">
          <IndianRupee className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            className="pl-8"
          />
        </div>
      </div>
      <div className="flex flex-[2] flex-col gap-1.5">
        <label className="text-xs font-medium text-muted-foreground">Note</label>
        <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What was this for?" />
      </div>
      <Button type="submit" className="gap-1.5 sm:w-auto" disabled={!amount || Number(amount) <= 0}>
        <Plus className="size-4" />
        Add Expense
      </Button>
    </form>
  );
}
