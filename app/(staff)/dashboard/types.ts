export type TableStatus = "occupied" | "available" | "reserved";
export type OrderApprovalStatus = "pending" | "approved" | "blocked";
export type OrderApprovalMode = "manual" | "all" | "selected";

export type Table = {
  id: string;
  backendId?: string;
  qrPublicId?: string;
  isActive?: boolean;
  name?: string;
  seats: number;
  status: TableStatus;
  order?: string;
  orderLocked?: boolean;
  orderState?: "pending" | "preparing" | "ready" | "delivered";
  x: number;
  y: number;
};

export type MenuItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  available: boolean;
  description: string;
  image: string;
};

export type FloorCounts = {
  occupied: number;
  available: number;
  reserved: number;
};

export type AddMenuItemInput = Omit<MenuItem, "id">;

export type ApprovalOrder = {
  id: string;
  backendId?: string;
  table: string;
  amount: number;
  items: string[];
  status: OrderApprovalStatus;
};
