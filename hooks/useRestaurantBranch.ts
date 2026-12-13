"use client";

import { useAuthUser } from "@/components/auth/AuthUserProvider";

export function useRestaurantBranch() {
  const access = useAuthUser();

  return {
    branchId: access.branchId,
    restaurantId: access.restaurantId,
    role: access.role,
    restaurant: access.restaurant,
    isLoading: access.isLoading,
    error: access.error,
    requiresSetup: access.requiresSetup,
  };
}