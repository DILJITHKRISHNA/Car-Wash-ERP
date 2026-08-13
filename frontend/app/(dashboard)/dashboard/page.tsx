"use client";

import { Download } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { StatTiles } from "@/components/dashboard/stat-tiles";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { ServiceMixChart } from "@/components/dashboard/service-mix-chart";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { UpcomingSalary } from "@/components/dashboard/upcoming-salary";
import { NotificationsPanel } from "@/components/dashboard/notifications-panel";
import { useAuth } from "@/hooks/use-auth";
import { MOCK_NOW } from "@/lib/clock";

function greeting() {
  const h = new Date(MOCK_NOW).getUTCHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const { user } = useAuth();
  const displayName = user?.name?.trim() || "there";
  const today = new Date(MOCK_NOW).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

  return (
    <div>
      <PageHeader
        title={`${greeting()}, ${displayName} 👋`}
        description={`${today} · Here's how Marine Drive is doing right now.`}
        actions={
          <Button variant="outline" size="sm" className="gap-1.5">
            <Download className="size-4" />
            Export
          </Button>
        }
      />

      <div className="flex flex-col gap-6">
        <QuickActions />
        <StatTiles />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="flex flex-col gap-5 xl:col-span-2">
            <SectionCard
              title="Revenue vs. expenses"
              description="Last 7 days across all branches"
            >
              <RevenueChart />
            </SectionCard>

            <SectionCard title="Service mix" description="Share of revenue by category">
              <ServiceMixChart />
            </SectionCard>
          </div>

          <div className="flex flex-col gap-5">
            <SectionCard title="Recent activity" noPadding contentClassName="px-4 pb-1">
              <RecentActivity />
            </SectionCard>

            <SectionCard title="Upcoming salary payments">
              <UpcomingSalary />
            </SectionCard>

            <SectionCard title="Notifications" noPadding contentClassName="px-4 pb-1">
              <NotificationsPanel />
            </SectionCard>
          </div>
        </div>
      </div>
    </div>
  );
}
