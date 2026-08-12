import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ServiceItem } from "@/lib/types";

export function ServiceChip({
  service,
  selected,
  onToggle,
}: {
  service: ServiceItem;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "group relative flex flex-col items-start gap-1 rounded-xl border px-3.5 py-3 text-left transition-all",
        selected
          ? "border-primary bg-primary/[0.06] ring-1 ring-primary"
          : "border-border bg-card hover:border-primary/40 hover:bg-muted/50"
      )}
    >
      <span
        className={cn(
          "absolute right-2.5 top-2.5 flex size-4 items-center justify-center rounded-full border transition-colors",
          selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-transparent"
        )}
      >
        {selected && <Check className="size-2.5" strokeWidth={3} />}
      </span>
      <span className="pr-5 text-sm font-medium text-foreground">{service.name}</span>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="font-semibold text-foreground/80">₹{service.price}</span>
        <span aria-hidden>·</span>
        <span>{service.estimatedMinutes} min</span>
      </span>
    </button>
  );
}
