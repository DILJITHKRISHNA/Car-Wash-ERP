"use client";

import { useState } from "react";
import { JobCard } from "./job-card";
import type { Job, JobStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STAGE_ACCENTS: Record<JobStatus, string> = {
  WAITING: "bg-muted-foreground/40",
  ASSIGNED: "bg-info",
  WASHING: "bg-primary",
  DRYING: "bg-warning",
  QUALITY_CHECK: "bg-[oklch(0.63_0.19_310)]",
  READY: "bg-success",
  DELIVERED: "bg-muted-foreground/30",
  CANCELLED: "bg-destructive",
};

export function JobColumn({
  stage,
  label,
  jobs,
  isLast,
  onAdvance,
  onDrop,
}: {
  stage: JobStatus;
  label: string;
  jobs: Job[];
  isLast: boolean;
  onAdvance: (jobId: string) => void;
  onDrop: (jobId: string, stage: JobStatus) => void;
}) {
  const [isOver, setIsOver] = useState(false);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsOver(false);
        const jobId = e.dataTransfer.getData("text/job-id");
        if (jobId) onDrop(jobId, stage);
      }}
      className={cn(
        "flex w-[264px] shrink-0 flex-col gap-3 rounded-2xl border border-transparent p-2 transition-colors",
        isOver && "border-primary/40 bg-primary/[0.04]"
      )}
    >
      <div className="flex items-center gap-2 px-1.5">
        <span className={cn("size-1.5 rounded-full", STAGE_ACCENTS[stage])} />
        <h3 className="text-[13px] font-semibold text-foreground">{label}</h3>
        <span className="ml-auto rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          {jobs.length}
        </span>
      </div>

      <div className="flex min-h-16 flex-col gap-2.5">
        {jobs.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            isLast={isLast}
            onAdvance={() => onAdvance(job.id)}
            onDragStart={(e) => {
              e.dataTransfer.setData("text/job-id", job.id);
              e.dataTransfer.effectAllowed = "move";
            }}
          />
        ))}
        {jobs.length === 0 && (
          <div className="flex h-16 items-center justify-center rounded-xl border border-dashed border-border/70 text-[11px] text-muted-foreground/60">
            No jobs
          </div>
        )}
      </div>
    </div>
  );
}
