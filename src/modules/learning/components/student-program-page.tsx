"use client";

import Button from "@/components/custom/custom-button";
import { routes } from "@/lib/routes";
import type { AppRouter } from "@/config";
import {
  useLearningMutations,
  useStudentProgram,
} from "@/modules/learning/hooks";
import type { inferRouterOutputs } from "@trpc/server";
import { ArrowRight, Check, ChevronRight, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { StudentHeader } from "./student-header";

type StudentProgram = inferRouterOutputs<AppRouter>["learning"]["getProgram"];

function ProgressBar({ value }: { value: number }) {
  return (
    <div
      className="h-1.5 w-full overflow-hidden rounded-full bg-divider"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-label={`${value}% complete`}
    >
      <div
        className="h-full rounded-full bg-soft-moss"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

function LoadingPage() {
  return (
    <div className="min-h-screen bg-study-paper">
      <StudentHeader backHref="/dashboard" />
      <main className="mx-auto max-w-2xl space-y-4 px-5 py-8">
        <div className="h-12 animate-pulse rounded bg-quiet-mist" />
        <div className="h-32 animate-pulse rounded-xl bg-quiet-mist" />
        <div className="h-64 animate-pulse rounded-xl bg-quiet-mist" />
      </main>
    </div>
  );
}

export function StudentProgramPage({ programId }: { programId: string }) {
  const {
    data: program,
    isLoading,
    isError,
    refetch,
  } = useStudentProgram(programId);
  const { joinProgram } = useLearningMutations();
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  if (isLoading) return <LoadingPage />;

  if (isError || !program) {
    return (
      <div className="min-h-screen bg-study-paper">
        <StudentHeader backHref="/dashboard" />
        <main className="mx-auto max-w-2xl px-5 py-12 text-center">
          <h1 className="text-2xl">This program could not be opened.</h1>
          <p className="mt-2 text-muted-text">
            It may be unavailable or your connection may have dropped.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard">My programs</Link>
            </Button>
            <Button onClick={() => refetch()}>Try again</Button>
          </div>
        </main>
      </div>
    );
  }

  const allLessons = program.modules.flatMap((module) => module.lessons);
  const studyTopics = [
    ...new Set(
      allLessons
        .filter((lesson) => lesson.type !== "quiz")
        .map((lesson) => lesson.title),
    ),
  ].slice(0, 6);
  const firstYear = program.modules[0]?.year;
  const lastYear = program.modules.at(-1)?.year;
  const activeModule =
    program.modules.find((module) => module.id === expandedModuleId) ??
    program.modules.find(
      (module) => module.unlocked && module.status !== "completed",
    ) ??
    program.modules.find((module) => module.unlocked) ??
    program.modules[0];
  const continueLesson = program.continueLesson
    ? allLessons.find((lesson) => lesson.id === program.continueLesson?.id)
    : null;

  async function handleJoin() {
    setActionError("");
    try {
      await joinProgram.mutateAsync({ id: program.id });
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not join this program.",
      );
    }
  }

  if (!program.enrollment) {
    return (
      <div className="min-h-screen bg-study-paper">
        <StudentHeader backHref="/dashboard" backLabel="My programs" />
        <main className="mx-auto max-w-2xl px-5 pb-10 pt-6 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-soft-moss">
            {program.title.split(" ")[0]} / Program
          </p>
          <h1 className="mt-2 max-w-xl text-3xl leading-[1.08] sm:text-4xl">
            {program.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-text">
            {program.description ||
              "Build your skills with questions from real Matric papers and clear explanations that show you why."}
          </p>

          <section className="mt-5 rounded-xl bg-quiet-mist p-4 sm:p-5">
            <h2 className="text-lg">At a glance</h2>
            <p className="mt-2 text-base">
              {program.modules.length}{" "}
              {program.modules.length === 1 ? "module" : "modules"}
              {firstYear
                ? ` · ${firstYear}${lastYear && lastYear !== firstYear ? `–${lastYear}` : ""} UEE`
                : ""}
            </p>
            <p className="text-base">
              Practice lessons and a quiz in each module
            </p>
          </section>

          <section className="mt-5">
            <h2 className="text-xl">What you’ll study</h2>
            {studyTopics.length ? (
              <ol className="mt-3 space-y-2.5">
                {studyTopics.map((topic, index) => (
                  <li
                    key={topic}
                    className="flex items-center gap-3 rounded-lg border border-divider px-3 py-2.5 font-semibold"
                  >
                    <span className="font-heading text-sm text-soft-moss">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-2 text-sm text-muted-text">
                Lessons will appear here as they are published.
              </p>
            )}
          </section>

          <p className="mt-5 text-base leading-relaxed text-muted-text">
            Finish every lesson and its quiz to unlock the next module. There’s
            no pass mark to unlock it.
          </p>
          {program.isSample ? (
            <p className="mt-2 text-xs text-muted-text">
              This sample set is available in development and staging.
            </p>
          ) : null}
          {actionError ? (
            <p
              role="alert"
              className="mt-3 text-sm font-semibold text-destructive"
            >
              {actionError}
            </p>
          ) : null}
          <Button
            className="mt-5 h-12 w-full text-base"
            onClick={handleJoin}
            isPending={joinProgram.isPending}
          >
            {joinProgram.isPending
              ? "Joining…"
              : `Join ${program.title.includes("English") ? "English" : program.title.includes("Aptitude") ? "Aptitude" : "program"} program`}
          </Button>
        </main>
      </div>
    );
  }

  if (program.isComplete) {
    return <CompletedProgram program={program} />;
  }

  const activeLesson = continueLesson;

  return (
    <div className="min-h-screen bg-study-paper">
      <StudentHeader backHref="/dashboard" backLabel="My programs" />
      <main className="mx-auto max-w-2xl px-5 pb-12 pt-6 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-soft-moss sr-only">
          Program / Current attempt
        </p>
        <h1 className="mt-2 text-3xl leading-[1.08] sm:text-4xl">
          {program.title}
        </h1>
        <div className="mt-3">
          <ProgressBar value={program.progressPercent} />
          <p className="mt-2 text-sm font-semibold text-soft-moss">
            {program.progressPercent}% complete
          </p>
        </div>

        <section aria-label="Program modules" className="mt-3 space-y-3">
          {program.modules.map((module) => {
            const isExpanded = activeModule?.id === module.id;
            const completed = module.status === "completed";
            return (
              <article
                key={module.id}
                className={`overflow-hidden rounded-xl border border-divider ${isExpanded ? "bg-quiet-mist" : "bg-study-paper"}`}
              >
                <button
                  type="button"
                  disabled={!module.unlocked}
                  onClick={() =>
                    module.unlocked &&
                    setExpandedModuleId(isExpanded ? null : module.id)
                  }
                  className="flex min-h-14 w-full items-center justify-between gap-3 px-3 text-left disabled:cursor-not-allowed disabled:opacity-80 sm:px-4"
                  aria-expanded={isExpanded}
                >
                  <span className="font-heading text-lg font-bold">
                    {module.title}
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-sm font-semibold text-muted-text">
                    {completed
                      ? "Complete"
                      : module.unlocked
                        ? "Unlocked"
                        : "Locked"}
                    {completed ? (
                      <Check
                        aria-hidden="true"
                        className="size-4 text-soft-moss"
                      />
                    ) : null}
                    {!module.unlocked ? (
                      <LockKeyhole aria-hidden="true" className="size-4" />
                    ) : null}
                    {module.unlocked && !completed ? (
                      <ChevronRight
                        aria-hidden="true"
                        className={`size-4 transition-transform ${isExpanded ? "rotate-90" : ""}`}
                      />
                    ) : null}
                  </span>
                </button>

                {isExpanded ? (
                  <div className="px-3 pb-3 sm:px-4">
                    <ProgressBar
                      value={
                        module.lessonCount
                          ? Math.round(
                              (module.completedLessonCount /
                                module.lessonCount) *
                                100,
                            )
                          : 0
                      }
                    />
                    <p className="mt-2 text-sm font-semibold text-soft-moss">
                      {module.completedLessonCount} of {module.lessonCount}{" "}
                      lessons complete
                    </p>
                    <div className="mt-1 divide-y divide-divider/80">
                      {module.lessons.map((lesson) => {
                        const done = lesson.status === "completed";
                        const href = routes.studentLesson(lesson.id);
                        return (
                          <Link
                            key={lesson.id}
                            href={href}
                            aria-disabled={!lesson.questionCount}
                            onClick={(event) =>
                              !lesson.questionCount && event.preventDefault()
                            }
                            className={`flex min-h-9 items-center justify-between gap-3 px-1 py-1.5 text-sm font-semibold ${lesson.questionCount ? "hover:text-soft-moss" : "cursor-not-allowed opacity-60"}`}
                          >
                            <span className="truncate">{lesson.title}</span>
                            <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-soft-moss">
                              {done
                                ? "Done"
                                : lesson.type === "quiz"
                                  ? "Quiz"
                                  : lesson.answeredCount > 0
                                    ? `${lesson.answeredCount} of ${lesson.questionCount}`
                                    : "Start"}
                              {done ? (
                                <Check aria-hidden="true" className="size-4" />
                              ) : (
                                <ChevronRight
                                  aria-hidden="true"
                                  className="size-4"
                                />
                              )}
                            </span>
                          </Link>
                        );
                      })}
                      {module.lessons.length === 0 ? (
                        <p className="py-3 text-sm text-muted-text">
                          No lessons are available yet.
                        </p>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </section>

        {activeLesson ? (
          <Button asChild className="mt-4 h-12 w-full text-base">
            <Link href={routes.studentLesson(activeLesson.id)}>
              {activeLesson.status === "not_started"
                ? `Start ${activeLesson.title.toLowerCase()}`
                : `Continue ${activeLesson.title.toLowerCase()}`}
              <ArrowRight aria-hidden="true" className="ml-1 size-4" />
            </Link>
          </Button>
        ) : null}
        <Button
          variant="outline"
          asChild
          className="mt-3 h-12 w-full text-base"
        >
          <Link href={routes.studentRetake(program.id)}>Retake program</Link>
        </Button>
      </main>
    </div>
  );
}

function CompletedProgram({ program }: { program: StudentProgram }) {
  return (
    <div className="min-h-screen bg-study-paper">
      <StudentHeader backHref="/dashboard" backLabel="My programs" />
      <main className="mx-auto max-w-2xl px-5 pb-12 pt-6 sm:px-8">
        <section className="rounded-xl bg-exam-ink p-5 text-study-paper sm:p-6">
          <div className="text-4xl font-bold text-step-lime" aria-hidden="true">
            L.
          </div>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-step-lime">
            All {program.modules.length} modules complete
          </p>
          <h1 className="mt-2 text-3xl leading-tight sm:text-4xl">
            Program complete.
          </h1>
          <p className="mt-2 font-semibold">{program.title}</p>
        </section>

        <section className="mt-4 rounded-xl bg-quiet-mist p-4 sm:p-5">
          <h2 className="text-xl">Your paper years</h2>
          <div className="mt-2">
            <ProgressBar value={100} />
          </div>
          <ul className="mt-2 divide-y divide-divider/80">
            {program.modules.map((module) => (
              <li
                key={module.id}
                className="flex min-h-10 items-center justify-between gap-3 text-sm font-semibold"
              >
                <span>{module.title}</span>
                <span className="flex items-center gap-2 text-soft-moss">
                  Complete <Check aria-hidden="true" className="size-4" />
                </span>
              </li>
            ))}
          </ul>
        </section>

        <Button asChild className="mt-4 h-12 w-full text-base">
          <Link href="/dashboard">Back to my programs</Link>
        </Button>
        <Button
          variant="outline"
          asChild
          className="mt-3 h-12 w-full text-base"
        >
          <Link href={routes.studentRetake(program.id)}>Retake program</Link>
        </Button>
      </main>
    </div>
  );
}
