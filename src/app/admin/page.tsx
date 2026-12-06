import type { Metadata } from "next";
import { routes } from "@/lib/routes";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description:
    "Manage users, programs, and learning content for Lematric's Matric UEE preparation platform.",
};

export default function AdminPage() {
  redirect(routes.adminUsers);
}
