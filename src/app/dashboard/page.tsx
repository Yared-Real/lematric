import type { Metadata } from "next";
import { UserButton } from "@/modules/auth/components/user-button";

export const metadata: Metadata = {
  title: "Student Dashboard",
  description:
    "Continue your Matric preparation, track lesson progress, and pick up where you left off in your UEE programs.",
};

export default function DashboardPage() {
  return (
    <main className="flex min-h-screen justify-end p-6">
      <UserButton />
    </main>
  );
}
