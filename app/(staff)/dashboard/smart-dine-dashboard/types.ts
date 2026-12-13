export type TableStatus = "occupied" | "available" | "reserved";
export type OrderApprovalStatus = "pending" | "approved" | "blocked";
export type OrderApprovalMode = "manual" | "all" | "selected";

export type Table = {
  id: string;
  name?: string;
  seats: number;
  status: TableStatus;
  order?: string;
  orderLocked?: boolean;
  orderState?: "pending" | "preparing" | "ready" | "delivered";
  x: number;
  y: number;
};

export type ApprovalOrder = {
  id: string;
  table: string;
  amount: number;
  items: string[];
  status: OrderApprovalStatus;
};
