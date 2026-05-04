"use client";

import { useUser } from "@clerk/nextjs";
import { isAdmin } from "@/config/admin";

/**
 * Hook to check if the current user has administrative privileges.
 */
export const useAdmin = () => {
  const { user, isLoaded } = useUser();

  const email = user?.emailAddresses[0]?.emailAddress;
  const adminStatus = isAdmin(email);

  return {
    isAdmin: adminStatus,
    isLoading: !isLoaded,
    email,
  };
};
