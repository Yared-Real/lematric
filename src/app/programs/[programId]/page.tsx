import type { Metadata } from "next";
import { StudentProgramPage } from "@/modules/learning/components/student-program-page";
import { StudentHeader } from "@/modules/learning/components/student-header";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Program details",
  description:
    "Review the program modules, track your attempt, and continue your Matric lessons.",
};

type ProgramPageProps = {
  params: Promise<{ programId: string }>;
};

async function ProgramPageContent({ params }: ProgramPageProps) {
  const { programId } = await params;
  return <StudentProgramPage programId={programId} />;
}

function ProgramPageFallback() {
  return (
    <div className="min-h-screen bg-study-paper">
      <StudentHeader backHref="/dashboard" backLabel="My programs" />
      <main className="mx-auto max-w-2xl space-y-4 px-5 py-8">
        <div className="h-12 animate-pulse rounded bg-quiet-mist" />
        <div className="h-32 animate-pulse rounded-xl bg-quiet-mist" />
        <div className="h-64 animate-pulse rounded-xl bg-quiet-mist" />
      </main>
    </div>
  );
}

export default function ProgramPage({ params }: ProgramPageProps) {
  return (
    <Suspense fallback={<ProgramPageFallback />}>
      <ProgramPageContent params={params} />
    </Suspense>
  );
}
