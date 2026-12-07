"use client";

import Dropdown from "@/components/custom/dropdown";
import Button from "@/components/custom/custom-button";
import { routes } from "@/lib/routes";
import { Folder, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useProgramMutations, usePrograms } from "../hooks";
import {
  programStatusFilterOptions,
  type ProgramStatusFilter,
} from "../schema";
import { NewProgramDialog } from "./new-program-dialog";
import { ProgramsTable } from "./programs-table";

export function ProgramsPage() {
  const router = useRouter();
  const { programs, isLoading, isError, refetch } = usePrograms();
  const { seedSample } = useProgramMutations();
  const [statusFilter, setStatusFilter] = useState<ProgramStatusFilter>("all");
  const [isNewDialogOpen, setIsNewDialogOpen] = useState(false);

  const filteredPrograms = useMemo(() => {
    return programs.filter((program) => {
      if (statusFilter === "all") return true;
      if (statusFilter === "sample") return program.isSample;
      return !program.isSample && program.status === statusFilter;
    });
  }, [programs, statusFilter]);

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-7 md:px-8 md:py-8">
      <div className="mb-6">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-soft-moss">
          Lematric V1&nbsp; / &nbsp;Programs
        </p>
        <h1 className="text-4xl leading-tight md:text-5xl">Manage programs</h1>
        <p className="mt-1 text-base text-muted-text md:text-lg">
          Organize courses, paper years and publication status.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Button
          type="button"
          onClick={() => setIsNewDialogOpen(true)}
          className="h-12 gap-2 rounded-lg px-5 text-sm font-semibold"
        >
          <Plus aria-hidden="true" className="size-4" />
          New program
        </Button>

        <div className="w-44">
          <Dropdown
            options={programStatusFilterOptions}
            value={statusFilter}
            onChange={(value) => setStatusFilter(value as ProgramStatusFilter)}
            ariaLabel="Filter programs by status"
            className="h-12"
          />
        </div>
      </div>

      {isLoading ? (
        <div
          className="flex min-h-52 items-center justify-center rounded-xl border border-divider bg-study-paper text-sm text-muted-text"
          role="status"
        >
          Loading programs…
        </div>
      ) : isError ? (
        <div className="flex min-h-52 flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-study-paper p-6 text-center">
          <p className="font-semibold">Programs could not be loaded.</p>
          <p className="text-sm text-muted-text">
            Check your connection and try again.
          </p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : filteredPrograms.length > 0 ? (
        <ProgramsTable programs={filteredPrograms} />
      ) : (
        <div className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-study-paper px-6 py-12 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-quiet-mist text-soft-moss">
            <Folder aria-hidden="true" className="size-5" />
          </div>
          <div>
            <p className="font-semibold">
              {statusFilter !== "all"
                ? "No programs match that status"
                : "No programs yet"}
            </p>
            <p className="mt-1 text-sm text-muted-text">
              {statusFilter !== "all"
                ? "Switch back to All statuses or create a new program."
                : "Create your first Matric accelerator or sample program."}
            </p>
          </div>
          {statusFilter === "all" ? (
            <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
              <Button
                type="button"
                onClick={() => setIsNewDialogOpen(true)}
                className="gap-1.5 font-semibold"
              >
                <Plus aria-hidden="true" className="size-4" />
                New program
              </Button>
              <Button
                type="button"
                variant="outline"
                isPending={seedSample.isPending}
                onClick={() => seedSample.mutate()}
              >
                {seedSample.isPending
                  ? "Loading sample…"
                  : "Load sample mock set"}
              </Button>
            </div>
          ) : null}
        </div>
      )}

      <section
        aria-label="Publishing checklist"
        className="mt-6 rounded-xl border border-divider/60 bg-quiet-mist p-6"
      >
        <h2 className="font-heading text-xl font-bold text-exam-ink">
          Publishing checklist
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-text">
          Review each module’s lessons, quiz, shared stimuli, and flagged
          questions. Newly populated modules stay in draft until an admin
          reviews them.
        </p>
        <p className="mt-2.5 text-sm font-semibold text-exam-ink">
          Admins can preview all modules without student locks.
        </p>
      </section>

      <NewProgramDialog
        open={isNewDialogOpen}
        onOpenChange={setIsNewDialogOpen}
        onCreated={(programId) => {
          router.push(routes.adminProgramDetail(programId));
        }}
      />
    </div>
  );
}
