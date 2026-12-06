"use client";

import { trpc } from "@/trpc/client";

export function useUsers() {
  const usersQuery = trpc.users.list.useQuery();

  return {
    users: usersQuery.data ?? [],
    isLoading: usersQuery.isLoading,
    isError: usersQuery.isError,
    refetch: usersQuery.refetch,
  };
}
