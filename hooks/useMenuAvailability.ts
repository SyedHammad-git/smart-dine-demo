"use client";

import { useMemo } from "react";
import {
  useGetMenuQuery,
  useUpdateMenuAvailabilityMutation,
} from "../store/apiSlice";
import type { RestaurantMenuItem } from "../store/slices/menuSlice";
import { useRestaurantBranch } from "./useRestaurantBranch";

/**
 * Maps branch menu items to the availability view model used by KDS.
 */
export function useMenuAvailability() {
  const { branchId } = useRestaurantBranch();
  const menuQuery = useGetMenuQuery(branchId ?? "", {
    skip: !branchId,
    pollingInterval: 15000,
  });
  const [setAvailability] = useUpdateMenuAvailabilityMutation();
  const menu = useMemo<RestaurantMenuItem[]>(
    () =>
      menuQuery.data?.menu.flatMap((category) =>
        category.items.map((item) => ({
          id: item.id,
          name: item.name,
          category: category.category_name,
          available: item.is_available,
          price: item.price,
          description: item.description ?? "",
        })),
      ) ?? [],
    [menuQuery.data],
  );

  function markUnavailable(itemId: string) {
    if (!branchId) return;
    void setAvailability({ branchId, itemId, isAvailable: false });
  }

  function restoreAvailability(itemId: string) {
    if (!branchId) return;
    void setAvailability({ branchId, itemId, isAvailable: true });
  }

  const available = useMemo(
    () => menu.filter((item) => item.available),
    [menu],
  );
  const unavailable = useMemo(
    () => menu.filter((item) => !item.available),
    [menu],
  );

  return {
    menu,
    available,
    unavailable,
    markUnavailable,
    restoreAvailability,
    isLoading: !branchId || menuQuery.isLoading,
    error: menuQuery.error,
  };
}
