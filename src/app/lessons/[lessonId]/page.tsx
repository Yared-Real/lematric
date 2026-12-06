import type { Metadata } from "next";
import { StudentLessonPage } from "@/modules/learning/components/student-lesson-page";
import { StudentHeader } from "@/modules/learning/components/student-header";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Lesson practice",
  description:
    "Answer Matric practice questions, read complete step-by-step explanations, and save lesson progress.",
};

type LessonPageProps = {
  params: Promise<{ lessonId: string }>;
};

async function LessonPageContent({ params }: LessonPageProps) {
  const { lessonId } = await params;
  return <StudentLessonPage lessonId={lessonId} />;
}

function LessonPageFallback() {
  return (
    <div className="min-h-screen bg-study-paper">
      <StudentHeader backHref="/dashboard" title="Loading lesson…" />
      <main className="mx-auto max-w-2xl space-y-4 px-5 py-8">
        <div className="h-20 animate-pulse rounded bg-quiet-mist" />
        <div className="h-72 animate-pulse rounded-xl bg-quiet-mist" />
      </main>
    </div>
  );
}

export default function LessonPage({ params }: LessonPageProps) {
  return (
    <Suspense fallback={<LessonPageFallback />}>
      <LessonPageContent params={params} />
    </Suspense>
  );
}
