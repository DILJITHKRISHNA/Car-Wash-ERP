"use client";

import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen, Droplets } from "lucide-react";
import { cn } from "@/lib/utils";
import { SidebarNav } from "./sidebar-nav";
import { BranchSwitcher } from "./branch-switcher";
import { Button } from "@/components/ui/button";

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-out md:flex",
        collapsed ? "w-[72px]" : "w-64"
      )}
    >
      <div
        className={cn(
          "flex h-16 items-center gap-2 px-4",
          collapsed && "justify-center px-0"
        )}
      >
        <Link href="/dashboard" className="flex items-center gap-2 overflow-hidden">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[0_1px_2px_rgb(0,0,0,0.08)]">
            <Droplets className="size-4.5" strokeWidth={2.3} />
          </span>
          {!collapsed && (
            <span className="truncate text-[15px] font-bold tracking-tight text-sidebar-foreground">
              SudsFlow
            </span>
          )}
        </Link>
      </div>

      <div className={cn("px-3", collapsed && "px-2")}>
        <BranchSwitcher collapsed={collapsed} />
      </div>

      <SidebarNav collapsed={collapsed} />

      <div className={cn("border-t border-sidebar-border p-3", collapsed && "px-2")}>
        <Button
          variant="ghost"
          size={collapsed ? "icon" : "sm"}
          onClick={onToggle}
          className={cn(
            "text-sidebar-foreground/60 hover:text-sidebar-foreground",
            !collapsed && "w-full justify-start gap-2"
          )}
        >
          {collapsed ? (
            <PanelLeftOpen className="size-4" />
          ) : (
            <>
              <PanelLeftClose className="size-4" />
              Collapse
            </>
          )}
        </Button>
      </div>
    </aside>
  );
}
