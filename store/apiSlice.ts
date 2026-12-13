import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  demoBranches,
  demoMenu,
  demoOrders,
  demoPlatformRestaurants,
  demoRestaurant,
  demoStaff,
  demoTables,
  type BranchDto,
  type BranchOrder,
  type BranchTable,
  type MenuCategoryDto,
  type MenuItemDto,
  type PlatformRestaurantDto,
  type RestaurantStatus,
  type StaffMemberDto,
} from "./mockData";

type DemoError = { message: string };
type OrderStatus = BranchOrder["status"];
type StaffRole = StaffMemberDto["role"];
type RestaurantData = typeof demoRestaurant;

const demoData = {
  restaurant: demoRestaurant,
  branches: demoBranches,
  tables: demoTables,
  orders: demoOrders,
  menu: demoMenu,
  staff: demoStaff,
  platformRestaurants: demoPlatformRestaurants,
};

const copy = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const now = () => new Date().toISOString();
const newId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

type MenuItemInput = {
  name: string;
  description?: string;
  image_url?: string | null;
  price: number;
  category_id: string;
};

type StaffInput = {
  name: string;
  email: string;
  role: StaffRole;
  status?: StaffMemberDto["status"];
};

type BranchInput = {
  name: string;
  status?: "ACTIVE" | "INACTIVE";
  address?: string;
  contact?: string;
  manager_name?: string;
  tables_count?: number;
  code?: string;
};

export const apiSlice = createApi({
  reducerPath: "demoApi",
  baseQuery: fakeBaseQuery<DemoError>(),
  tagTypes: ["Restaurant", "Branches", "Tables", "Orders", "Menu", "Staff", "Platform"],
  endpoints: (builder) => ({
    getRestaurantStatus: builder.query<RestaurantStatus, { userId: string; email?: string }>({
      queryFn: () => ({ data: copy(demoData.restaurant) }),
      providesTags: ["Restaurant"],
    }),
    getBranches: builder.query<{ branches: BranchDto[] }, string>({
      queryFn: () => ({ data: { branches: copy(demoData.branches) } }),
      providesTags: ["Branches"],
    }),
    getTables: builder.query<{ tables: BranchTable[] }, string>({
      queryFn: () => ({ data: { tables: copy(demoData.tables) } }),
      providesTags: ["Tables"],
    }),
    getBranchOrders: builder.query<
      { orders: BranchOrder[] },
      { branchId: string; activeOnly?: boolean }
    >({
      queryFn: ({ activeOnly }) => ({
        data: {
          orders: copy(
            activeOnly
              ? demoData.orders.filter((order) => !["DELIVERED", "CANCELLED", "VOIDED"].includes(order.status))
              : demoData.orders,
          ),
        },
      }),
      providesTags: ["Orders"],
    }),
    getMenu: builder.query<{ menu: MenuCategoryDto[] }, string>({
      queryFn: () => ({ data: { menu: copy(demoData.menu) } }),
      providesTags: ["Menu"],
    }),
    getStaff: builder.query<{ staff: StaffMemberDto[] }, string>({
      queryFn: () => ({ data: { staff: copy(demoData.staff) } }),
      providesTags: ["Staff"],
    }),
    createTable: builder.mutation<{ table: BranchTable }, { branchId: string; table_number: string; capacity: number }>({
      queryFn: ({ table_number, capacity }) => {
        const qrId = newId("qr");
        const table: BranchTable = {
          id: newId("table"),
          table_number,
          capacity,
          status: "AVAILABLE",
          is_active: true,
          qr_public_id: qrId,
          qr_id: qrId,
        };
        demoData.tables.push(table);
        return { data: { table: copy(table) } };
      },
      invalidatesTags: ["Tables", "Branches"],
    }),
    toggleTableStatus: builder.mutation<
      BranchTable,
      { tableId: string; status?: BranchTable["status"] }
    >({
      queryFn: ({ tableId, status }) => {
        const table = demoData.tables.find((item) => item.id === tableId);
        if (!table) return { error: { message: "Table not found in the demo data." } };
        table.status = status ?? (table.status === "AVAILABLE" ? "OCCUPIED" : "AVAILABLE");
        table.is_active = table.status !== "OUT_OF_SERVICE";
        return { data: copy(table) };
      },
      invalidatesTags: ["Tables", "Branches"],
    }),
    updateOrderStatus: builder.mutation<BranchOrder, { orderId: string; status: OrderStatus }>({
      queryFn: ({ orderId, status }) => {
        const order = demoData.orders.find((item) => item.id === orderId || item.order_number === orderId);
        if (!order) return { error: { message: "Order not found in the demo data." } };
        order.status = status;
        return { data: copy(order) };
      },
      invalidatesTags: ["Orders", "Tables"],
    }),
    updateMenuAvailability: builder.mutation<
      MenuItemDto,
      { branchId: string; itemId: string; isAvailable: boolean }
    >({
      queryFn: ({ itemId, isAvailable }) => {
        const item = demoData.menu.flatMap((category) => category.items).find((entry) => entry.id === itemId);
        if (!item) return { error: { message: "Menu item not found in the demo data." } };
        item.is_available = isAvailable;
        return { data: copy(item) };
      },
      invalidatesTags: ["Menu"],
    }),
    createCategory: builder.mutation<
      { category: { id: string; name: string } },
      { branchId: string; name: string }
    >({
      queryFn: ({ name }) => {
        const category = { id: newId("category"), name };
        demoData.menu.push({ category_id: category.id, category_name: name, items: [] });
        return { data: { category } };
      },
      invalidatesTags: ["Menu"],
    }),
    addMenuItem: builder.mutation<
      MenuItemDto,
      { branchId: string; data: MenuItemInput }
    >({
      queryFn: ({ data }) => {
        const category = demoData.menu.find((entry) => entry.category_id === data.category_id);
        if (!category) return { error: { message: "Menu category not found in the demo data." } };
        const item: MenuItemDto = {
          id: newId("menu"),
          name: data.name,
          description: data.description ?? "",
          image_url: data.image_url ?? null,
          price: data.price,
          is_available: true,
        };
        category.items.push(item);
        return { data: copy(item) };
      },
      invalidatesTags: ["Menu"],
    }),
    createStaff: builder.mutation<StaffMemberDto, { branchId: string; data: StaffInput }>({
      queryFn: ({ data }) => {
        const member: StaffMemberDto = {
          id: newId("staff"),
          name: data.name,
          email: data.email,
          role: data.role,
          status: data.status ?? "ACTIVE",
        };
        demoData.staff.push(member);
        return { data: copy(member) };
      },
      invalidatesTags: ["Staff", "Branches"],
    }),
    updateStaff: builder.mutation<
      StaffMemberDto,
      { branchId: string; staffId: string; data: Partial<StaffInput> }
    >({
      queryFn: ({ staffId, data }) => {
        const member = demoData.staff.find((entry) => entry.id === staffId);
        if (!member) return { error: { message: "Team member not found in the demo data." } };
        Object.assign(member, data);
        return { data: copy(member) };
      },
      invalidatesTags: ["Staff", "Branches"],
    }),
    createBranch: builder.mutation<{ branch: BranchDto }, { restaurantId: string; data: BranchInput }>({
      queryFn: ({ data }) => {
        const branch: BranchDto = {
          id: newId("branch"),
          name: data.name,
          status: data.status ?? "ACTIVE",
          address: data.address ?? "",
          contact: data.contact ?? "",
          manager_name: data.manager_name ?? "",
          staff_count: 0,
          tables_count: data.tables_count ?? 0,
          today_orders: 0,
          code: data.code ?? "DEMO",
        };
        demoData.branches.push(branch);
        return { data: { branch: copy(branch) } };
      },
      invalidatesTags: ["Branches"],
    }),
    updateBranch: builder.mutation<
      BranchDto,
      { branchId: string; data: Partial<BranchInput> }
    >({
      queryFn: ({ branchId, data }) => {
        const branch = demoData.branches.find((entry) => entry.id === branchId);
        if (!branch) return { error: { message: "Branch not found in the demo data." } };
        Object.assign(branch, data);
        return { data: copy(branch) };
      },
      invalidatesTags: ["Branches"],
    }),
    createPublicSession: builder.mutation<{ session_id: string }, { qr_public_id: string }>({
      queryFn: () => ({ data: { session_id: newId("session") } }),
    }),
    placeOrder: builder.mutation<
      BranchOrder,
      { table_session_id: string; table_id: string; items: { menu_item_id: string; quantity: number }[] }
    >({
      queryFn: ({ table_id, items }) => {
        const table = demoData.tables.find((entry) => entry.id === table_id);
        const orderItems = items.flatMap(({ menu_item_id, quantity }) => {
          const menuItem = demoData.menu.flatMap((category) => category.items).find((entry) => entry.id === menu_item_id);
          return menuItem ? [{ id: newId("item"), name: menuItem.name, quantity, price: menuItem.price }] : [];
        });
        if (!table || !orderItems.length) return { error: { message: "Choose an available table and menu item." } };
        const order: BranchOrder = {
          id: newId("order"),
          order_number: `#${1843 + demoData.orders.length}`,
          table_id,
          table_number: table.table_number,
          status: "NEW",
          total: orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
          created_at: now(),
          items: orderItems,
        };
        table.status = "OCCUPIED";
        demoData.orders.unshift(order);
        return { data: copy(order) };
      },
      invalidatesTags: ["Orders", "Tables"],
    }),
    updateRestaurantProfile: builder.mutation<RestaurantStatus, { id: string; data: Record<string, unknown> }>({
      queryFn: ({ data }) => {
        for (const [key, value] of Object.entries(data)) {
          if (key in demoData.restaurant && typeof value === "string") {
            Object.assign(demoData.restaurant, { [key]: value });
          }
        }
        return { data: copy(demoData.restaurant) };
      },
      invalidatesTags: ["Restaurant"],
    }),
    completeRestaurantOnboarding: builder.mutation<
      RestaurantStatus,
      { restaurant_name?: string; restaurantName?: string; [key: string]: unknown }
    >({
      queryFn: (input) => {
        demoData.restaurant.name = input.restaurant_name ?? input.restaurantName ?? demoData.restaurant.name;
        demoData.restaurant.onboarding_complete = true;
        return { data: copy(demoData.restaurant) };
      },
      invalidatesTags: ["Restaurant"],
    }),
    getPlatformRestaurants: builder.query<{ restaurants: PlatformRestaurantDto[] }, void>({
      queryFn: () => ({ data: { restaurants: copy(demoData.platformRestaurants) } }),
      providesTags: ["Platform"],
    }),
    getPlatformAuditLogs: builder.query<
      { audit_logs: { id: string; action: string; actor: string; target: string; created_at: string }[] },
      void
    >({
      queryFn: () => ({
        data: {
          audit_logs: [
            { id: "audit-1", action: "Restaurant approved", actor: "Demo Admin", target: "The Copper Table", created_at: now() },
            { id: "audit-2", action: "Menu updated", actor: "Ayesha Khan", target: "Main Branch", created_at: now() },
            { id: "audit-3", action: "New branch created", actor: "Demo Owner", target: "Gulberg Cafe", created_at: now() },
          ],
        },
      }),
    }),
    getPlatformHealth: builder.query<{ api: string; database: string }, void>({
      queryFn: () => ({ data: { api: "Demo mode", database: "Local mock data" } }),
    }),
    activateRestaurant: builder.mutation<PlatformRestaurantDto, string>({
      queryFn: (id) => {
        const restaurant = demoData.platformRestaurants.find((entry) => entry.id === id);
        if (!restaurant) return { error: { message: "Restaurant not found in the demo data." } };
        restaurant.status = "ACTIVE";
        return { data: copy(restaurant) };
      },
      invalidatesTags: ["Platform"],
    }),
  }),
});

export const {
  useGetRestaurantStatusQuery,
  useGetBranchesQuery,
  useGetTablesQuery,
  useGetBranchOrdersQuery,
  useGetMenuQuery,
  useGetStaffQuery,
  useCreateTableMutation,
  useToggleTableStatusMutation,
  useUpdateOrderStatusMutation,
  useUpdateMenuAvailabilityMutation,
  useCreateCategoryMutation,
  useAddMenuItemMutation,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useCreateBranchMutation,
  useUpdateBranchMutation,
  useCreatePublicSessionMutation,
  usePlaceOrderMutation,
  useUpdateRestaurantProfileMutation,
  useCompleteRestaurantOnboardingMutation,
  useGetPlatformRestaurantsQuery,
  useGetPlatformAuditLogsQuery,
  useGetPlatformHealthQuery,
  useActivateRestaurantMutation,
} = apiSlice;

export type {
  BranchDto,
  BranchOrder,
  BranchTable,
  MenuCategoryDto,
  MenuItemDto,
  PlatformRestaurantDto,
  RestaurantData,
  RestaurantStatus,
  StaffMemberDto,
};
