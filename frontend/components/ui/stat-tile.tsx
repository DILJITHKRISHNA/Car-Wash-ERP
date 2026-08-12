import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatTile({
  label,
  value,
  icon: Icon,
  tone = "primary",
  trend,
  hint,
  className,
}: {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
  tone?: "primary" | "success" | "warning" | "info" | "destructive";
  trend?: { value: number; label?: string };
  hint?: string;
  className?: string;
}) {
  const toneClasses: Record<string, string> = {
    primary: "bg-brand-100 text-primary",
    success: "bg-success/12 text-success",
    warning: "bg-warning/15 text-warning-foreground",
    info: "bg-info/12 text-info",
    destructive: "bg-destructive/10 text-destructive",
  };

  const isUp = trend && trend.value >= 0;

  return (
    <div
      className={cn(
        "card-shadow group flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/[0.06] transition-shadow hover:card-shadow-lg",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className={cn("flex size-9 items-center justify-center rounded-xl", toneClasses[tone])}>
          <Icon className="size-[18px]" strokeWidth={2} />
        </span>
        {trend && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold",
              isUp ? "bg-success/12 text-success" : "bg-destructive/10 text-destructive"
            )}
          >
            {isUp ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
            {Math.abs(trend.value)}%
          </span>
        )}
      </div>
      <div>
        <p className="text-2xl font-bold tracking-tight tabular-nums text-foreground">{value}</p>
        <p className="mt-0.5 text-[13px] font-medium text-muted-foreground">{label}</p>
      </div>
      {hint && <p className="text-xs text-muted-foreground/80">{hint}</p>}
    </div>
  );
}
