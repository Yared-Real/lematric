import type { Metadata } from "next";
import { ContentReviewPage } from "@/modules/content-review/components/content-review-page";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Content Review",
  description:
    "Review draft questions, resolve review flags, preview modules, and publish content.",
};

export default function AdminContentReviewPage() {
  return (
    <Suspense>
      <ContentReviewPage />
    </Suspense>
  );
}
