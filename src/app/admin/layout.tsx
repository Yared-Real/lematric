import type { Metadata } from "next";
import { AdminShell } from "@/modules/admin/components/admin-shell";

export const metadata: Metadata = {
  title: {
    default: "Admin workspace",
    template: "%s | Admin",
  },
  description:
    "Manage Lematric users, programs, and learning content from the admin workspace.",
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <AdminShell>{children}</AdminShell>;
}
