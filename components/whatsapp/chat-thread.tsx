"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Send,
  Paperclip,
  FileText,
  Check,
  CheckCheck,
  Car,
  ChevronRight,
  ChevronLeft,
  MessageSquareText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AvatarChip } from "@/components/ui/avatar-chip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { customerById, vehiclesByCustomer, waTemplates } from "@/lib/mock-data";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { WaConversation } from "@/lib/types";

const QUICK_REPLIES = [
  "Sure, on it! 🙌",
  "Your vehicle is ready for pickup 🚗✨",
  "Thank you for your patience!",
];

export function ChatThread({
  conversation,
  onSend,
  onBack,
}: {
  conversation: WaConversation | null;
  onSend: (body: string, templateName?: string) => void;
  onBack?: () => void;
}) {
  const [draft, setDraft] = useState("");

  if (!conversation) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
        <MessageSquareText className="size-8 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">Select a conversation to start chatting</p>
        {onBack && (
          <button
            onClick={onBack}
            className="mt-1 flex items-center gap-1 text-xs font-medium text-primary md:hidden"
          >
            <ChevronLeft className="size-3.5" /> Back to conversations
          </button>
        )}
      </div>
    );
  }

  const customer = customerById.get(conversation.customerId);
  const vehicles = customer ? vehiclesByCustomer.get(customer.id) ?? [] : [];

  function handleSend() {
    if (!draft.trim()) return;
    onSend(draft);
    setDraft("");
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        {onBack && (
          <button
            onClick={onBack}
            className="-ml-1.5 flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted md:hidden"
            aria-label="Back to conversations"
          >
            <ChevronLeft className="size-4" />
          </button>
        )}
        <AvatarChip name={customer?.name ?? "?"} color={customer?.avatarColor ?? "var(--chart-1)"} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{customer?.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {customer?.phone}
            {vehicles[0] && (
              <>
                <span className="mx-1">·</span>
                <Car className="mb-0.5 inline size-3" /> {vehicles[0].regNumber}
              </>
            )}
          </p>
        </div>
        <Link
          href="/customers"
          className="flex shrink-0 items-center gap-0.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          View profile <ChevronRight className="size-3" />
        </Link>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-[repeating-linear-gradient(135deg,transparent,transparent_40px,color-mix(in_oklch,var(--muted),transparent_40%)_40px,color-mix(in_oklch,var(--muted),transparent_40%)_41px)] px-4 py-4">
        <div className="flex flex-col gap-2.5">
          {conversation.messages.map((m) => (
            <div
              key={m.id}
              className={cn("flex", m.direction === "OUT" ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[75%] rounded-2xl px-3.5 py-2 text-sm shadow-sm",
                  m.direction === "OUT"
                    ? "rounded-br-sm bg-primary text-primary-foreground"
                    : "rounded-bl-sm bg-card text-card-foreground"
                )}
              >
                <p className="whitespace-pre-wrap leading-relaxed">{m.body}</p>
                <div
                  className={cn(
                    "mt-1 flex items-center justify-end gap-1 text-[10px]",
                    m.direction === "OUT" ? "text-primary-foreground/70" : "text-muted-foreground"
                  )}
                >
                  {formatTime(m.createdAt)}
                  {m.direction === "OUT" &&
                    (m.status === "READ" ? (
                      <CheckCheck className="size-3 text-info" />
                    ) : m.status === "DELIVERED" ? (
                      <CheckCheck className="size-3" />
                    ) : (
                      <Check className="size-3" />
                    ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-border p-3">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {QUICK_REPLIES.map((q) => (
            <button
              key={q}
              onClick={() => onSend(q)}
              className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              {q}
            </button>
          ))}
        </div>
        <div className="flex items-end gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted">
              <FileText className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64">
              <DropdownMenuLabel>Message templates</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {waTemplates.map((t) => (
                <DropdownMenuItem key={t.id} onSelect={() => onSend(t.body, t.name)}>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{t.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{t.body}</span>
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <button
            className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted"
            title="Attach invoice PDF"
          >
            <Paperclip className="size-4" />
          </button>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Type a message…"
            rows={1}
            className="flex-1 resize-none rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <Button size="icon" onClick={handleSend} disabled={!draft.trim()}>
            <Send className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
