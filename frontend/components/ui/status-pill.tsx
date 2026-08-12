import { cn } from "@/lib/utils";

export function StatusPill({
  label,
  className,
  dot = true,
}: {
  label: string;
  className: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium",
        className
      )}
    >
      {dot && <span className="size-1.5 shrink-0 rounded-full bg-current" />}
      {label}
    </span>
  );
}
