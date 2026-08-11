import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusPill } from "@/components/ui/status-pill";
import { expenseCategoryStyles } from "@/lib/status-styles";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Expense } from "@/lib/types";

export function ExpenseTable({ expenses }: { expenses: Expense[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Category</TableHead>
          <TableHead>Note</TableHead>
          <TableHead className="hidden sm:table-cell">Recorded by</TableHead>
          <TableHead className="hidden md:table-cell">Date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {expenses.map((e) => (
          <TableRow key={e.id}>
            <TableCell>
              <StatusPill {...expenseCategoryStyles[e.category]} />
            </TableCell>
            <TableCell className="max-w-56 truncate text-muted-foreground">{e.note}</TableCell>
            <TableCell className="hidden text-muted-foreground sm:table-cell">{e.recordedBy}</TableCell>
            <TableCell className="hidden text-muted-foreground md:table-cell">{formatDate(e.spentAt)}</TableCell>
            <TableCell>
              <span className={e.isPaid ? "text-xs text-success" : "text-xs text-warning-foreground"}>
                {e.isPaid ? "Paid" : "Unpaid"}
              </span>
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums text-foreground">
              {formatCurrency(e.amount)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
