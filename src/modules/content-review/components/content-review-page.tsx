"use client";

import Dropdown from "@/components/custom/dropdown";
import { StatusBadge } from "@/components/custom/status-badge";
import Button from "@/components/custom/custom-button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { routes } from "@/lib/routes";
import { useProgramMutations } from "@/modules/programs/hooks";
import { Eye, FileText, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useReviewContext, useReviewQuestions } from "../hooks";
import {
  questionStatusFilterOptions,
  stripMarkdownPreview,
  type QuestionStatusFilter,
} from "../schema";

export function ContentReviewPage() {
  const searchParams = useSearchParams();
  const initialProgramId = searchParams.get("programId");
  const initialModuleId = searchParams.get("moduleId");

  const {
    programs,
    isLoading: isContextLoading,
    isError: isContextError,
    refetch: refetchContext,
  } = useReviewContext();

  const [selectedProgramId, setSelectedProgramId] = useState<string>("");
  const [selectedModuleId, setSelectedModuleId] = useState<string>("");
  const [statusFilter, setStatusFilter] =
    useState<QuestionStatusFilter>("all");
  const [search, setSearch] = useState("");

  const activeProgram = useMemo(() => {
    if (programs.length === 0) return null;
    if (selectedProgramId) {
      const found = programs.find((p) => p.id === selectedProgramId);
      if (found) return found;
    }
    if (initialProgramId) {
      const fromParam = programs.find((p) => p.id === initialProgramId);
      if (fromParam) return fromParam;
    }
    if (initialModuleId) {
      const owning = programs.find((p) =>
        p.modules.some((m) => m.id === initialModuleId),
      );
      if (owning) return owning;
    }
    return programs.find((p) => p.modules.length > 0) ?? programs[0];
  }, [initialModuleId, initialProgramId, programs, selectedProgramId]);

  const activeModule = useMemo(() => {
    if (!activeProgram || activeProgram.modules.length === 0) return null;
    if (selectedModuleId) {
      const found = activeProgram.modules.find(
        (m) => m.id === selectedModuleId,
      );
      if (found) return found;
    }
    if (initialModuleId) {
      const fromParam = activeProgram.modules.find(
        (m) => m.id === initialModuleId,
      );
      if (fromParam) return fromParam;
    }
    return activeProgram.modules[0];
  }, [activeProgram, initialModuleId, selectedModuleId]);

  const {
    module: moduleDetails,
    questions,
    counts,
    isLoading: isQuestionsLoading,
    isError: isQuestionsError,
    refetch: refetchQuestions,
  } = useReviewQuestions({
    moduleId: activeModule?.id,
    status: statusFilter,
    search: search.trim() || undefined,
  });

  const { setModuleStatus } = useProgramMutations(activeProgram?.id);

  const programOptions = useMemo(
    () =>
      programs.map((program) => ({
        label: program.title,
        value: program.id,
      })),
    [programs],
  );

  const moduleOptions = useMemo(
    () =>
      (activeProgram?.modules ?? []).map((mod, idx) => ({
        label: mod.title || `Module ${idx + 1} · ${mod.year}`,
        value: mod.id,
      })),
    [activeProgram],
  );

  const currentModuleStatus = moduleDetails?.status ?? activeModule?.status;
  const canPublishModule =
    currentModuleStatus === "draft" &&
    counts.total > 0 &&
    counts.needsReview === 0;

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-7 md:px-8 md:py-8">
      <div className="mb-6">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-soft-moss">
          Lematric V1&nbsp; / &nbsp;Review
        </p>
        <h1 className="text-4xl leading-tight md:text-5xl">Content review</h1>
        <p className="mt-1 text-base text-muted-text md:text-lg">
          Review draft questions, resolve flags and prepare modules to publish.
        </p>
      </div>

      {/* Filter & action bar */}
      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <div className="w-full sm:w-52">
          <Dropdown
            options={
              programOptions.length > 0
                ? programOptions
                : [{ label: "No programs", value: "none", disabled: true }]
            }
            value={activeProgram?.id ?? "none"}
            onChange={(value) => {
              if (value === "none") return;
              setSelectedProgramId(value);
              const nextProg = programs.find((p) => p.id === value);
              setSelectedModuleId(nextProg?.modules[0]?.id ?? "");
            }}
            ariaLabel="Select program"
            disabled={programOptions.length === 0}
            className="h-12"
          />
        </div>

        <div className="w-full sm:w-56">
          <Dropdown
            options={
              moduleOptions.length > 0
                ? moduleOptions
                : [{ label: "No modules", value: "none", disabled: true }]
            }
            value={activeModule?.id ?? "none"}
            onChange={(value) => {
              if (value !== "none") setSelectedModuleId(value);
            }}
            ariaLabel="Select module"
            disabled={moduleOptions.length === 0}
            className="h-12"
          />
        </div>

        <div className="w-full sm:w-48">
          <Dropdown
            options={questionStatusFilterOptions}
            value={statusFilter}
            onChange={(value) =>
              setStatusFilter(value as QuestionStatusFilter)
            }
            ariaLabel="Filter by review status"
            className="h-12"
          />
        </div>

        {activeModule ? (
          <Button
            type="button"
            variant="outline"
            asChild
            className="h-12 gap-2 rounded-lg border-divider bg-study-paper px-4 text-sm font-semibold"
          >
            <Link href={routes.adminModulePreview(activeModule.id)}>
              <Eye aria-hidden="true" className="size-4" />
              Preview module
            </Link>
          </Button>
        ) : null}

        {activeModule ? (
          <Button
            type="button"
            asChild
            className="h-12 gap-1.5 rounded-lg px-4 text-sm font-semibold"
          >
            <Link href={routes.adminQuestionNew(activeModule.id)}>
              <Plus aria-hidden="true" className="size-4" />
              New question
            </Link>
          </Button>
        ) : null}
      </div>

      {/* Optional search bar */}
      {activeModule && counts.total > 0 ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <label className="relative block w-full sm:max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-soft-moss"
            />
            <Input
              type="search"
              placeholder="Search questions or topics…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-10 border-divider bg-study-paper pl-10"
              aria-label="Search questions"
            />
          </label>
          <p className="text-xs font-medium text-muted-text">
            {counts.total} total · {counts.needsReview} needs review ·{" "}
            {counts.draft} draft · {counts.published} published
          </p>
        </div>
      ) : null}

      {/* Table / states */}
      {isContextLoading || (activeModule && isQuestionsLoading) ? (
        <div
          className="flex min-h-52 items-center justify-center rounded-xl border border-divider bg-study-paper text-sm text-muted-text"
          role="status"
        >
          Loading content review…
        </div>
      ) : isContextError || isQuestionsError ? (
        <div className="flex min-h-52 flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-study-paper p-6 text-center">
          <p className="font-semibold">Content could not be loaded.</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void refetchContext();
              void refetchQuestions();
            }}
          >
            Try again
          </Button>
        </div>
      ) : !activeProgram || !activeModule ? (
        <div className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-study-paper px-6 py-12 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-quiet-mist text-soft-moss">
            <FileText aria-hidden="true" className="size-5" />
          </div>
          <div>
            <p className="font-semibold">No module selected</p>
            <p className="mt-1 text-sm text-muted-text">
              Create a program and add at least one module in Programs first.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href={routes.adminPrograms}>Go to programs</Link>
          </Button>
        </div>
      ) : questions.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-divider bg-study-paper">
          <Table className="min-w-[42rem]">
            <caption className="sr-only">
              Questions in {activeModule.title}
            </caption>
            <TableHeader>
              <TableRow className="bg-quiet-mist/70 hover:bg-quiet-mist/70">
                <TableHead className="w-[44%] px-5 py-3.5 text-xs font-semibold text-muted-text">
                  Question
                </TableHead>
                <TableHead className="w-[26%] px-4 py-3.5 text-xs font-semibold text-muted-text">
                  Topic / type
                </TableHead>
                <TableHead className="w-[18%] px-4 py-3.5 text-xs font-semibold text-muted-text">
                  Status
                </TableHead>
                <TableHead className="px-4 py-3.5 text-xs font-semibold text-muted-text">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {questions.map((question) => {
                const paddedNumber = String(question.sourceNumber).padStart(
                  2,
                  "0",
                );
                const previewText = stripMarkdownPreview(question.bodyMd);
                const typeTags = [question.topic];
                if (question.hasSharedStimulus) {
                  typeTags.push(
                    question.stimulusType === "table"
                      ? "shared table"
                      : "shared passage",
                  );
                }
                if (question.lessonType === "quiz") {
                  typeTags.push("quiz");
                }

                return (
                  <TableRow
                    key={question.id}
                    className="hover:bg-quiet-mist/35"
                  >
                    <TableCell className="whitespace-normal px-5 py-4 font-semibold text-exam-ink">
                      {question.sourceLabel} {paddedNumber} · {previewText}
                    </TableCell>
                    <TableCell className="whitespace-normal px-4 py-4 text-exam-ink">
                      {typeTags.join(" · ")}
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      <StatusBadge status={question.status} />
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      <Button
                        variant="ghost"
                        asChild
                        className="h-auto px-0 py-1 font-normal text-foreground hover:bg-transparent hover:underline"
                      >
                        <Link href={routes.adminQuestionEdit(question.id)}>
                          Edit
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-study-paper px-6 py-12 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-quiet-mist text-soft-moss">
            <FileText aria-hidden="true" className="size-5" />
          </div>
          <div>
            <p className="font-semibold">
              {statusFilter !== "all" || search
                ? "No questions match those filters"
                : "No questions in this module yet"}
            </p>
            <p className="mt-1 text-sm text-muted-text">
              {statusFilter !== "all" || search
                ? "Try clearing the search or switching status filters."
                : "Add the first question to start reviewing and previewing this module."}
            </p>
          </div>
          <Button asChild className="mt-1 gap-1.5 font-semibold">
            <Link href={routes.adminQuestionNew(activeModule.id)}>
              <Plus aria-hidden="true" className="size-4" />
              New question
            </Link>
          </Button>
        </div>
      )}

      {/* Module publish readiness card */}
      {activeModule ? (
        <section
          aria-label="Module publication status"
          className="mt-6 rounded-xl border border-divider/60 bg-quiet-mist p-6"
        >
          {currentModuleStatus === "published" ? (
            <>
              <h2 className="font-heading text-xl font-bold text-exam-ink">
                Published module
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-text">
                This module is live for students (once its parent program is
                published). You can still edit questions or move it back to
                draft.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  isPending={setModuleStatus.isPending}
                  onClick={() =>
                    setModuleStatus.mutate({
                      id: activeModule.id,
                      status: "draft",
                    })
                  }
                  className="h-11 border-divider bg-study-paper px-5 font-semibold"
                >
                  {setModuleStatus.isPending
                    ? "Updating…"
                    : "Move module to draft"}
                </Button>
              </div>
            </>
          ) : (
            <>
              <h2 className="font-heading text-xl font-bold text-exam-ink">
                Draft module
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-text">
                Check flagged answers and explanations before publishing. An
                admin can preview the full sequence while the module is still a
                draft.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant={canPublishModule ? "default" : "outline"}
                  disabled={!canPublishModule}
                  isPending={setModuleStatus.isPending}
                  onClick={() =>
                    setModuleStatus.mutate({
                      id: activeModule.id,
                      status: "published",
                    })
                  }
                  className={
                    canPublishModule
                      ? "h-11 px-5 font-semibold"
                      : "h-11 border-divider bg-study-paper px-5 font-semibold text-muted-text"
                  }
                >
                  {setModuleStatus.isPending ? "Publishing…" : "Publish module"}
                </Button>
              </div>
              {counts.total === 0 ? (
                <p className="mt-2.5 text-xs text-muted-text">
                  Add at least one question before publishing.
                </p>
              ) : counts.needsReview > 0 ? (
                <p className="mt-2.5 text-xs text-muted-text">
                  Unavailable until the review flags are cleared (
                  {counts.needsReview} remaining).
                </p>
              ) : null}
            </>
          )}
        </section>
      ) : null}
    </div>
  );
}
