import { Sparkles, AlertTriangle, PackageX, IndianRupee, type LucideIcon } from "lucide-react";

export interface AppNotification {
  id: string;
  icon: LucideIcon;
  tone: "success" | "warning" | "info";
  title: string;
  detail: string;
  time: string;
}

export const notifications: AppNotification[] = [
  {
    id: "n1",
    icon: Sparkles,
    tone: "success",
    title: "3 vehicles ready for pickup",
    detail: "Waiting for customer pickup at Marine Drive",
    time: "3m ago",
  },
  {
    id: "n2",
    icon: AlertTriangle,
    tone: "warning",
    title: "2 invoices overdue",
    detail: "₹848 total outstanding past due date",
    time: "1h ago",
  },
  {
    id: "n3",
    icon: PackageX,
    tone: "warning",
    title: "Tyre Dressing running low",
    detail: "6 bottles left · reorder level is 8",
    time: "2h ago",
  },
  {
    id: "n4",
    icon: IndianRupee,
    tone: "info",
    title: "Salary payments due next month",
    detail: "7 employees · ₹1,56,000 payroll on the 10th",
    time: "Today",
  },
];
