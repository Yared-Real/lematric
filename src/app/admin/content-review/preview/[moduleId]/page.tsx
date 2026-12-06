import type { Metadata } from "next";
import { ModulePreviewPage } from "@/modules/content-review/components/module-preview-page";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Module Preview",
  description:
    "Preview a module's full lesson and quiz sequence as a student without module locks.",
};

type AdminModulePreviewPageProps = {
  params: Promise<{ moduleId: string }>;
};

async function ModulePreviewContent({ params }: AdminModulePreviewPageProps) {
  const { moduleId } = await params;
  return <ModulePreviewPage moduleId={moduleId} />;
}

export default function AdminModulePreviewPage({
  params,
}: AdminModulePreviewPageProps) {
  return (
    <Suspense>
      <ModulePreviewContent params={params} />
    </Suspense>
  );
}
