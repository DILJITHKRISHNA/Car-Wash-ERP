"use client";

import { Search, KanbanSquare } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { JobColumn } from "@/components/jobs/job-column";
import { JOB_STAGES } from "@/lib/types";
import { useJobBoard } from "@/features/jobs/use-job-board";
import Link from "next/link";

export default function ActiveJobsPage() {
  const { columns, search, setSearch, moveJob, advance, totalActive } = useJobBoard();

  return (
    <div>
      <PageHeader
        title="Active Jobs"
        description={`${totalActive} vehicles moving through the wash right now · drag a card or tap "Move to" to advance it`}
        actions={
          <Button render={<Link href="/new-wash" />} nativeButton={false} size="sm" className="gap-1.5">
            <KanbanSquare className="size-4" />
            New Wash
          </Button>
        }
      />

      <div className="relative mb-5 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by reg number, customer, or job code…"
          className="pl-9"
        />
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((col, i) => (
          <JobColumn
            key={col.stage}
            stage={col.stage}
            label={JOB_STAGES.find((s) => s.id === col.stage)!.label}
            jobs={col.jobs}
            isLast={i === columns.length - 1}
            onAdvance={advance}
            onDrop={moveJob}
          />
        ))}
      </div>
    </div>
  );
}
