import { demoMenu, demoOrders, demoRestaurant, demoTables } from "@/store/mockData";

export type GuestSession = {
  sessionId: string;
  branchId: string;
  tableId: string;
  tableNumber: string;
};

export type StoredOrderItem = {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image: string;
};

export type StoredOrder = {
  orderId: string;
  orderNumber: string;
  total: number;
  status: string;
  items: StoredOrderItem[];
  createdAt: string;
};

export type StoredBill = {
  sessionId: string;
  billId: string;
  billNumber?: string;
  subtotal: number;
  tax: number;
  total: number;
  status?: string;
};

const storageKey = (type: string, qr: string) =>
  `smart-dine:${type}:${encodeURIComponent(qr)}`;
const sessionTables = new Map<string, string>();
const sessionBills = new Map<string, StoredBill>();
let nextOrderNumber = 1843;

export class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const method = init?.method?.toUpperCase() ?? "GET";
  const body = typeof init?.body === "string" ? JSON.parse(init.body) as Record<string, unknown> : {};

  if (path === "/api/v1/public/sessions" && method === "POST") {
    const qr = String(body.qr_public_id ?? "");
    const digits = qr.match(/\d+/)?.[0]?.padStart(2, "0");
    const table = demoTables.find((entry) =>
      entry.qr_public_id === qr || entry.id === qr ||
      (digits !== undefined && entry.table_number === digits),
    ) ?? demoTables[0];
    const sessionId = `session-${Date.now()}`;
    sessionTables.set(sessionId, table.id);
    return {
      session_id: sessionId,
      branch_id: demoRestaurant.branch_id,
      table_id: table.id,
      table_number: table.table_number,
    } as T;
  }

  if (/\/api\/v1\/branches\/[^/]+\/menu$/.test(path)) {
    return { menu: demoMenu } as T;
  }

  if (path === "/api/v1/public/orders" && method === "POST") {
    const tableId = String(body.table_id ?? "");
    const table = demoTables.find((entry) => entry.id === tableId);
    const selectedItems = Array.isArray(body.items)
      ? body.items as { menu_item_id: string; quantity: number; notes?: string }[]
      : [];
    const items = selectedItems.flatMap((selected) => {
      const menuItem = demoMenu.flatMap((category) => category.items).find((item) => item.id === selected.menu_item_id);
      return menuItem ? [{
        id: `ordered-${Date.now()}-${menuItem.id}`,
        name: menuItem.name,
        quantity: selected.quantity,
        price: menuItem.price,
        notes: selected.notes,
        image_url: menuItem.image_url ?? undefined,
      }] : [];
    });
    if (!table || !items.length) throw new ApiRequestError("Add a menu item before placing your order.", 400);
    const orderNumber = `#${nextOrderNumber++}`;
    const order = {
      id: `order-${Date.now()}`,
      order_number: orderNumber,
      table_id: table.id,
      table_number: table.table_number,
      status: "NEW" as const,
      total: items.reduce((total, item) => total + item.price * item.quantity, 0),
      created_at: new Date().toISOString(),
      items,
    };
    demoOrders.unshift(order);
    table.status = "OCCUPIED";
    return { order_id: order.id, order_number: orderNumber, total: order.total, status: order.status } as T;
  }

  const sessionOrderMatch = path.match(/\/public\/sessions\/([^/]+)\/orders$/);
  if (sessionOrderMatch) {
    const tableId = sessionTables.get(decodeURIComponent(sessionOrderMatch[1]));
    const orders = demoOrders.filter((order) => order.table_id === tableId);
    return {
      orders: orders.map((order) => ({
        order_number: order.order_number,
        total: order.total,
        status: order.status,
        created_at: order.created_at,
        items: order.items.map((item) => ({ id: item.id, name: item.name, quantity: item.quantity, unit_price: item.price })),
      })),
    } as T;
  }

  const sessionBillMatch = path.match(/\/public\/sessions\/([^/]+)\/bill$/);
  if (sessionBillMatch) {
    return { bill: sessionBills.get(decodeURIComponent(sessionBillMatch[1])) ?? null } as T;
  }

  if (path === "/api/v1/public/bills" && method === "POST") {
    const sessionId = String(body.table_session_id ?? "");
    const tableId = sessionTables.get(sessionId);
    const subtotal = demoOrders
      .filter((order) => order.table_id === tableId && !["CANCELLED", "VOIDED"].includes(order.status))
      .reduce((sum, order) => sum + order.total, 0);
    const bill = {
      bill_id: `bill-${Date.now()}`,
      bill_number: `B-${Date.now().toString().slice(-5)}`,
      subtotal,
      tax: Math.round(subtotal * 0.05),
      total: Math.round(subtotal * 1.05),
      status: "REQUESTED",
    };
    sessionBills.set(sessionId, {
      sessionId,
      billId: bill.bill_id,
      billNumber: bill.bill_number,
      subtotal: bill.subtotal,
      tax: bill.tax,
      total: bill.total,
      status: bill.status,
    });
    return bill as T;
  }

  throw new ApiRequestError(`No local demo data is configured for ${method} ${path}.`, 404);
}

export function saveGuestSession(qr: string, session: GuestSession) {
  sessionStorage.setItem(storageKey("session", qr), JSON.stringify(session));
  sessionTables.set(session.sessionId, session.tableId);
}

export function getGuestSession(qr: string): GuestSession | null {
  const value = sessionStorage.getItem(storageKey("session", qr));
  if (!value) return null;

  try {
    const session = JSON.parse(value) as GuestSession;
    sessionTables.set(session.sessionId, session.tableId);
    return session;
  } catch {
    sessionStorage.removeItem(storageKey("session", qr));
    return null;
  }
}

export function saveCart(qr: string, cart: Record<string, number>) {
  sessionStorage.setItem(storageKey("cart", qr), JSON.stringify(cart));
}

export function getCart(qr: string): Record<string, number> {
  const value = sessionStorage.getItem(storageKey("cart", qr));
  if (!value) return {};

  try {
    return JSON.parse(value) as Record<string, number>;
  } catch {
    sessionStorage.removeItem(storageKey("cart", qr));
    return {};
  }
}

export function getOrders(qr: string): StoredOrder[] {
  const value = sessionStorage.getItem(storageKey("orders", qr));
  if (!value) return [];

  try {
    return JSON.parse(value) as StoredOrder[];
  } catch {
    sessionStorage.removeItem(storageKey("orders", qr));
    return [];
  }
}

export function saveOrder(qr: string, order: StoredOrder) {
  sessionStorage.setItem(
    storageKey("orders", qr),
    JSON.stringify([...getOrders(qr), order]),
  );
}

export function getStoredBill(qr: string): StoredBill | null {
  const value = sessionStorage.getItem(storageKey("bill", qr));
  if (!value) return null;

  try {
    return JSON.parse(value) as StoredBill;
  } catch {
    sessionStorage.removeItem(storageKey("bill", qr));
    return null;
  }
}

export function saveBill(qr: string, bill: StoredBill) {
  sessionStorage.setItem(storageKey("bill", qr), JSON.stringify(bill));
}
