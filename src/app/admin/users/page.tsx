import type { Metadata } from "next";
import { UsersPage } from "@/modules/users/components/users-page";

export const metadata: Metadata = {
  title: "Users",
  description:
    "Find Lematric students and admins, filter accounts by role, and view account details.",
};

export default function AdminUsersPage() {
  return <UsersPage />;
}
