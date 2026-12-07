"use client";

import Button from "@/components/custom/custom-button";
import { routes } from "@/lib/routes";
import { useLearningMutations, useStudentProgram } from "@/modules/learning/hooks";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function RetakeConfirmation({ programId }: { programId: string }) {
  const { data: program, isLoading, isError } = useStudentProgram(programId);
  const { retakeProgram } = useLearningMutations();
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");

  async function startNewAttempt() {
    if (!program) return;
    setErrorMessage("");
    try {
      await retakeProgram.mutateAsync({ id: program.id });
      router.push(routes.studentProgram(program.id));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not start a new attempt.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-quiet-mist">
      <header className="border-b border-divider bg-study-paper">
        <div className="mx-auto flex h-[60px] max-w-5xl items-center px-5">
          <Button variant="ghost" asChild className="-ml-2 h-10 gap-2 px-2 text-base font-semibold">
            <Link href={routes.studentProgram(programId)}>
              <ArrowLeft aria-hidden="true" className="size-4" />
              Program details
            </Link>
          </Button>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-10">
        {isLoading ? (
          <div className="h-80 w-full max-w-lg animate-pulse rounded-xl bg-study-paper" />
        ) : (
          <section className="w-full max-w-lg rounded-xl border border-divider bg-study-paper p-5 sm:p-6">
            <span className="inline-flex rounded-md bg-quiet-mist px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-soft-moss">
              Fresh attempt
            </span>
            <h1 className="mt-4 text-3xl leading-tight sm:text-4xl">Retake this program?</h1>
            {isError || !program ? (
              <p className="mt-3 text-base leading-relaxed text-muted-text">
                This program is unavailable. Return to your programs and open it again.
              </p>
            ) : !program.enrollment ? (
              <p className="mt-3 text-base leading-relaxed text-muted-text">
                You have not joined this program yet. Join it first to start an attempt.
              </p>
            ) : (
              <>
                <p className="mt-3 text-base leading-relaxed">
                  Start {program.title} again from the first module. The later modules will lock again for this attempt.
                </p>
                <p className="mt-4 text-base leading-relaxed text-muted-text">
                  Your previous progress and attempt history will be kept.
                </p>
              </>
            )}
            {errorMessage ? <p role="alert" className="mt-3 text-sm font-semibold text-destructive">{errorMessage}</p> : null}
            <Button
              className="mt-4 h-12 w-full text-base"
              disabled={!program || !program.enrollment}
              isPending={retakeProgram.isPending}
              onClick={startNewAttempt}
            >
              {retakeProgram.isPending ? "Starting…" : "Start new attempt"}
            </Button>
            <Button variant="outline" asChild className="mt-3 h-12 w-full text-base">
              <Link href={routes.studentProgram(programId)}>Cancel</Link>
            </Button>
          </section>
        )}
      </main>
    </div>
  );
}
