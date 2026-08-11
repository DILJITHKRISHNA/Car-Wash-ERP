import { Sparkles, CheckCircle2, IndianRupee, MessageCircle, UserPlus } from "lucide-react";
import { jobs, customerById, payments, invoiceById, waConversations } from "@/lib/mock-data";
import { MOCK_NOW } from "@/lib/clock";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ActivityEntry {
  id: string;
  icon: typeof Sparkles;
  tone: "primary" | "success" | "info";
  title: string;
  time: string;
  at: number;
}

function buildActivity(): ActivityEntry[] {
  const entries: ActivityEntry[] = [];

  for (const j of jobs.filter((j) => j.status === "READY" || j.status === "DELIVERED").slice(0, 4)) {
    const customer = customerById.get(j.customerId);
    entries.push({
      id: `job-${j.id}`,
      icon: j.status === "READY" ? Sparkles : CheckCircle2,
      tone: j.status === "READY" ? "success" : "primary",
      title:
        j.status === "READY"
          ? `${customer?.name}'s vehicle is ready for pickup`
          : `${customer?.name}'s job ${j.code} delivered`,
      time: timeAgo(j.readyAt ?? j.startedAt ?? j.createdAt),
      at: new Date(j.readyAt ?? j.startedAt ?? j.createdAt).getTime(),
    });
  }

  for (const p of payments.slice(0, 3)) {
    const inv = invoiceById.get(p.invoiceId);
    const customer = inv?.customerId ? customerById.get(inv.customerId) : undefined;
    entries.push({
      id: `pay-${p.id}`,
      icon: IndianRupee,
      tone: "success",
      title: `${customer?.name ?? "Customer"} paid ₹${p.amount.toLocaleString("en-IN")} via ${p.method}`,
      time: timeAgo(p.paidAt),
      at: new Date(p.paidAt).getTime(),
    });
  }

  for (const c of waConversations.slice(0, 3)) {
    const customer = customerById.get(c.customerId);
    const last = c.messages[c.messages.length - 1];
    if (last.direction !== "IN") continue;
    entries.push({
      id: `wa-${c.id}`,
      icon: MessageCircle,
      tone: "info",
      title: `${customer?.name} replied on WhatsApp`,
      time: timeAgo(last.createdAt),
      at: new Date(last.createdAt).getTime(),
    });
  }

  entries.push({
    id: "new-cust",
    icon: UserPlus,
    tone: "primary",
    title: "New customer Basil Joseph added at counter",
    time: timeAgo(new Date(MOCK_NOW - 45 * 24 * 60 * 60 * 1000).toISOString()),
    at: MOCK_NOW - 45 * 24 * 60 * 60 * 1000,
  });

  return entries.sort((a, b) => b.at - a.at).slice(0, 7);
}

const toneClasses = {
  primary: "bg-primary/12 text-primary",
  success: "bg-success/14 text-success",
  info: "bg-info/12 text-info",
};

export function RecentActivity() {
  const entries = buildActivity();

  return (
    <ul className="flex flex-col">
      {entries.map((e, i) => (
        <li
          key={e.id}
          className={cn(
            "flex items-start gap-3 py-2.5",
            i !== entries.length - 1 && "border-b border-border/60"
          )}
        >
          <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full", toneClasses[e.tone])}>
            <e.icon className="size-4" />
          </span>
          <p className="min-w-0 flex-1 text-[13px] leading-snug text-foreground">{e.title}</p>
          <span className="shrink-0 text-xs text-muted-foreground">{e.time}</span>
        </li>
      ))}
    </ul>
  );
}
