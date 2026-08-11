import {
  IndianRupee,
  Car,
  Timer,
  Droplets,
  PackageCheck,
  HandCoins,
  Clock4,
  Building2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { StatTile } from "@/components/ui/stat-tile";
import { dashboardSummary } from "@/lib/mock-data";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";

export function StatTiles() {
  const s = dashboardSummary();

  const tiles = [
    { label: "Today's Revenue", value: formatCurrency(s.todaysRevenue), icon: IndianRupee, tone: "success" as const, trend: { value: 12 } },
    { label: "Today's Vehicles", value: s.todaysVehicles, icon: Car, tone: "primary" as const, trend: { value: 8 } },
    { label: "Vehicles in Queue", value: s.inQueue, icon: Timer, tone: "warning" as const },
    { label: "Vehicles Washing", value: s.washing, icon: Droplets, tone: "info" as const },
    { label: "Ready for Pickup", value: s.readyForPickup, icon: PackageCheck, tone: "success" as const },
    { label: "Today's Expenses", value: formatCurrency(s.todaysExpenses), icon: HandCoins, tone: "destructive" as const },
    { label: "Pending Payments", value: s.pendingPayments, icon: Clock4, tone: "warning" as const },
    { label: "Company Receivables", value: formatCompactCurrency(s.companyReceivables), icon: Building2, tone: "info" as const },
    { label: "Monthly Revenue", value: formatCompactCurrency(s.monthlyRevenue), icon: TrendingUp, tone: "primary" as const, trend: { value: 6 } },
    { label: "Monthly Profit", value: formatCompactCurrency(s.monthlyProfit), icon: Wallet, tone: "success" as const, trend: { value: 4 } },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {tiles.map((t) => (
        <StatTile key={t.label} {...t} className="animate-in-up" />
      ))}
    </div>
  );
}
