import type { Metadata } from "next";
import { ProgramsPage } from "@/modules/programs/components/programs-page";

export const metadata: Metadata = {
  title: "Programs",
  description:
    "Organize Lematric courses, paper years, modules, lessons, and publication status.",
};

export default function AdminProgramsPage() {
  return <ProgramsPage />;
}
