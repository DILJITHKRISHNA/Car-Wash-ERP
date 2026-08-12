import Link from "next/link";
import { Sparkles, HandCoins, UserPlus, MessageCircleMore } from "lucide-react";

const actions = [
  {
    href: "/new-wash",
    label: "New Wash",
    description: "Start a job in under 30s",
    icon: Sparkles,
    className: "bg-primary text-primary-foreground",
  },
  {
    href: "/expenses",
    label: "Add Expense",
    description: "Log a branch expense",
    icon: HandCoins,
    className: "bg-warning/15 text-warning-foreground",
  },
  {
    href: "/customers",
    label: "Add Customer",
    description: "New profile + vehicle",
    icon: UserPlus,
    className: "bg-info/12 text-info",
  },
  {
    href: "/whatsapp",
    label: "WhatsApp Centre",
    description: "Reply to customers",
    icon: MessageCircleMore,
    className: "bg-whatsapp/15 text-whatsapp",
  },
];

export function QuickActions() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {actions.map((a) => (
        <Link
          key={a.href}
          href={a.href}
          className="card-shadow group flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/[0.06] transition-all hover:-translate-y-0.5 hover:card-shadow-lg active:translate-y-0"
        >
          <span className={`flex size-10 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${a.className}`}>
            <a.icon className="size-5" strokeWidth={2} />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">{a.label}</p>
            <p className="text-xs text-muted-foreground">{a.description}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
