"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { AvatarChip } from "@/components/ui/avatar-chip";
import { customerById } from "@/lib/mock-data";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { WaConversation } from "@/lib/types";

export function ConversationList({
  conversations,
  selectedId,
  onSelect,
  search,
  onSearch,
}: {
  conversations: WaConversation[];
  selectedId?: string;
  onSelect: (id: string) => void;
  search: string;
  onSearch: (v: string) => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search conversations…"
            className="pl-9"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {conversations.map((c) => {
          const customer = customerById.get(c.customerId);
          const last = c.messages[c.messages.length - 1];
          if (!customer) return null;
          return (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              className={cn(
                "flex w-full items-start gap-2.5 border-b border-border/60 px-3 py-3 text-left transition-colors hover:bg-muted/60",
                selectedId === c.id && "bg-primary/[0.06]"
              )}
            >
              <AvatarChip name={customer.name} color={customer.avatarColor} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {customer.name}
                  </span>
                  <span className="shrink-0 text-[11px] text-muted-foreground">
                    {timeAgo(c.lastMessageAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs text-muted-foreground">
                    {last?.direction === "OUT" && <span className="text-muted-foreground/70">You: </span>}
                    {last?.body}
                  </span>
                  {c.unreadCount > 0 && (
                    <span className="flex size-4.5 shrink-0 items-center justify-center rounded-full bg-whatsapp text-[10px] font-bold text-whatsapp-foreground">
                      {c.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
        {conversations.length === 0 && (
          <p className="p-6 text-center text-sm text-muted-foreground">No conversations found.</p>
        )}
      </div>
    </div>
  );
}
