import type { Metadata } from "next";
import { ProfilePage } from "@/modules/auth/components/profile-page";

export const metadata: Metadata = {
  title: "Account settings",
  description: "Update the name shown in Lematric and manage your session.",
};

export default function Page() {
  return <ProfilePage />;
}
