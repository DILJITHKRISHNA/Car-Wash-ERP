"use client";

import { useState } from "react";
import { Megaphone } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ConversationList } from "@/components/whatsapp/conversation-list";
import { ChatThread } from "@/components/whatsapp/chat-thread";
import { BroadcastList } from "@/components/whatsapp/broadcast-list";
import { useWhatsappCentre } from "@/features/whatsup/use-whatsapp-centre";
import { waBroadcasts } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export default function WhatsAppCentrePage() {
  const { conversations, selected, selectConversation, sendMessage, search, setSearch, totalUnread } =
    useWhatsappCentre();
  // Mobile only: the two-pane layout collapses to one pane, so track which
  // side is showing (list vs. thread) instead of hiding the list entirely.
  const [showThreadOnMobile, setShowThreadOnMobile] = useState(false);

  return (
    <div className="flex h-[calc(100dvh-7.5rem)] flex-col">
      <PageHeader
        title="WhatsApp Centre"
        description={
          totalUnread > 0
            ? `${totalUnread} unread message${totalUnread === 1 ? "" : "s"} across ${conversations.length} conversations`
            : "You're all caught up"
        }
        className="mb-3 shrink-0"
        actions={
          <Button size="sm" className="gap-1.5">
            <Megaphone className="size-4" />
            New Broadcast
          </Button>
        }
      />

      <Tabs defaultValue="chats" className="flex min-h-0 flex-1 flex-col">
        <TabsList className="w-fit shrink-0">
          <TabsTrigger value="chats">Chats</TabsTrigger>
          <TabsTrigger value="broadcasts">Broadcasts</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
        </TabsList>

        <TabsContent value="chats" className="mt-3 min-h-0 flex-1">
          <div className="grid h-full grid-cols-1 overflow-hidden rounded-2xl border border-border bg-card card-shadow md:grid-cols-[300px_1fr]">
            <div
              className={cn(
                "border-border md:block md:border-r",
                showThreadOnMobile ? "hidden" : "block"
              )}
            >
              <ConversationList
                conversations={conversations}
                selectedId={selected?.id}
                onSelect={(id) => {
                  selectConversation(id);
                  setShowThreadOnMobile(true);
                }}
                search={search}
                onSearch={setSearch}
              />
            </div>
            <div className={cn("md:block", showThreadOnMobile ? "block" : "hidden")}>
              <ChatThread
                conversation={selected}
                onSend={sendMessage}
                onBack={() => setShowThreadOnMobile(false)}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="broadcasts" className="mt-3 flex-1 overflow-y-auto">
          <BroadcastList broadcasts={waBroadcasts} />
        </TabsContent>

        <TabsContent value="scheduled" className="mt-3 flex-1 overflow-y-auto">
          <BroadcastList broadcasts={waBroadcasts.filter((b) => b.status === "SCHEDULED")} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
