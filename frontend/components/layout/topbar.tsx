"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, Plus, LogOut, Settings, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SidebarNav } from "./sidebar-nav";
import { BranchSwitcher } from "./branch-switcher";
import { ThemeToggle } from "./theme-toggle";
import { NotificationsPopover } from "./notifications-popover";
import { useAuth } from "@/hooks/use-auth";

export function Topbar() {
  const router = useRouter();
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  if (!user) return null;

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-border/70 bg-background/85 px-3 backdrop-blur-md sm:px-4 md:gap-3 md:px-6">
      <Sheet>
        <SheetTrigger
          className="inline-flex size-9 items-center justify-center rounded-lg text-foreground md:hidden"
          aria-label="Open navigation"
        >
          <Menu className="size-5" />
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
          </SheetHeader>
          <div className="flex h-16 items-center gap-2 px-4">
            <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              🚿
            </span>
            <span className="text-[15px] font-bold tracking-tight">SudsFlow</span>
          </div>
          <div className="px-3">
            <BranchSwitcher />
          </div>
          <SidebarNav />
        </SheetContent>
      </Sheet>

      <button
        onClick={() => window.dispatchEvent(new Event("cmdk:open"))}
        className="flex h-9 w-full max-w-xs items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted sm:max-w-sm md:max-w-md"
      >
        <Search className="size-[15px]" />
        <span className="hidden truncate sm:inline">
          Search customers, vehicles, invoices…
        </span>
        <span className="sm:hidden">Search</span>
        <kbd className="ml-auto hidden shrink-0 items-center gap-0.5 rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-flex">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1.5">
        <Button
          size="sm"
          className="hidden gap-1.5 sm:inline-flex"
          onClick={() => router.push("/new-wash")}
        >
          <Plus className="size-4" />
          New Wash
        </Button>
        <ThemeToggle />
        <NotificationsPopover />
        <DropdownMenu>
          <DropdownMenuTrigger className="ml-0.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Avatar size="sm" className="ring-2 ring-transparent transition-shadow hover:ring-border">
              <AvatarFallback
                className="font-semibold text-white"
                style={{ backgroundColor: user.avatarColor }}
              >
                {user.initials}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex flex-col gap-0">
                <span className="text-sm font-medium text-foreground">{user.name}</span>
                <span className="font-normal text-muted-foreground">{user.phone}</span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/profile" />}>
              <User /> Profile
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/settings" />}>
              <Settings /> Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={handleLogout}>
              <LogOut /> Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
