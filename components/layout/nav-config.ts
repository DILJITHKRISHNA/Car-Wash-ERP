import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Sparkles,
  KanbanSquare,
  Users,
  Car,
  FileText,
  Wallet,
  Building2,
  MessageCircle,
  UserRound,
  Boxes,
  HandCoins,
  BarChart3,
  Settings,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number | "new";
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Operations",
    items: [
      { href: "/new-wash", label: "New Wash", icon: Sparkles },
      { href: "/jobs", label: "Active Jobs", icon: KanbanSquare },
      { href: "/customers", label: "Customers", icon: Users },
      { href: "/vehicles", label: "Vehicles", icon: Car },
    ],
  },
  {
    label: "Billing",
    items: [
      { href: "/invoices", label: "Invoices", icon: FileText },
      { href: "/payments", label: "Payments", icon: Wallet },
      { href: "/companies", label: "Company Accounts", icon: Building2 },
    ],
  },
  {
    label: "Engage",
    items: [{ href: "/whatsapp", label: "WhatsApp Centre", icon: MessageCircle }],
  },
  {
    label: "People & Stock",
    items: [
      { href: "/employees", label: "Employees", icon: UserRound },
      { href: "/inventory", label: "Inventory", icon: Boxes },
      { href: "/expenses", label: "Expenses", icon: HandCoins },
    ],
  },
  {
    label: "Insights",
    items: [
      { href: "/reports", label: "Reports", icon: BarChart3 },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export const allNavItems: NavItem[] = navGroups.flatMap((g) => g.items);
