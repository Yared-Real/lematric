import type { Metadata } from "next";
import { ProgramDetailPage } from "@/modules/programs/components/program-detail-page";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Manage Program",
  description:
    "Edit program details, manage paper-year modules and lessons, and publish reviewed modules.",
};

type AdminProgramDetailPageProps = {
  params: Promise<{ programId: string }>;
};

async function ProgramDetailContent({ params }: AdminProgramDetailPageProps) {
  const { programId } = await params;
  return <ProgramDetailPage programId={programId} />;
}

export default function AdminProgramDetailPage({
  params,
}: AdminProgramDetailPageProps) {
  return (
    <Suspense>
      <ProgramDetailContent params={params} />
    </Suspense>
  );
}
