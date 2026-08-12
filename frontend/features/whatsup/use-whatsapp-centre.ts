"use client";

// Feature hook backing the WhatsApp Centre (app/(dashboard)/whatsapp/page.tsx).
// Holds a local, mutable copy of conversations so selecting a thread clears
// its unread count and sending a message actually appends to the thread —
// standing in for `GET/POST /whatsapp/*` + the inbound WS event.

import { useMemo, useState } from "react";
import { waConversations as seedConversations, customerById } from "@/lib/mock-data";
import { MOCK_NOW } from "@/lib/clock";
import type { WaConversation, WaMessage } from "@/lib/types";

const initialSelectedId = seedConversations[0]?.id ?? null;

export function useWhatsappCentre() {
  const [conversations, setConversations] = useState<WaConversation[]>(() =>
    seedConversations.map((c) => (c.id === initialSelectedId ? { ...c, unreadCount: 0 } : c))
  );
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId);
  const [search, setSearch] = useState("");

  const sorted = useMemo(
    () => [...conversations].sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()),
    [conversations]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter((c) => customerById.get(c.customerId)?.name.toLowerCase().includes(q));
  }, [sorted, search]);

  const selected = conversations.find((c) => c.id === selectedId) ?? null;
  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  function selectConversation(id: string) {
    setSelectedId(id);
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)));
  }

  function sendMessage(body: string, templateName?: string) {
    if (!selectedId || !body.trim()) return;
    const message: WaMessage = {
      id: `wc-msg-${Date.now()}`,
      conversationId: selectedId,
      direction: "OUT",
      body: body.trim(),
      templateName,
      status: "SENT",
      createdAt: new Date(MOCK_NOW).toISOString(),
    };
    setConversations((prev) =>
      prev.map((c) =>
        c.id === selectedId
          ? { ...c, messages: [...c.messages, message], lastMessageAt: message.createdAt }
          : c
      )
    );
  }

  return {
    conversations: filtered,
    selected,
    selectConversation,
    sendMessage,
    search,
    setSearch,
    totalUnread,
  };
}
