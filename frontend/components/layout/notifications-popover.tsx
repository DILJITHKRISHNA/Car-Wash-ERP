"use client";

import { Bell } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { notifications } from "@/lib/notifications";

const toneClasses = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-warning-foreground",
  info: "bg-info/10 text-info",
};

export function NotificationsPopover() {
  return (
    <Popover>
      <PopoverTrigger
        className="relative inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        aria-label="Notifications"
      >
        <Bell className="size-4" />
        <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-destructive" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
          <span className="text-sm font-semibold">Notifications</span>
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs text-muted-foreground">
            Mark all read
          </Button>
        </div>
        <div className="flex max-h-80 flex-col overflow-y-auto p-1.5">
          {notifications.map((n) => (
            <button
              key={n.id}
              className="flex w-full items-start gap-2.5 rounded-lg p-2 text-left transition-colors hover:bg-muted"
            >
              <span
                className={cn(
                  "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
                  toneClasses[n.tone]
                )}
              >
                <n.icon className="size-3.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium leading-snug">{n.title}</span>
                <span className="block truncate text-xs text-muted-foreground">{n.detail}</span>
              </span>
              <span className="mt-0.5 shrink-0 text-[11px] text-muted-foreground">{n.time}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
