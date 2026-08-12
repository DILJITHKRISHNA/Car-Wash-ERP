import { Users, Calendar, Send } from "lucide-react";
import { StatusPill } from "@/components/ui/status-pill";
import { formatDate } from "@/lib/format";
import type { WaBroadcast } from "@/lib/types";

const STATUS_STYLES: Record<WaBroadcast["status"], { label: string; className: string }> = {
  SCHEDULED: { label: "Scheduled", className: "bg-info/12 text-info" },
  SENDING: { label: "Sending", className: "bg-primary/12 text-primary" },
  SENT: { label: "Sent", className: "bg-success/14 text-success" },
  DRAFT: { label: "Draft", className: "bg-muted text-muted-foreground" },
};

export function BroadcastList({ broadcasts }: { broadcasts: WaBroadcast[] }) {
  return (
    <div className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-card card-shadow">
      {broadcasts.map((b) => (
        <div key={b.id} className="flex items-center gap-3 px-4 py-3.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-whatsapp/15 text-whatsapp">
            <Send className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{b.name}</p>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Users className="size-3" /> {b.audience}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="size-3" /> {formatDate(b.scheduledAt)}
              </span>
            </div>
          </div>
          <StatusPill {...STATUS_STYLES[b.status]} />
        </div>
      ))}
      {broadcasts.length === 0 && (
        <p className="p-6 text-center text-sm text-muted-foreground">Nothing here yet.</p>
      )}
    </div>
  );
}
