import type { Metadata } from "next";
import { EditQuestionPage } from "@/modules/content-review/components/edit-question-page";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Edit Question",
  description:
    "Review the source, edit Markdown + LaTeX content and explanations, clear flags, and preview the student view.",
};

type AdminEditQuestionPageProps = {
  params: Promise<{ questionId: string }>;
};

async function EditQuestionContent({ params }: AdminEditQuestionPageProps) {
  const { questionId } = await params;
  return <EditQuestionPage questionId={questionId} />;
}

export default function AdminEditQuestionPage({
  params,
}: AdminEditQuestionPageProps) {
  return (
    <Suspense>
      <EditQuestionContent params={params} />
    </Suspense>
  );
}
