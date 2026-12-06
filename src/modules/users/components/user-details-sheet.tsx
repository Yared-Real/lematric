"use client";

import SheetWrapper, {
  SheetFooterWrapper,
} from "@/components/custom/sheet-wrapper";
import { UserRoleBadge } from "./user-role-badge";
import type { AdminUserSummary } from "../schema";

type UserDetailsSheetProps = {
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

export function UserDetailsSheet({
  user,
  open,
  onOpenChange,
}: UserDetailsSheetProps) {
  return (
    <SheetWrapper
      open={open}
      onOpenChange={onOpenChange}
      title="User details"
      description={
        user
          ? `Account information for ${user.name?.trim() || user.email}.`
          : "User account details."
      }
      className="sm:max-w-lg"
      bodyClassName="flex flex-col gap-5"
    >
      {user ? (
        <>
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
          <SheetFooterWrapper />
        </>
      ) : null}
    </SheetWrapper>
  );
}
