import type { AppRole } from "./slices/authSlice";

export type RestaurantStatus = {
  restaurant_id: string;
  branch_id: string;
  branch_name: string;
  name: string;
  address: string;
  city: string;
  status: "ACTIVE";
  onboarding_complete: true;
  role: AppRole;
};

export type BranchTable = {
  id: string;
  table_number: string;
  capacity: number;
  status: "AVAILABLE" | "OCCUPIED" | "BILLING" | "BILL_REQUESTED" | "SETTLING" | "OUT_OF_SERVICE";
  is_active: boolean;
  qr_public_id: string;
  qr_id: string;
};

export type BranchOrder = {
  id: string;
  order_number: string;
  table_id: string;
  table_number: string;
  status: "NEW" | "ACCEPTED" | "PREPARING" | "READY" | "DELIVERED" | "CANCELLED" | "VOIDED";
  total: number;
  created_at: string;
  items: {
    id: string;
    name: string;
    quantity: number;
    price: number;
    notes?: string;
    image_url?: string;
  }[];
};

export type MenuItemDto = {
  id: string;
  name: string;
  description: string;
  image_url: string | null;
  price: number;
  is_available: boolean;
};

export type MenuCategoryDto = {
  category_id: string;
  category_name: string;
  items: MenuItemDto[];
};

export type StaffMemberDto = {
  id: string;
  name: string;
  email: string;
  role: "MANAGER" | "WAITER" | "KITCHEN" | "CASHIER";
  status: "ACTIVE" | "INACTIVE";
};

export type BranchDto = {
  id: string;
  name: string;
  status: "ACTIVE" | "INACTIVE";
  address: string;
  contact: string;
  manager_name: string;
  staff_count: number;
  tables_count: number;
  today_orders: number;
  code: string;
};

export type PlatformRestaurantDto = {
  id: string;
  name: string;
  city: string;
  plan: string;
  status: "ACTIVE" | "PENDING" | "PAUSED";
  tables: number;
  monthly_price: number;
};

export const demoRestaurant: RestaurantStatus = {
  restaurant_id: "restaurant-demo",
  branch_id: "branch-main",
  branch_name: "Main Branch",
  name: "The Copper Table",
  address: "18 Canal Road",
  city: "Faisalabad",
  status: "ACTIVE",
  onboarding_complete: true,
  role: "OWNER",
};

export const demoTables: BranchTable[] = [
  ["01", 2, "OCCUPIED"],
  ["02", 2, "AVAILABLE"],
  ["03", 4, "OCCUPIED"],
  ["04", 4, "BILLING"],
  ["05", 4, "AVAILABLE"],
  ["06", 6, "OCCUPIED"],
  ["07", 2, "AVAILABLE"],
  ["08", 4, "AVAILABLE"],
  ["09", 6, "OCCUPIED"],
  ["10", 2, "AVAILABLE"],
].map(([number, capacity, status]) => ({
  id: `table-${number}`,
  table_number: String(number),
  capacity: Number(capacity),
  status: status as BranchTable["status"],
  is_active: true,
  qr_public_id: `qr-table-${number}`,
  qr_id: `qr-table-${number}`,
}));

export const demoOrders: BranchOrder[] = [
  {
    id: "order-1842",
    order_number: "#1842",
    table_id: "table-01",
    table_number: "01",
    status: "NEW",
    total: 3450,
    created_at: new Date(Date.now() - 3 * 60_000).toISOString(),
    items: [
      { id: "oi-1", name: "Smash Burger", quantity: 2, price: 1250, notes: "One without onions" },
      { id: "oi-2", name: "Lemon Mint", quantity: 1, price: 950 },
    ],
  },
  {
    id: "order-1841",
    order_number: "#1841",
    table_id: "table-03",
    table_number: "03",
    status: "PREPARING",
    total: 4250,
    created_at: new Date(Date.now() - 11 * 60_000).toISOString(),
    items: [
      { id: "oi-3", name: "Chicken Alfredo", quantity: 1, price: 1850 },
      { id: "oi-4", name: "Truffle Fries", quantity: 2, price: 1200 },
    ],
  },
  {
    id: "order-1840",
    order_number: "#1840",
    table_id: "table-06",
    table_number: "06",
    status: "READY",
    total: 2900,
    created_at: new Date(Date.now() - 6 * 60_000).toISOString(),
    items: [{ id: "oi-5", name: "Grilled Chicken Bowl", quantity: 2, price: 1450 }],
  },
  {
    id: "order-1839",
    order_number: "#1839",
    table_id: "table-09",
    table_number: "09",
    status: "DELIVERED",
    total: 2100,
    created_at: new Date(Date.now() - 28 * 60_000).toISOString(),
    items: [{ id: "oi-6", name: "Margherita Pizza", quantity: 1, price: 2100 }],
  },
  {
    id: "order-1838",
    order_number: "#1838",
    table_id: "table-04",
    table_number: "04",
    status: "ACCEPTED",
    total: 1650,
    created_at: new Date(Date.now() - 8 * 60_000).toISOString(),
    items: [{ id: "oi-7", name: "Chocolate Fondant", quantity: 1, price: 1650 }],
  },
];

export const demoMenu: MenuCategoryDto[] = [
  {
    category_id: "cat-mains",
    category_name: "Mains",
    items: [
      { id: "menu-burger", name: "Smash Burger", description: "Double patty, cheddar, house sauce", image_url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80", price: 1250, is_available: true },
      { id: "menu-alfredo", name: "Chicken Alfredo", description: "Creamy parmesan sauce and grilled chicken", image_url: "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=800&q=80", price: 1850, is_available: true },
      { id: "menu-pizza", name: "Margherita Pizza", description: "San Marzano tomato, mozzarella, basil", image_url: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80", price: 2100, is_available: true },
      { id: "menu-bowl", name: "Grilled Chicken Bowl", description: "Herb rice, seasonal greens, lemon dressing", image_url: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80", price: 1450, is_available: true },
    ],
  },
  {
    category_id: "cat-sides",
    category_name: "Sides",
    items: [
      { id: "menu-fries", name: "Truffle Fries", description: "Parmesan, herbs and truffle aioli", image_url: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80", price: 1200, is_available: true },
      { id: "menu-salad", name: "Garden Salad", description: "Local greens with citrus vinaigrette", image_url: null, price: 850, is_available: false },
    ],
  },
  {
    category_id: "cat-drinks",
    category_name: "Drinks & Dessert",
    items: [
      { id: "menu-lemon", name: "Lemon Mint", description: "Fresh lemon, mint and sparkling water", image_url: null, price: 950, is_available: true },
      { id: "menu-fondant", name: "Chocolate Fondant", description: "Warm dark chocolate cake, vanilla cream", image_url: null, price: 1650, is_available: true },
    ],
  },
];

export const demoStaff: StaffMemberDto[] = [
  { id: "staff-1", name: "Ayesha Khan", email: "ayesha@example.com", role: "MANAGER", status: "ACTIVE" },
  { id: "staff-2", name: "Bilal Ahmed", email: "bilal@example.com", role: "WAITER", status: "ACTIVE" },
  { id: "staff-3", name: "Sara Malik", email: "sara@example.com", role: "KITCHEN", status: "ACTIVE" },
  { id: "staff-4", name: "Hamza Ali", email: "hamza@example.com", role: "CASHIER", status: "INACTIVE" },
];

export const demoBranches: BranchDto[] = [
  { id: "branch-main", name: "Main Branch", status: "ACTIVE", address: "18 Canal Road", contact: "+92 300 1234567", manager_name: "Ayesha Khan", staff_count: 12, tables_count: 10, today_orders: 46, code: "FSD-01" },
  { id: "branch-gulberg", name: "Gulberg Cafe", status: "ACTIVE", address: "Gulberg, Lahore", contact: "+92 300 7654321", manager_name: "Bilal Ahmed", staff_count: 8, tables_count: 14, today_orders: 31, code: "LHR-02" },
];

export const demoPlatformRestaurants: PlatformRestaurantDto[] = [
  { id: "restaurant-demo", name: "The Copper Table", city: "Faisalabad", plan: "Professional", status: "ACTIVE", tables: 10, monthly_price: 15000 },
  { id: "restaurant-olive", name: "Olive & Thyme", city: "Lahore", plan: "Starter", status: "ACTIVE", tables: 14, monthly_price: 7500 },
  { id: "restaurant-saffron", name: "Saffron House", city: "Islamabad", plan: "Professional", status: "PENDING", tables: 18, monthly_price: 15000 },
];
