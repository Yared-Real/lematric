"use client";

import DialogWrapper, {
  DialogFooterWrapper,
} from "@/components/custom/dialog-wrapper";
import type { AdminUserSummary } from "../schema";
import { UserRoleBadge } from "./user-role-badge";

type UserDetailsDialogProps = {
  user: AdminUserSummary | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function formatJoinedDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

export function UserDetailsDialog({
  user,
  open,
  onOpenChange,
}: UserDetailsDialogProps) {
  return (
    <DialogWrapper
      open={open}
      onOpenChange={onOpenChange}
      title="User details"
      description={
        user
          ? `Account information for ${user.name?.trim() || user.email}.`
          : "User account details."
      }
      className="sm:max-w-lg"
      bodyClassName="p-0"
    >
      {user ? (
        <div className="flex flex-col">
          <div className="flex flex-col gap-5 px-6 py-5">
            <div className="grid gap-4 rounded-xl border border-divider bg-quiet-mist/60 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {user.name?.trim() || "Name unavailable"}
                </p>
                <p className="mt-1 break-all text-sm text-muted-text">
                  {user.email}
                </p>
              </div>
              <UserRoleBadge role={user.role} />
            </div>

            <dl className="grid gap-3 text-sm sm:grid-cols-[8rem_1fr]">
              <dt className="font-semibold text-muted-text">Email</dt>
              <dd className="break-all">{user.email}</dd>
              <dt className="font-semibold text-muted-text">Role</dt>
              <dd>{user.role === "admin" ? "Admin" : "Student"}</dd>
              <dt className="font-semibold text-muted-text">Joined</dt>
              <dd>{formatJoinedDate(user.createdAt)}</dd>
            </dl>
          </div>
          <DialogFooterWrapper />
        </div>
      ) : null}
    </DialogWrapper>
  );
}
