import type { Metadata } from "next";
import { NewQuestionPage } from "@/modules/content-review/components/new-question-page";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "New Question",
  description:
    "Create a new Markdown and LaTeX multiple-choice question with a live student preview.",
};

export default function AdminNewQuestionPage() {
  return (
    <Suspense>
      <NewQuestionPage />
    </Suspense>
  );
}
