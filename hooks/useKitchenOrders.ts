"use client";

import { useEffect, useMemo, useState } from "react";
import type { Order, OrderStatus } from "./types";
import {
  useGetBranchOrdersQuery,
  useUpdateOrderStatusMutation,
  type BranchOrder,
} from "../store/apiSlice";
import { useRestaurantBranch } from "./useRestaurantBranch";

const initialNow = Date.now();

export const statusConfig: Record<
  OrderStatus,
  { label: string; shortLabel: string; description: string }
> = {
  new: {
    label: "New",
    shortLabel: "NEW",
    description: "Awaiting kitchen acceptance",
  },
  preparing: {
    label: "Preparing",
    shortLabel: "PREPARING",
    description: "Currently in production",
  },
  ready: {
    label: "Ready",
    shortLabel: "READY",
    description: "Ready for handoff",
  },
};

/**
 * Adapts the backend order DTO to the existing KDS ticket view model.
 */
export function useKitchenOrders() {
  const { branchId } = useRestaurantBranch();
  const ordersQuery = useGetBranchOrdersQuery(
    { branchId: branchId ?? "", activeOnly: true },
    {
      skip: !branchId,
      pollingInterval: 5000,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    },
  );
  const [updateOrderStatus] = useUpdateOrderStatusMutation();
  const sharedOrders = ordersQuery.data?.orders ?? [];
  const orders = useMemo(
    () => sharedOrders.flatMap((order) => {
      const status = kitchenStatus(order.status);
      if (!status) return [];
      return [toKitchenOrder(order, status)];
    }),
    [sharedOrders],
  );
  const [now, setNow] = useState(initialNow);
  const [lastAction, setLastAction] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!lastAction) return;
    const timeout = window.setTimeout(() => setLastAction(""), 2400);
    return () => window.clearTimeout(timeout);
  }, [lastAction]);

  async function moveOrder(orderId: string, nextStatus: OrderStatus) {
    try {
      await updateOrderStatus({
        orderId,
        status: nextStatus === "new" ? "PREPARING" : nextStatus.toUpperCase() as BranchOrder["status"],
      }).unwrap();
      setLastAction(`Order ${orderId} moved to ${statusConfig[nextStatus].label}`);
    } catch {
      setLastAction(`Unable to update order ${orderId}`);
    }
  }

  function resetBoard() {
    void ordersQuery.refetch();
    setNow(Date.now());
    setLastAction("Kitchen board refreshed");
  }

  const counts = useMemo(
    () => ({
      new: orders.filter((order) => order.status === "new").length,
      preparing: orders.filter((order) => order.status === "preparing").length,
      ready: orders.filter((order) => order.status === "ready").length,
    }),
    [orders],
  );

  return {
    orders,
    now,
    counts,
    lastAction,
    moveOrder,
    resetBoard,
    isLoading: !branchId || ordersQuery.isLoading,
    error: ordersQuery.error,
  };
}

function kitchenStatus(status: BranchOrder["status"]): OrderStatus | null {
  if (status === "NEW") return "new";
  if (status === "ACCEPTED" || status === "PREPARING") return "preparing";
  if (status === "READY") return "ready";
  return null;
}

function toKitchenOrder(order: BranchOrder, status: OrderStatus): Order {
  return {
    id: order.id,
    displayId: order.order_number,
    table: order.table_number,
    status,
    createdAt: order.created_at ? new Date(order.created_at).getTime() : Date.now(),
    items: order.items.map((item) => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
    })),
    note: order.items.map((item) => item.notes).filter(Boolean).join(" · ") || undefined,
  };
}
