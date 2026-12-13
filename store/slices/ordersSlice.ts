import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { OrderItem } from "../../hooks/types";

export type SharedOrderStatus = "new" | "preparing" | "ready" | "completed";
export type RunnerOrderStatus = "ready" | "claimed" | "delivered";

export type SharedOrder = {
  id: string;
  table: string;
  status: SharedOrderStatus;
  createdAt: number;
  acceptedAt?: number;
  preparingAt?: number;
  readyAt?: number;
  completedAt?: number;
  runnerStatus?: RunnerOrderStatus;
  items: OrderItem[];
  amount: number;
  note?: string;
};

type OrdersState = { orders: SharedOrder[] };

const initialState: OrdersState = {
  orders: [],
};

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    addOrder(state, action: PayloadAction<SharedOrder>) {
      state.orders.unshift(action.payload);
    },
    updateOrderStatus(
      state,
      action: PayloadAction<{ id: string; status: SharedOrderStatus }>,
    ) {
      const order = state.orders.find(({ id }) => id === action.payload.id);
      if (!order) return;

      const timestamp = Date.now();
      order.status = action.payload.status;
      if (action.payload.status === "preparing") {
        order.acceptedAt ??= timestamp;
        order.preparingAt = timestamp;
      } else if (action.payload.status === "ready") {
        order.readyAt = timestamp;
      } else if (action.payload.status === "completed") {
        order.completedAt = timestamp;
        order.runnerStatus = "delivered";
      }
    },
    updateRunnerStatus(
      state,
      action: PayloadAction<{ id: string; status: RunnerOrderStatus }>,
    ) {
      const order = state.orders.find(({ id }) => id === action.payload.id);
      if (order) order.runnerStatus = action.payload.status;
    },
    removeOrder(state, action: PayloadAction<string>) {
      state.orders = state.orders.filter(({ id }) => id !== action.payload);
    },
    resetOrders() {
      return initialState;
    },
  },
});

export const {
  addOrder,
  updateOrderStatus,
  updateRunnerStatus,
  removeOrder,
  resetOrders,
} = ordersSlice.actions;
export default ordersSlice.reducer;