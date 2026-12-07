"use client";

import { RichContent } from "@/components/custom/rich-content";
import { StatusBadge } from "@/components/custom/status-badge";
import { VideoEmbed } from "@/components/custom/video-embed";
import Button from "@/components/custom/custom-button";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileEdit,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useModulePreview } from "../hooks";
import { formatOptionLetter } from "../schema";

type ModulePreviewPageProps = {
  moduleId: string;
};

export function ModulePreviewPage({ moduleId }: ModulePreviewPageProps) {
  const { data, isLoading, isError, refetch } = useModulePreview(moduleId);

  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, string>
  >({});
  const [mobilePassageOpen, setMobilePassageOpen] = useState(false);

  const lessons = useMemo(() => data?.lessons ?? [], [data?.lessons]);
  const allQuestions = useMemo(() => data?.questions ?? [], [data?.questions]);
  const groups = useMemo(() => data?.groups ?? [], [data?.groups]);

  const activeLesson = useMemo(() => {
    if (lessons.length === 0) return null;
    if (selectedLessonId) {
      const found = lessons.find((l) => l.id === selectedLessonId);
      if (found) return found;
    }
    return lessons[0];
  }, [lessons, selectedLessonId]);

  const activeQuestions = useMemo(() => {
    if (!activeLesson) return allQuestions;
    return allQuestions.filter((q) => q.lessonId === activeLesson.id);
  }, [activeLesson, allQuestions]);

  const safeIndex = Math.min(
    questionIndex,
    Math.max(0, activeQuestions.length - 1),
  );
  const currentQuestion = activeQuestions[safeIndex] ?? null;

  const currentGroup = useMemo(() => {
    if (!currentQuestion?.groupId) return null;
    return groups.find((g) => g.id === currentQuestion.groupId) ?? null;
  }, [currentQuestion, groups]);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 py-7 md:px-8 md:py-8">
        <div
          className="flex min-h-64 items-center justify-center rounded-xl border border-divider bg-study-paper text-sm text-muted-text"
          role="status"
        >
          Loading module preview…
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 py-7 md:px-8 md:py-8">
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-study-paper p-6 text-center">
          <p className="font-semibold">Module preview could not be loaded.</p>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href={routes.adminContentReview}>Back to review</Link>
            </Button>
            <Button type="button" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const { module: mod } = data;
  const selectedOptionId = currentQuestion
    ? selectedAnswers[currentQuestion.id]
    : undefined;
  const hasAnswered = Boolean(selectedOptionId);
  const isCorrect =
    hasAnswered && selectedOptionId === currentQuestion?.correctOptionId;
  const correctOptionIndex = currentQuestion
    ? currentQuestion.options.findIndex(
        (opt) => opt.id === currentQuestion.correctOptionId,
      )
    : -1;
  const correctOption =
    correctOptionIndex >= 0 && currentQuestion
      ? currentQuestion.options[correctOptionIndex]
      : null;

  const progressPercent =
    activeQuestions.length > 0
      ? Math.round(((safeIndex + 1) / activeQuestions.length) * 100)
      : 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-7 md:px-8 md:py-8">
      {/* Top bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="-ml-2 gap-1.5 text-muted-text hover:text-exam-ink"
        >
          <Link
            href={`${routes.adminContentReview}?programId=${mod.programId}&moduleId=${mod.id}`}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to content review
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-quiet-mist px-2.5 py-1 text-xs font-semibold text-soft-moss">
            Admin preview · No student locks
          </span>
          <StatusBadge status={mod.status} />
        </div>
      </div>

      {/* Header */}
      <div className="mb-6">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-soft-moss">
          {mod.programTitle} · {mod.year}
        </p>
        <h1 className="text-3xl leading-tight md:text-4xl">{mod.title}</h1>
      </div>

      {/* Lesson selector strip */}
      {lessons.length > 0 ? (
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {lessons.map((lesson, idx) => {
            const isActive = activeLesson?.id === lesson.id;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => {
                  setSelectedLessonId(lesson.id);
                  setQuestionIndex(0);
                  setMobilePassageOpen(false);
                }}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors",
                  isActive
                    ? "border-soft-moss bg-soft-moss text-white"
                    : "border-divider bg-study-paper text-exam-ink hover:bg-quiet-mist/60",
                )}
              >
                <span>
                  {idx + 1}. {lesson.title}
                </span>
                {lesson.type === "quiz" ? (
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[11px]",
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-quiet-mist text-soft-moss",
                    )}
                  >
                    Quiz
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Question sequence area */}
      {!currentQuestion ? (
        <div className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-study-paper p-8 text-center">
          <BookOpen aria-hidden="true" className="size-7 text-soft-moss" />
          <p className="font-semibold">No questions in this lesson yet</p>
          <p className="text-sm text-muted-text">
            Assign questions to this lesson or add a new question to preview
            it.
          </p>
          <Button asChild className="font-semibold">
            <Link href={routes.adminQuestionNew(mod.id, activeLesson?.id)}>
              Add question
            </Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Progress bar (Divider track, Soft Moss fill) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-muted-text">
              <span>
                Question {safeIndex + 1} of {activeQuestions.length} ·{" "}
                {currentQuestion.topic} ({currentQuestion.difficulty})
              </span>
              <div className="flex items-center gap-2">
                <StatusBadge status={currentQuestion.status} />
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  asChild
                  className="gap-1 text-xs"
                >
                  <Link href={routes.adminQuestionEdit(currentQuestion.id)}>
                    <FileEdit aria-hidden="true" className="size-3" />
                    Edit
                  </Link>
                </Button>
              </div>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-divider"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-soft-moss transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Mobile collapsible pinned passage panel */}
          {currentGroup ? (
            <div className="rounded-xl border border-divider bg-study-paper lg:hidden">
              <button
                type="button"
                onClick={() => setMobilePassageOpen((prev) => !prev)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-soft-moss"
              >
                <span>Passage / shared stimulus</span>
                {mobilePassageOpen ? (
                  <ChevronUp aria-hidden="true" className="size-4" />
                ) : (
                  <ChevronDown aria-hidden="true" className="size-4" />
                )}
              </button>
              {mobilePassageOpen ? (
                <div className="border-t border-divider px-4 py-4">
                  <RichContent content={currentGroup.stimulusMd} />
                </div>
              ) : null}
            </div>
          ) : null}

          <div
            className={cn(
              "grid items-start gap-6",
              currentGroup ? "lg:grid-cols-[0.95fr_1.05fr]" : "max-w-3xl",
            )}
          >
            {/* Desktop side-by-side shared stimulus */}
            {currentGroup ? (
              <section className="hidden rounded-2xl border border-divider bg-study-paper p-6 lg:block">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-soft-moss">
                  Shared stimulus
                </p>
                <RichContent content={currentGroup.stimulusMd} />
              </section>
            ) : null}

            {/* Question & explanation card */}
            <section className="space-y-5 rounded-2xl border border-divider bg-study-paper p-5 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md bg-quiet-mist px-2.5 py-1 text-xs font-semibold text-soft-moss">
                  {currentQuestion.sourceLabel} · #{currentQuestion.sourceNumber}
                </span>
                {hasAnswered ? (
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedAnswers((prev) => {
                        const next = { ...prev };
                        delete next[currentQuestion.id];
                        return next;
                      })
                    }
                    className="text-xs font-semibold text-soft-moss underline underline-offset-2"
                  >
                    Reset choice
                  </button>
                ) : null}
              </div>

              <RichContent content={currentQuestion.bodyMd} />

              <div className="space-y-2.5">
                {currentQuestion.options.map((option, index) => {
                  const letter = formatOptionLetter(index);
                  const isSelected = selectedOptionId === option.id;
                  const isOptionCorrect =
                    option.id === currentQuestion.correctOptionId;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() =>
                        setSelectedAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.id]: option.id,
                        }))
                      }
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors",
                        !hasAnswered &&
                          "border-divider bg-study-paper hover:border-soft-moss",
                        hasAnswered &&
                          isOptionCorrect &&
                          "border-2 border-soft-moss bg-quiet-mist/60 font-semibold",
                        hasAnswered &&
                          isSelected &&
                          !isOptionCorrect &&
                          "border-2 border-destructive bg-destructive/5",
                        hasAnswered &&
                          !isSelected &&
                          !isOptionCorrect &&
                          "border-divider bg-study-paper opacity-75",
                      )}
                    >
                      <div className="flex min-w-0 items-baseline gap-3">
                        <span className="font-heading text-sm font-bold text-exam-ink">
                          {letter}
                        </span>
                        <RichContent
                          content={option.text_md}
                          variant="choice"
                        />
                      </div>

                      {hasAnswered && isOptionCorrect ? (
                        <Check
                          aria-hidden="true"
                          className="size-4 shrink-0 text-soft-moss"
                        />
                      ) : hasAnswered && isSelected && !isOptionCorrect ? (
                        <X
                          aria-hidden="true"
                          className="size-4 shrink-0 text-destructive"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {/* Explanation panel (Quiet Mist, shown after answering) */}
              {hasAnswered ? (
                <div className="space-y-3 rounded-xl bg-quiet-mist p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    {isCorrect ? (
                      <>
                        <Check
                          aria-hidden="true"
                          className="size-4 text-soft-moss"
                        />
                        <span className="text-soft-moss">Correct</span>
                      </>
                    ) : (
                      <>
                        <X
                          aria-hidden="true"
                          className="size-4 text-destructive"
                        />
                        <span className="text-destructive">
                          Not quite · Answer:{" "}
                          {correctOptionIndex >= 0
                            ? `${formatOptionLetter(correctOptionIndex)}. `
                            : ""}
                        </span>
                        {correctOption ? (
                          <RichContent
                            content={correctOption.text_md}
                            variant="choice"
                          />
                        ) : null}
                      </>
                    )}
                  </div>

                  {currentQuestion.explanationMd.trim() ? (
                    <RichContent
                      content={currentQuestion.explanationMd}
                      variant="compact"
                    />
                  ) : (
                    <p className="text-sm italic text-muted-text">
                      No explanation written yet.
                    </p>
                  )}

                  {currentQuestion.videoUrl ? (
                    <VideoEmbed
                      url={currentQuestion.videoUrl}
                      className="pt-1"
                    />
                  ) : null}
                </div>
              ) : null}

              {/* Previous / Next */}
              <div className="flex items-center justify-between gap-3 border-t border-divider pt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={safeIndex === 0}
                  onClick={() => {
                    setQuestionIndex((i) => Math.max(0, i - 1));
                    setMobilePassageOpen(false);
                  }}
                  className="h-11 gap-1.5 px-4"
                >
                  <ChevronLeft aria-hidden="true" className="size-4" />
                  Previous
                </Button>

                <Button
                  type="button"
                  disabled={safeIndex >= activeQuestions.length - 1}
                  onClick={() => {
                    setQuestionIndex((i) =>
                      Math.min(activeQuestions.length - 1, i + 1),
                    );
                    setMobilePassageOpen(false);
                  }}
                  className="h-11 gap-1.5 px-5 font-semibold"
                >
                  Next question
                  <ChevronRight aria-hidden="true" className="size-4" />
                </Button>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
