import type { Metadata } from "next";
import { RetakeConfirmation } from "@/modules/learning/components/retake-confirmation";

export const metadata: Metadata = {
  title: "Retake program",
  description:
    "Start a fresh attempt while keeping the history and progress from earlier attempts.",
};

export default async function RetakePage({
  params,
}: {
  params: Promise<{ programId: string }>;
}) {
  const { programId } = await params;
  return <RetakeConfirmation programId={programId} />;
}
