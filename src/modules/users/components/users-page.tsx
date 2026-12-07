"use client";

import Button from "@/components/custom/custom-button";
import { Input } from "@/components/ui/input";
import Dropdown from "@/components/custom/dropdown";
import type { UserRoleFilter } from "@/modules/users/schema";
import { userRoleFilterOptions } from "@/modules/users/schema";
import { useUsers } from "@/modules/users/hooks";
import { Search, Users } from "lucide-react";
import { useMemo, useState } from "react";
import type { AdminUserSummary } from "../schema";
import { UserDetailsDialog } from "./user-details-dialog";
import { UsersTable } from "./users-table";

export function UsersPage() {
  const { users, isLoading, isError, refetch } = useUsers();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRoleFilter>("all");
  const [selectedUser, setSelectedUser] =
    useState<AdminUserSummary | null>(null);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return users.filter((user) => {
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      const matchesQuery =
        !query ||
        user.name?.toLocaleLowerCase().includes(query) ||
        user.email.toLocaleLowerCase().includes(query);

      return matchesRole && matchesQuery;
    });
  }, [roleFilter, search, users]);

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-7 md:px-8 md:py-8">
      <div className="mb-6">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-soft-moss">
          Lematric V1&nbsp; / &nbsp;Users
        </p>
        <h1 className="text-4xl leading-tight md:text-5xl">Manage users</h1>
        <p className="mt-1 text-base text-muted-text md:text-lg">
          Find students and admins with Google accounts.
        </p>
      </div>

      <div className="mb-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <label className="relative block w-full sm:max-w-[20.5rem]">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-soft-moss"
          />
          <Input
            type="search"
            placeholder="Search by name or email"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-11"
            aria-label="Search users by name or email"
          />
        </label>

        <div className="w-full sm:w-36">
          <Dropdown
            options={userRoleFilterOptions}
            value={roleFilter}
            onChange={(value) => setRoleFilter(value as UserRoleFilter)}
            ariaLabel="Filter users by role"
            className="h-12"
          />
        </div>
      </div>

      {isLoading ? (
        <div
          className="flex min-h-52 items-center justify-center rounded-xl border border-divider bg-study-paper text-sm text-muted-text"
          role="status"
        >
          Loading users…
        </div>
      ) : isError ? (
        <div className="flex min-h-52 flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-study-paper p-6 text-center">
          <p className="font-semibold">Users could not be loaded.</p>
          <p className="text-sm text-muted-text">
            Check your connection and try again.
          </p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : filteredUsers.length > 0 ? (
        <UsersTable users={filteredUsers} onViewUser={setSelectedUser} />
      ) : (
        <div className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-study-paper px-6 py-12 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-quiet-mist text-soft-moss">
            <Users aria-hidden="true" className="size-5" />
          </div>
          <div>
            <p className="font-semibold">
              {search || roleFilter !== "all"
                ? "No users match those filters"
                : "No users yet"}
            </p>
            <p className="mt-1 text-sm text-muted-text">
              {search || roleFilter !== "all"
                ? "Try a different name, email, or role."
                : "Google accounts will appear here after sign-in."}
            </p>
          </div>
        </div>
      )}

      <p className="mt-5 text-sm text-muted-text">
        New Google sign-ins are students by default. Admin promotion is handled
        manually.
      </p>

      <UserDetailsDialog
        user={selectedUser}
        open={selectedUser !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedUser(null);
        }}
      />
    </div>
  );
}
