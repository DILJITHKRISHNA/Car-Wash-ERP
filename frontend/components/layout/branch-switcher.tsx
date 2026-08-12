"use client";

import { useState } from "react";
import { ChevronsUpDown, Check, Building } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { branches } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export function BranchSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const [activeId, setActiveId] = useState(branches[0].id);
  const active = branches.find((b) => b.id === activeId) ?? branches[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex w-full items-center gap-2 rounded-xl border border-sidebar-border bg-sidebar px-2.5 py-2 text-left transition-colors hover:bg-sidebar-accent",
          collapsed && "justify-center px-0"
        )}
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Building className="size-3.5" />
        </span>
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-sidebar-foreground">
                {active.name}
              </span>
              <span className="block truncate text-[11px] text-sidebar-foreground/50">
                Switch branch
              </span>
            </span>
            <ChevronsUpDown className="size-3.5 shrink-0 text-sidebar-foreground/40" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Your branches</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {branches.map((b) => (
            <DropdownMenuItem
              key={b.id}
              onSelect={() => setActiveId(b.id)}
              className="flex items-center gap-2"
            >
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-[11px] font-semibold">
                {b.name.slice(0, 1)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm">{b.name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {b.address}
                </span>
              </span>
              {b.id === activeId && <Check className="size-4 text-primary" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-muted-foreground">
          View all branches
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
