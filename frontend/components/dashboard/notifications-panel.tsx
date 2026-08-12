import { notifications } from "@/lib/notifications";
import { cn } from "@/lib/utils";

const toneClasses = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-warning-foreground",
  info: "bg-info/10 text-info",
};

export function NotificationsPanel() {
  return (
    <ul className="flex flex-col">
      {notifications.map((n, i) => (
        <li
          key={n.id}
          className={cn(
            "flex items-start gap-2.5 py-2.5",
            i !== notifications.length - 1 && "border-b border-border/60"
          )}
        >
          <span className={cn("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full", toneClasses[n.tone])}>
            <n.icon className="size-3.5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium leading-snug text-foreground">{n.title}</p>
            <p className="truncate text-xs text-muted-foreground">{n.detail}</p>
          </div>
          <span className="mt-0.5 shrink-0 text-[11px] text-muted-foreground">{n.time}</span>
        </li>
      ))}
    </ul>
  );
}
