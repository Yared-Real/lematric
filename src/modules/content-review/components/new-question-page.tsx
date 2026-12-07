"use client";

import Button from "@/components/custom/custom-button";
import { routes } from "@/lib/routes";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useModuleEditorContext } from "../hooks";
import { QuestionEditorForm } from "./question-editor-form";

export function NewQuestionPage() {
  const searchParams = useSearchParams();
  const moduleId = searchParams.get("moduleId") ?? "";
  const lessonId = searchParams.get("lessonId");

  const { data, isLoading, isError, refetch } =
    useModuleEditorContext(moduleId);

  if (!moduleId) {
    return (
      <div className="mx-auto w-full max-w-7xl px-5 py-7 md:px-8 md:py-8">
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-study-paper p-6 text-center">
          <p className="font-semibold">Select a module first</p>
          <p className="text-sm text-muted-text">
            Open Content review or a program module to create a question inside
            it.
          </p>
          <Button variant="outline" asChild>
            <Link href={routes.adminContentReview}>Go to content review</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-5 py-7 md:px-8 md:py-8">
        <div
          className="flex min-h-64 items-center justify-center rounded-xl border border-divider bg-study-paper text-sm text-muted-text"
          role="status"
        >
          Loading module context…
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto w-full max-w-7xl px-5 py-7 md:px-8 md:py-8">
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-study-paper p-6 text-center">
          <p className="font-semibold">Module could not be loaded.</p>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href={routes.adminContentReview}>
                Back to content review
              </Link>
            </Button>
            <Button type="button" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <QuestionEditorForm
      key={`${data.module.id}-${lessonId ?? "none"}`}
      mode="create"
      moduleInfo={data.module}
      lessons={data.lessons}
      groups={data.groups}
      initialLessonId={lessonId}
      defaultOrder={data.nextOrder}
      defaultSourceNumber={data.nextSourceNumber}
    />
  );
}
