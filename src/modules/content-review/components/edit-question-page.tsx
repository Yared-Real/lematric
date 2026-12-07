"use client";

import Button from "@/components/custom/custom-button";
import { routes } from "@/lib/routes";
import Link from "next/link";
import { useQuestionEditor } from "../hooks";
import { QuestionEditorForm } from "./question-editor-form";

type EditQuestionPageProps = {
  questionId: string;
};

export function EditQuestionPage({ questionId }: EditQuestionPageProps) {
  const { data, isLoading, isError, refetch } = useQuestionEditor(questionId);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-5 py-7 md:px-8 md:py-8">
        <div
          className="flex min-h-64 items-center justify-center rounded-xl border border-divider bg-study-paper text-sm text-muted-text"
          role="status"
        >
          Loading question editor…
        </div>
      </div>
    );
  }

  if (isError || !data || !data.module) {
    return (
      <div className="mx-auto w-full max-w-7xl px-5 py-7 md:px-8 md:py-8">
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-study-paper p-6 text-center">
          <p className="font-semibold">Question could not be loaded.</p>
          <p className="text-sm text-muted-text">
            It may have been deleted or your session expired.
          </p>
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
      key={data.question.id}
      mode="edit"
      moduleInfo={data.module}
      lessons={data.lessons}
      groups={data.groups}
      initialQuestion={data.question}
      navigation={data.navigation}
    />
  );
}
