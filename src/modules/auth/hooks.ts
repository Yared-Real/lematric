"use client";

import { useSession as useNextAuthSession } from "next-auth/react";

export const useSession = () => {
  const { data, status, update } = useNextAuthSession();

  const updateUser = (values: { name?: string; email?: string }) => {
    if (values.name || values.email) {
      update({
        ...data,
        user: {
          ...data?.user,
          ...(values.name && { name: values.name }),
          ...(values.email && { email: values.email }),
        },
      });
    }
  };

  return {
    user: data?.user || null,
    role: data?.user?.role || null,

    // update function
    updateUser,

    // states
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated",

    // role checks
    isAdmin: !!data?.user && data.user.role === "admin",
    isStudent: !!data?.user && data.user.role === "student",
  };
};
