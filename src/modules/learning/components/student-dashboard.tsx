"use client";

import Button from "@/components/custom/custom-button";
import { routes } from "@/lib/routes";
import { useStudentPrograms } from "@/modules/learning/hooks";
import { ArrowRight, BookOpen, CircleAlert } from "lucide-react";
import Link from "next/link";
import { StudentHeader } from "./student-header";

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
        className="h-full rounded-full bg-soft-moss transition-[width]"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

export function StudentDashboard() {
  const { data: programs, isLoading, isError, refetch } = useStudentPrograms();

  return (
    <div className="min-h-screen bg-study-paper">
      <StudentHeader />
      <main className="mx-auto w-full max-w-5xl px-5 pb-14 pt-6 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wide text-soft-moss sr-only">
            Your study space
          </p>
          <h1 className="mt-1 text-3xl leading-tight sm:text-4xl">
            My programs
          </h1>
          <p className="mt-2 max-w-lg text-base text-muted-text">
            Pick up where you left off or start a new program.
          </p>
        </div>

        {isLoading ? (
          <div className="mt-7 grid gap-3" aria-label="Loading programs">
            <div className="h-56 animate-pulse rounded-xl bg-quiet-mist" />
            <div className="h-36 animate-pulse rounded-xl bg-quiet-mist" />
          </div>
        ) : isError ? (
          <div className="mt-8 rounded-xl border border-divider bg-quiet-mist p-5">
            <div className="flex items-start gap-3">
              <CircleAlert className="mt-0.5 size-5 text-soft-moss" />
              <div>
                <p className="font-semibold">
                  Your programs could not be loaded.
                </p>
                <p className="mt-1 text-sm text-muted-text">
                  Check your connection and try again.
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => refetch()}
                >
                  Try again
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-7 grid gap-9 lg:grid-cols-[1.1fr_0.9fr]">
            <section>
              <h2 className="mb-3 text-xl">Continue programs</h2>
              <div className="grid gap-3">
                {(programs ?? [])
                  .filter((program) => program.enrollment)
                  .map((program) => {
                    const resumeModule = program.modules.find((module) =>
                      module.lessons.some(
                        (lesson) => lesson.id === program.continueLesson?.id,
                      ),
                    );
                    const resumeLesson = resumeModule?.lessons.find(
                      (lesson) => lesson.id === program.continueLesson?.id,
                    );
                    const complete = program.isComplete;
                    const href = program.continueLesson
                      ? routes.studentLesson(program.continueLesson.id)
                      : routes.studentProgram(program.id);

                    return (
                      <article
                        key={program.id}
                        className="rounded-xl bg-quiet-mist p-5 sm:p-6"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-semibold uppercase text-soft-moss">
                            {complete ? "Complete" : "In progress"}
                          </span>
                          {program.isSample ? (
                            <span className="rounded-md bg-study-paper px-2 py-1 text-[11px] font-semibold text-muted-text">
                              Sample
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-3 text-xl sm:text-2xl">
                          {program.title}
                        </h3>
                        <p className="mt-1 text-sm text-muted-text">
                          {resumeModule?.year ?? program.modules[0]?.year ?? ""}{" "}
                          UEE
                          {resumeLesson ? ` · ${resumeLesson.topic}` : ""}
                        </p>
                        <div className="mt-3">
                          <ProgressBar value={program.progressPercent} />
                          <p className="mt-2 text-sm font-semibold text-soft-moss">
                            {program.progressPercent}% complete
                          </p>
                        </div>
                        <Button asChild className="mt-3 h-12 w-full text-base">
                          <Link href={href}>
                            {complete
                              ? "View completed program"
                              : resumeLesson
                                ? `Continue ${resumeLesson.topic.toLowerCase()}`
                                : "Continue program"}
                          </Link>
                        </Button>
                      </article>
                    );
                  })}
                {!(programs ?? []).some((program) => program.enrollment) ? (
                  <div className="rounded-xl border border-dashed border-divider p-5 text-sm text-muted-text">
                    <BookOpen className="mb-2 size-5 text-soft-moss" />
                    Your joined programs will appear here. Pick a program on the
                    right to get started.
                  </div>
                ) : null}
              </div>
            </section>

            <section>
              <h2 className="mb-3 text-xl">Join programs</h2>
              <div className="grid gap-3">
                {(programs ?? [])
                  .filter((program) => !program.enrollment)
                  .map((program) => {
                    const years = program.modules.map((module) => module.year);
                    const yearsText =
                      years.length > 1
                        ? `${Math.min(...years)}–${Math.max(...years)} UEE`
                        : years.length === 1
                          ? `${years[0]} UEE`
                          : "Practice lessons and quizzes";
                    return (
                      <article
                        key={program.id}
                        className="rounded-xl border border-divider p-5 sm:p-6"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="rounded-md bg-quiet-mist px-2.5 py-1 text-xs font-semibold text-soft-moss">
                            {program.modules.length}{" "}
                            {program.modules.length === 1
                              ? "module"
                              : "modules"}
                          </span>
                          {program.isSample ? (
                            <span className="text-xs font-semibold text-muted-text">
                              Sample set
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-3 text-xl leading-tight">
                          {program.title}
                        </h3>
                        <p className="mt-2 text-sm text-muted-text">
                          {program.description || yearsText}
                        </p>
                        <Button
                          variant="outline"
                          asChild
                          className="mt-3 h-12 w-full text-base"
                        >
                          <Link href={routes.studentProgram(program.id)}>
                            View{" "}
                            {program.title.includes("Aptitude")
                              ? "Aptitude"
                              : "program"}
                            <ArrowRight
                              aria-hidden="true"
                              className="ml-1 size-4"
                            />
                          </Link>
                        </Button>
                      </article>
                    );
                  })}
                {!(programs ?? []).some((program) => !program.enrollment) ? (
                  <div className="rounded-xl border border-divider bg-quiet-mist/60 p-5 text-sm text-muted-text">
                    You’re enrolled in every available program.
                  </div>
                ) : null}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
