import { CalendarClock } from "lucide-react";
import { employees } from "@/lib/mock-data";
import { MOCK_NOW } from "@/lib/clock";
import { formatCurrency } from "@/lib/format";
import { AvatarChip } from "@/components/ui/avatar-chip";

function nextPayrollDate(): { date: Date; daysLeft: number } {
  const now = new Date(MOCK_NOW);
  let target = new Date(now.getFullYear(), now.getMonth(), 10);
  if (now.getDate() >= 10) {
    target = new Date(now.getFullYear(), now.getMonth() + 1, 10);
  }
  const daysLeft = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return { date: target, daysLeft };
}

export function UpcomingSalary() {
  const { date, daysLeft } = nextPayrollDate();
  const active = employees.filter((e) => e.active);
  const total = active.reduce((s, e) => s + e.monthlySalary, 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 rounded-xl bg-brand-50 p-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <CalendarClock className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">
            {formatCurrency(total)} payroll due
          </p>
          <p className="text-xs text-muted-foreground">
            {date.toLocaleDateString("en-IN", { day: "numeric", month: "long" })} · {active.length} employees
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-primary/12 px-2.5 py-1 text-xs font-semibold text-primary">
          {daysLeft}d left
        </span>
      </div>
      <ul className="flex flex-col gap-2.5">
        {active.slice(0, 4).map((e) => (
          <li key={e.id} className="flex items-center gap-2.5">
            <AvatarChip name={e.name} color={e.avatarColor} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-foreground">{e.name}</p>
              <p className="truncate text-xs text-muted-foreground">{e.role}</p>
            </div>
            <span className="shrink-0 text-[13px] font-medium tabular-nums text-foreground">
              {formatCurrency(e.monthlySalary)}
            </span>
          </li>
        ))}
      </ul>
      {active.length > 4 && (
        <p className="text-xs text-muted-foreground">+{active.length - 4} more employees</p>
      )}
    </div>
  );
}
