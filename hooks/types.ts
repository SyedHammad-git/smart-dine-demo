export type OrderStatus = "new" | "preparing" | "ready";

export type OrderItem = {
  id: string;
  name: string;
  quantity: number;
  modifiers?: string[];
};

export type Order = {
  id: string;
  displayId?: string;
  table: string;
  status: OrderStatus;
  createdAt: number;
  acceptedAt?: number;
  preparingAt?: number;
  readyAt?: number;
  items: OrderItem[];
  note?: string;
};

export type CompletedOrder = {
  id: string;
  table: string;
  items: OrderItem[];
  note?: string;
  createdAt: number;
  completedAt: number;
  finalStatus: "handed-off" | "cancelled";
};

export type MenuItem = {
  id: string;
  name: string;
  category: string;
  image?: string;
  available: boolean;
  unavailableSince?: number;
};

export type ConnectionState = "connected" | "reconnecting" | "offline";

export type DisplayDensity = "comfortable" | "standard" | "compact";
export type QueueSort = "oldest-first" | "newest-first";

export type KDSSettingsState = {
  orderAlertSound: boolean;
  readySound: boolean;
  volume: number;
  density: DisplayDensity;
  queueSort: QueueSort;
  autoAdvanceOnAccept: boolean;
  priorityThresholdMinutes: number;
};

export type Priority = "normal" | "attention" | "urgent";

export type TimelineEvent = {
  label: string;
  timestamp: number | null;
};
