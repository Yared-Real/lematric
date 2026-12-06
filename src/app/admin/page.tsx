import type { Metadata } from "next";
import { UserButton } from "@/modules/auth/components/user-button";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description:
    "Manage users, programs, and learning content for Lematric's Matric UEE preparation platform.",
};

export default function AdminPage() {
  return (
    <main className="flex min-h-screen justify-end p-6">
      <UserButton />
    </main>
  );
}
