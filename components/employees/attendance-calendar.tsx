import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Attendance } from "@/lib/types";

const DOT_STYLES: Record<Attendance["status"], string> = {
  PRESENT: "bg-success",
  ABSENT: "bg-destructive",
  HALF_DAY: "bg-warning",
  LEAVE: "bg-info",
};

export function AttendanceCalendar({ days }: { days: Attendance[] }) {
  // chronological, oldest first
  const ordered = [...days].reverse();

  return (
    <div>
      <div className="grid grid-cols-10 gap-1.5 sm:grid-cols-[repeat(15,minmax(0,1fr))]">
        {ordered.map((d) => (
          <Tooltip key={d.date}>
            <TooltipTrigger render={<span />}>
              <span className={cn("block size-4 rounded-[4px]", DOT_STYLES[d.status])} />
            </TooltipTrigger>
            <TooltipContent>
              {formatDate(d.date)} · {d.status.replace("_", " ")}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
        {Object.entries(DOT_STYLES).map(([status, cls]) => (
          <span key={status} className="flex items-center gap-1.5">
            <span className={cn("size-2.5 rounded-[3px]", cls)} />
            {status.replace("_", " ")}
          </span>
        ))}
      </div>
    </div>
  );
}
