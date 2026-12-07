import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { RetakeConfirmation } from "@/modules/learning/components/retake-confirmation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Retake program",
  description:
    "Start a fresh attempt while keeping the history and progress from earlier attempts.",
};

type RetakePageProps = {
  params: Promise<{ programId: string }>;
};

async function RetakePageContent({ params }: RetakePageProps) {
  const { programId } = await params;
  return <RetakeConfirmation programId={programId} />;
}

function RetakePageFallback() {
  return (
    <div className="flex min-h-screen flex-col bg-quiet-mist">
      <header className="border-b border-divider bg-study-paper">
        <div className="mx-auto flex h-[60px] max-w-5xl items-center px-5">
          <span className="text-base font-semibold">Retake program</span>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-10">
        <Card
          aria-busy="true"
          className="w-full max-w-lg gap-0 rounded-xl border border-divider bg-study-paper p-5 sm:p-6 ring-0"
          role="status"
        >
          <span className="inline-flex rounded-md bg-quiet-mist px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-soft-moss">
            Fresh attempt
          </span>
          <h1 className="mt-4 text-3xl leading-tight sm:text-4xl">Retake this program?</h1>
          <p className="mt-3 text-base leading-relaxed text-muted-text">
            Loading program details…
          </p>
          <div className="mt-4 h-12 animate-pulse rounded-md bg-quiet-mist" />
          <div className="mt-3 h-12 animate-pulse rounded-md bg-quiet-mist" />
        </Card>
      </main>
    </div>
  );
}

export default function RetakePage({ params }: RetakePageProps) {
  return (
    <Suspense fallback={<RetakePageFallback />}>
      <RetakePageContent params={params} />
    </Suspense>
  );
}
