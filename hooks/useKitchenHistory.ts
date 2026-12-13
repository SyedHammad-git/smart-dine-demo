"use client";

import { useMemo, useState } from "react";
import type { CompletedOrder } from "./types";
import { useGetBranchOrdersQuery } from "../store/apiSlice";
import { useRestaurantBranch } from "./useRestaurantBranch";

export type HistoryRange = "today" | "yesterday" | "week";

const hour = 60 * 60 * 1000;
const historyAnchorTime = Date.now();

export function useKitchenHistory() {
  const { branchId } = useRestaurantBranch();
  const ordersQuery = useGetBranchOrdersQuery(
    { branchId: branchId ?? "", activeOnly: false },
    { skip: !branchId, pollingInterval: 15000 },
  );
  const [range, setRange] = useState<HistoryRange>("today");

  const records = useMemo<CompletedOrder[]>(
    () =>
      (ordersQuery.data?.orders ?? [])
        .filter((order) => ["DELIVERED", "CANCELLED", "VOIDED"].includes(order.status))
        .map((order) => {
          const createdAt = order.created_at ? new Date(order.created_at).getTime() : historyAnchorTime;
          return {
            id: order.order_number,
            table: order.table_number,
            createdAt,
            completedAt: createdAt,
            finalStatus: order.status === "DELIVERED" ? "handed-off" : "cancelled",
            items: order.items.map((item) => ({
              id: item.id,
              name: item.name,
              quantity: item.quantity,
            })),
            note: order.items.map((item) => item.notes).filter(Boolean).join(" · ") || undefined,
          };
        }),
    [ordersQuery.data],
  );

  const filtered = useMemo(() => {
    const now = historyAnchorTime;
    const boundary =
      range === "today"
        ? now - 24 * hour
        : range === "yesterday"
          ? now - 48 * hour
          : now - 7 * 24 * hour;
    const upperBoundary = range === "yesterday" ? now - 24 * hour : now;

    return records
      .filter(
        (record) =>
          record.completedAt >= boundary && record.completedAt <= upperBoundary,
      )
      .sort((a, b) => b.completedAt - a.completedAt);
  }, [records, range]);

  return { records: filtered, range, setRange, isLoading: !branchId || ordersQuery.isLoading, error: ordersQuery.error };
}
