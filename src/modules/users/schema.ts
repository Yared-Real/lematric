import type { User, UserRole } from "@/config";

export type AdminUserSummary = Pick<
  User,
  "id" | "name" | "email" | "role" | "createdAt"
>;

export type UserRoleFilter = "all" | UserRole;

export const userRoleFilterOptions: {
  label: string;
  value: UserRoleFilter;
}[] = [
  { label: "All roles", value: "all" },
  { label: "Students", value: "student" },
  { label: "Admins", value: "admin" },
];
