import type { Metadata } from "next";
import { StudentDashboard } from "@/modules/learning/components/student-dashboard";

export const metadata: Metadata = {
  title: "My programs",
  description:
    "Continue your Matric preparation, follow lesson progress, and join English and Aptitude programs.",
};

export default function DashboardPage() {
  return <StudentDashboard />;
}
