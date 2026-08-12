"use client";

// Feature hook backing the Active Jobs kanban (app/(dashboard)/jobs/page.tsx).
// Holds the board's job list in local state (seeded from the mock data
// layer) so drag/tap-to-advance actually mutates the board live, the way it
// would once this is wired to `PATCH /jobs/:id/status` + a WebSocket feed.

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { jobs as seedJobs, customerById, vehicleById } from "@/lib/mock-data";
import { MOCK_NOW } from "@/lib/clock";
import { JOB_STAGES, type Job, type JobStatus } from "@/lib/types";

const BOARD_STAGES = JOB_STAGES.map((s) => s.id);

export function useJobBoard() {
  const [jobs, setJobs] = useState<Job[]>(() =>
    seedJobs.filter((j) => j.status !== "CANCELLED")
  );
  const [search, setSearch] = useState("");
  // ticks every 30s purely to refresh "elapsed time" labels on cards, standing
  // in for the live WebSocket `job.updated` / `dashboard.tick` events
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30_000);
    return () => clearInterval(id);
  }, []);

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter((j) => {
      const customer = customerById.get(j.customerId);
      const vehicle = vehicleById.get(j.vehicleId);
      return (
        customer?.name.toLowerCase().includes(q) ||
        vehicle?.regNumber.toLowerCase().includes(q) ||
        j.code.toLowerCase().includes(q)
      );
    });
  }, [jobs, search]);

  const columns = useMemo(() => {
    return BOARD_STAGES.map((stage) => ({
      stage,
      jobs: filteredJobs
        .filter((j) => j.status === stage)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    }));
  }, [filteredJobs]);

  function moveJob(jobId: string, nextStatus: JobStatus) {
    setJobs((prev) =>
      prev.map((j) => {
        if (j.id !== jobId) return j;
        const now = new Date(MOCK_NOW).toISOString();
        return {
          ...j,
          status: nextStatus,
          readyAt: nextStatus === "READY" ? now : j.readyAt,
          deliveredAt: nextStatus === "DELIVERED" ? now : j.deliveredAt,
        };
      })
    );
    const job = jobs.find((j) => j.id === jobId);
    const customer = job ? customerById.get(job.customerId) : undefined;
    const stageLabel = JOB_STAGES.find((s) => s.id === nextStatus)?.label ?? nextStatus;
    toast.success(`${job?.code ?? "Job"} moved to ${stageLabel}`, {
      description: customer ? customer.name : undefined,
    });
  }

  function advance(jobId: string) {
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;
    const idx = BOARD_STAGES.indexOf(job.status);
    if (idx === -1 || idx === BOARD_STAGES.length - 1) return;
    moveJob(jobId, BOARD_STAGES[idx + 1]);
  }

  return {
    columns,
    search,
    setSearch,
    moveJob,
    advance,
    totalActive: jobs.filter((j) => j.status !== "DELIVERED").length,
  };
}
