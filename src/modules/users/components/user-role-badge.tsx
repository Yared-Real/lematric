import type { UserRole } from "@/config";

export function UserRoleBadge({ role }: { role: UserRole }) {
  return (
    <span className="inline-flex min-h-8 items-center rounded-md bg-quiet-mist px-2.5 text-sm font-semibold text-soft-moss">
      {role === "admin" ? "Admin" : "Student"}
    </span>
  );
}
