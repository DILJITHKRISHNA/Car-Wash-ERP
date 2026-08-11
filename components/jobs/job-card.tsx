"use client";

import { Clock, ChevronRight, Building2, GripVertical } from "lucide-react";
import { AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { AvatarChip } from "@/components/ui/avatar-chip";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  customerById,
  vehicleById,
  employeeById,
  serviceById,
  companyById,
} from "@/lib/mock-data";
import { JOB_STAGES, type Job } from "@/lib/types";
import { elapsedSince } from "@/lib/format";
import { cn } from "@/lib/utils";

export function JobCard({
  job,
  onAdvance,
  onDragStart,
  isLast,
}: {
  job: Job;
  onAdvance: () => void;
  onDragStart: (e: React.DragEvent) => void;
  isLast: boolean;
}) {
  const customer = customerById.get(job.customerId);
  const vehicle = vehicleById.get(job.vehicleId);
  const company = job.companyId ? companyById.get(job.companyId) : undefined;
  const staff = job.assignedEmployeeIds
    .map((id) => employeeById.get(id))
    .filter(Boolean);
  const serviceNames = job.serviceIds
    .map((id) => serviceById.get(id)?.name)
    .filter(Boolean) as string[];
  const nextStage = JOB_STAGES[JOB_STAGES.findIndex((s) => s.id === job.status) + 1];

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="group flex cursor-grab flex-col gap-2.5 rounded-xl border border-border bg-card p-3 shadow-sm transition-all hover:-translate-y-0.5 hover:card-shadow-lg active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1 text-[13px] font-semibold text-foreground">
            <span className="truncate">{vehicle?.regNumber}</span>
          </div>
          <p className="truncate text-xs text-muted-foreground">{customer?.name}</p>
        </div>
        <GripVertical className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/30" />
      </div>

      <p className="truncate text-xs text-muted-foreground/90">
        {serviceNames.slice(0, 2).join(", ")}
        {serviceNames.length > 2 ? ` +${serviceNames.length - 2}` : ""}
      </p>

      {company && (
        <span className="inline-flex w-fit items-center gap-1 rounded-full bg-info/10 px-2 py-0.5 text-[10px] font-medium text-info">
          <Building2 className="size-2.5" /> {company.name}
        </span>
      )}

      <div className="flex items-center justify-between pt-0.5">
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
          <Clock className="size-3" />
          {elapsedSince(job.startedAt ?? job.createdAt)}
        </span>

        {staff.length > 0 ? (
          <AvatarGroup>
            {staff.slice(0, 3).map((e) => (
              <Tooltip key={e!.id}>
                <TooltipTrigger render={<span />}>
                  <AvatarChip name={e!.name} color={e!.avatarColor} size="sm" />
                </TooltipTrigger>
                <TooltipContent>{e!.name}</TooltipContent>
              </Tooltip>
            ))}
            {staff.length > 3 && (
              <AvatarGroupCount className="size-6 text-[10px]">
                +{staff.length - 3}
              </AvatarGroupCount>
            )}
          </AvatarGroup>
        ) : (
          <span className="text-[11px] text-muted-foreground/50">Unassigned</span>
        )}
      </div>

      {!isLast && nextStage && (
        <button
          onClick={onAdvance}
          className={cn(
            "flex items-center justify-center gap-1 rounded-lg border border-dashed border-border py-1.5 text-[11px] font-medium text-muted-foreground opacity-0 transition-all group-hover:opacity-100 hover:border-primary/50 hover:text-primary"
          )}
        >
          Move to {nextStage.label}
          <ChevronRight className="size-3" />
        </button>
      )}
    </div>
  );
}
