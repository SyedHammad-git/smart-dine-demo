"use client";

/**
 * Smart Dine — Manager Dashboard
 * ---------------------------------------------------------------------------
 * Standalone page for a restaurant MANAGER (scoped to one assigned restaurant).
 * Same stack + design language as the owner dashboard:
 *   Next.js (app router) · Tailwind CSS · framer-motion · lucide-react
 *
 * Operational records are loaded from FastAPI; unsupported datasets render empty states.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import {
  useAddMenuItemMutation,
  useCreateCategoryMutation,
  useCreatePublicSessionMutation,
  useGetBranchOrdersQuery,
  useGetBranchesQuery,
  useGetMenuQuery,
  useGetStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useGetTablesQuery,
  usePlaceOrderMutation,
  useToggleTableStatusMutation,
  useUpdateMenuAvailabilityMutation,
  useUpdateOrderStatusMutation,
  useUpdateRestaurantProfileMutation,
  type StaffMemberDto,
  type BranchOrder,
  type BranchTable,
  type RestaurantStatus,
} from "../../../store/apiSlice";
import { useRestaurantBranch } from "../../../hooks/useRestaurantBranch";
import { useAuthUser } from "@/components/auth/AuthUserProvider";
import { CompactDemoSwitcher } from "@/components/demo/CompactDemoSwitcher";
import { inviteStaffAction } from "../dashboard/actions";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BarChart3,
  Bell,
  Ban,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock3,
  Copy,
  Drumstick,
  Flame,
  Grid2X2,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  Phone,
  Pizza,
  Plus,
  Sandwich,
  Search,
  Settings,
  ShoppingBag,
  Soup,
  Store,
  TrendingUp,
  UserRound,
  Users,
  Utensils,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Config                                                                    */
/* -------------------------------------------------------------------------- */

/** Shared atmospheric photo used behind every section banner — keeps every page on-brand. */
const BANNER_IMAGE =
  "https://images.unsplash.com/photo-1722739541715-1d59cde9cca4?auto=format&fit=crop&w=2000&q=85";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

type Section =
  | "Dashboard"
  | "Orders"
  | "Menu Management"
  | "Tables"
  | "Staff Management"
  | "Reservations"
  | "Reports"
  | "Notifications"
  | "Restaurant Profile"
  | "Settings"
  | "My Profile";

type ManagerProfile = { name: string; email: string; phone: string; photo: string };
type OrderStatus = "New" | "Preparing" | "Ready" | "Completed";
type TableStatus = "available" | "occupied" | "bill_requested" | "settling" | "out_of_service";
type RevenueRange = "today" | "week" | "month";
type StaffRole = "MANAGER" | "WAITER" | "KITCHEN" | "CASHIER";

type Order = { id: string; displayId: string; table: string; items: string[]; amount: number; status: OrderStatus; time: string };
type FloorTable = { id: string; tableNumber: string; qrPublicId: string; name: string; seats: number; status: TableStatus };
type MenuItem = { id: string; name: string; category: string; price: number; available: boolean; description: string; image?: string; unavailableSince?: number };
type StaffMember = { id: string; name: string; email: string; role: StaffRole; onShift: boolean; shift: string };
type Reservation = { time: string; name: string; guests: number; table: string; status: "Confirmed" | "Pending"; note?: string };
type NotificationItem = { id: number; title: string; detail: string; time: string; unread: boolean };
type PopularItem = { name: string; category: string; orders: number; revenue: number; icon: LucideIcon; image: string };

/* -------------------------------------------------------------------------- */
/*  Navigation                                                                */
/* -------------------------------------------------------------------------- */

type NavItem = { label: Section; icon: LucideIcon };

const workspaceNav: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Orders", icon: ClipboardList },
  { label: "Menu Management", icon: Utensils },
  { label: "Tables", icon: Grid2X2 },
  { label: "Staff Management", icon: Users },
  { label: "Reservations", icon: CalendarDays },
];

const managementNav: NavItem[] = [
  { label: "Reports", icon: BarChart3 },
  { label: "Notifications", icon: Bell },
  { label: "Restaurant Profile", icon: Store },
  { label: "Settings", icon: Settings },
];

/* -------------------------------------------------------------------------- */
/*  Empty datasets for unsupported reporting features                         */
/* -------------------------------------------------------------------------- */

const TODAY_ORDERS = 0;

const revenueRanges: Record<
  RevenueRange,
  { tab: string; label: string; caption: string; change: string; compare: string; data: { label: string; value: number }[] }
> = {
  today: {
    tab: "Today",
    label: "Today's Revenue",
    caption: "Hourly sales so far today",
    change: "No data",
    compare: "",
    data: [],
  },
  week: {
    tab: "Week",
    label: "Weekly Revenue",
    caption: "Daily sales · last 7 days",
    change: "No data",
    compare: "",
    data: [],
  },
  month: {
    tab: "Month",
    label: "Monthly Revenue",
    caption: "Weekly sales · this month",
    change: "No data",
    compare: "",
    data: [],
  },
};

const sumOf = (data: { value: number }[]) => data.reduce((total, point) => total + point.value, 0);
const TODAY_REVENUE = sumOf(revenueRanges.today.data);

const popularItems: PopularItem[] = [];
const activities: { title: string; detail: string; time: string; icon: LucideIcon }[] = [];
const reservations: Reservation[] = [];
const initialNotifications: NotificationItem[] = [];

/* -------------------------------------------------------------------------- */
/*  Helpers & shared style tokens                                             */
/* -------------------------------------------------------------------------- */

const formatRs = (amount: number) => `Rs. ${amount.toLocaleString("en-US")}`;

function managerOrderStatus(status: BranchOrder["status"]): OrderStatus {
  if (status === "NEW") return "New";
  if (status === "ACCEPTED" || status === "PREPARING") return "Preparing";
  if (status === "READY") return "Ready";
  return "Completed";
}

const timeAgo = (timestamp: number) => {
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60_000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return hours === 1 ? "1 hr ago" : `${hours} hrs ago`;
};

const compactRs = (amount: number) => {
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(2)}M`;
  if (amount >= 1_000) return `${(amount / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(amount);
};

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B4A32]/40";
const inputClass =
  "h-11 w-full rounded-[12px] border border-[#e8e1db] bg-white px-3 text-[10px] outline-none transition focus:border-[#6b4a32]";
const labelClass = "mb-1.5 block text-[8px] font-bold uppercase tracking-[.12em] text-[#766b63]";

const sectionMeta: Record<Section, { eyebrow: string; title: string; description: string }> = {
  Dashboard: { eyebrow: "", title: "", description: "" },
  Orders: { eyebrow: "Service · Main Branch", title: "Orders.", description: "Follow every order from the moment it is placed until it reaches the table." },
  "Menu Management": { eyebrow: "Menu · Main Branch", title: "Menu Management.", description: "Update prices, descriptions and availability for the dishes your guests see." },
  Tables: { eyebrow: "Floor · Main Branch", title: "Tables.", description: "See the whole dining floor at a glance and set each table's status." },
  "Staff Management": { eyebrow: "People · Main Branch", title: "Staff Management.", description: "Your team, their roles and who is on shift right now." },
  Reservations: { eyebrow: "Bookings · Today", title: "Reservations.", description: "Upcoming bookings for tonight, with table assignments and guest notes." },
  Reports: { eyebrow: "Insights · Main Branch", title: "Reports.", description: "Sales, order volume and best-selling dishes for your restaurant." },
  Notifications: { eyebrow: "Alerts · Main Branch", title: "Notifications.", description: "Orders, kitchen updates and reservation reminders as they happen." },
  "Restaurant Profile": { eyebrow: "Profile · Main Branch", title: "Restaurant Profile.", description: "The details guests see about your restaurant." },
  "My Profile": { eyebrow: "Account · Manager", title: "My Profile.", description: "Update your photo, personal details, password and alert preferences." },
  Settings: { eyebrow: "Configuration · Main Branch", title: "Settings.", description: "Choose how alerts and guest-facing options work for your restaurant." },
};

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function ManagerDashboardPage() {
  const { role } = useAuthUser();
  const { branchId: statusBranchId, restaurantId, restaurant } = useRestaurantBranch();
  const branchesQuery = useGetBranchesQuery(restaurantId ?? "", { skip: !restaurantId });
  const branchId = statusBranchId ?? branchesQuery.data?.branches[0]?.id;
  const managerRole = role;
  const restaurantName = restaurant?.name ?? "";
  const restaurantCity = restaurant?.city ?? "";
  const ordersQuery = useGetBranchOrdersQuery(
    { branchId: branchId ?? "", activeOnly: false },
    { skip: !branchId, pollingInterval: 10000, refetchOnFocus: true },
  );
  const menuQuery = useGetMenuQuery(branchId ?? "", {
    skip: !branchId,
    pollingInterval: 30000,
  });
  const tablesQuery = useGetTablesQuery(branchId ?? "", {
    skip: !branchId,
    pollingInterval: 10000,
  });
  const staffQuery = useGetStaffQuery(branchId ?? "", { skip: !branchId });
  const [createSession] = useCreatePublicSessionMutation();
  const [submitOrder] = usePlaceOrderMutation();
  const [setTableStatusMutation] = useToggleTableStatusMutation();
  const [setMenuAvailability] = useUpdateMenuAvailabilityMutation();
  const [createCategory, { isLoading: isCreatingCategory }] = useCreateCategoryMutation();
  const [addMenuItem, { isLoading: isAddingMenuItem }] = useAddMenuItemMutation();
  const [updateOrderStatus] = useUpdateOrderStatusMutation();
  const [updateRestaurantProfile] = useUpdateRestaurantProfileMutation();
  const staffMembers = useMemo<StaffMember[]>(
    () => (staffQuery.data?.staff ?? []).map((member: StaffMemberDto) => ({
      id: member.id,
      name: member.name,
      email: member.email,
      role: member.role as StaffRole,
      onShift: member.status === "ACTIVE",
      shift: member.status === "ACTIVE" ? "Active" : "Inactive",
    })),
    [staffQuery.data],
  );
  const staffCounts = useMemo(() => ({
    total: staffMembers.length,
    active: staffMembers.filter((member) => member.onShift).length,
    waiters: staffMembers.filter((member) => member.role === "WAITER").length,
    chefs: staffMembers.filter((member) => member.role === "KITCHEN").length,
  }), [staffMembers]);
  const sharedOrders = ordersQuery.data?.orders ?? [];
  const tables = useMemo<FloorTable[]>(
    () =>
      (tablesQuery.data?.tables ?? []).map((table) => ({
        id: table.id,
        tableNumber: table.table_number,
        qrPublicId: table.qr_public_id,
        name: `Table ${table.table_number}`,
        seats: table.capacity,
        status: table.status.toLowerCase() as TableStatus,
      })),
    [tablesQuery.data],
  );
  const menuItems = useMemo<MenuItem[]>(
    () =>
      menuQuery.data?.menu.flatMap((category) =>
        category.items.map((item) => ({
          id: item.id,
          name: item.name,
          category: category.category_name,
          price: item.price,
          available: item.is_available,
          description: item.description ?? "",
          image: item.image_url ?? "",
        })),
      ) ?? [],
    [menuQuery.data],
  );
  const [activeSection, setActiveSection] = useState<Section>("Dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Persistent sidebar visibility on desktop (lg+). Independent of mobileMenuOpen,
  // which only ever drives the small-screen overlay drawer.
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [addItemOpen, setAddItemOpen] = useState(false);
  const [menuSubmitError, setMenuSubmitError] = useState("");
  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const greeting = "Welcome, Syed";
  const todayLabel = "";
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [profile, setProfile] = useState<ManagerProfile>({
    name: "",
    email: "",
    phone: "",
    photo: "",
  });
  const displayProfile = {
    ...profile,
    name: profile.name || "Syed Hammad",
    email: profile.email || "demo@smartdine.local",
    photo: profile.photo,
  };
  const notificationsRef = useRef<HTMLDivElement>(null);

  const orders = useMemo<Order[]>(
    () =>
      sharedOrders.map((order) => ({
        id: order.id,
        displayId: order.order_number,
        table: `Table ${order.table_number}`,
        items: order.items.map((item) => `${item.name} ×${item.quantity}`),
        amount: order.total,
        status: managerOrderStatus(order.status),
        time: order.created_at ? timeAgo(new Date(order.created_at).getTime()) : "Just now",
      })),
    [sharedOrders],
  );

  const tableCounts = useMemo(
    () => ({
      available: tables.filter((table) => table.status === "available").length,
      occupied: tables.filter((table) => table.status === "occupied").length,
      reserved: tables.filter((table) => table.status === "bill_requested" || table.status === "settling").length,
    }),
    [tables],
  );

  const unreadCount = notifications.filter((item) => item.unread).length;

  // Escape closes the drawer / notifications; outside click closes notifications.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMobileMenuOpen(false);
      setShowNotifications(false);
    };
    const onPointerDown = (event: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, []);

  function selectSection(section: Section) {
    setActiveSection(section);
    setMobileMenuOpen(false);
    setShowNotifications(false);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setTableStatus(id: string, status: TableStatus) {
    void setTableStatusMutation({
      tableId: id,
      status: status.toUpperCase() as BranchTable["status"],
    });
  }

  function toggleMenuItem(item: MenuItem) {
    if (!branchId) return;
    void setMenuAvailability({
      branchId,
      itemId: item.id,
      isAvailable: !item.available,
    });
  }

  async function createOrder(tableId: string, item: MenuItem, quantity: number) {
    if (!branchId) return;
    const table = tables.find((candidate) => candidate.id === tableId);
    if (!table) return;
    try {
      const session = await createSession({ qr_public_id: table.qrPublicId }).unwrap();
      await submitOrder({
        table_session_id: session.session_id,
        table_id: table.id,
        items: [{ menu_item_id: item.id, quantity }],
      }).unwrap();
      setNewOrderOpen(false);
      selectSection("Orders");
    } catch {
      setActiveSection("Orders");
    }
  }

  function changeOrderStatus(orderId: string, status: OrderStatus) {
    const backendStatus: BranchOrder["status"] =
      status === "Completed" ? "DELIVERED" : status.toUpperCase() as BranchOrder["status"];
    void updateOrderStatus({ orderId, status: backendStatus });
  }

  async function addNewMenuItem(item: Omit<MenuItem, "id">): Promise<boolean> {
    const payload = { branchId, ...item };
    console.log("Form payload:", payload);
    if (!branchId) {
      setMenuSubmitError("Branch information is still loading. Try again shortly.");
      return false;
    }
    setMenuSubmitError("");
    try {
      let category = menuQuery.data?.menu.find(
        (entry) => entry.category_name.toLowerCase() === item.category.toLowerCase(),
      );
      if (!category) {
        const created = await createCategory({ branchId, name: item.category }).unwrap();
        category = { category_id: created.category.id, category_name: created.category.name, items: [] };
      }
      await addMenuItem({
        branchId,
        data: {
          name: item.name,
          description: item.description,
          image_url: item.image || null,
          price: item.price,
          category_id: category.category_id,
        },
      }).unwrap();
      setAddItemOpen(false);
      selectSection("Menu Management");
      return true;
    } catch (error) {
      console.error("[addNewMenuItem] failed", error);
      setMenuSubmitError(error instanceof Error ? error.message : "Unable to create menu item.");
      setActiveSection("Menu Management");
      return false;
    }
  }

  function openAddMenuItem() {
    setMenuSubmitError("");
    setAddItemOpen(true);
  }

  async function saveRestaurantDetails(data: Record<string, unknown>) {
    if (!restaurantId) return false;
    try {
      await updateRestaurantProfile({ id: restaurantId, data }).unwrap();
      return true;
    } catch {
      return false;
    }
  }

  function markAllRead() {
    setNotifications((current) => current.map((item) => ({ ...item, unread: false })));
  }

  return (
    <main className="min-h-screen bg-[#FDFBF7] text-[#2b211b]">
      {/* Full-width header — sits above the sidebar and main content. */}
      <header className="sticky top-0 z-50 w-full border-b border-[#E8E1DB] bg-white">
        <div className="flex h-[68px] w-full items-center gap-3 px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => {
              // Below lg: opens/closes the overlay drawer. At lg+: collapses/expands
              // the persistent sidebar. Each screen size only ever reads its own flag.
              setMobileMenuOpen((value) => !value);
              setSidebarOpen((value) => !value);
            }}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[#E8E1DB] text-[#6b4a32] transition hover:border-[#6B4A32] hover:bg-[#F4EEE9] ${focusRing}`}
            aria-label={mobileMenuOpen || sidebarOpen ? "Hide navigation" : "Show navigation"}
            aria-expanded={mobileMenuOpen || sidebarOpen}
          >
            <Menu size={18} strokeWidth={1.8} />
          </button>

          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#4A2E1B] text-white">
              <Utensils size={15} strokeWidth={1.8} />
            </div>
            <div className="leading-tight">
              <p className="font-display text-[16px] font-semibold text-[#4A2E1B]">Smart Dine</p>
              <p className="text-[7px] font-bold uppercase tracking-[0.18em] text-[#a8896f]">Manager Console</p>
            </div>
          </div>

          <div className="mx-auto hidden w-full max-w-[480px] flex-1 md:block">
            <label className="flex h-10 items-center gap-2.5 rounded-full border border-[#E8E1DB] bg-[#F4EEE9]/60 px-4 text-[#766b63] transition focus-within:border-[#6B4A32]">
              <Search size={14} strokeWidth={1.8} className="shrink-0 text-[#a8896f]" />
              <input
                type="text"
                placeholder="Search orders, tables, or menu items…"
                className="h-full w-full bg-transparent text-[10px] outline-none placeholder:text-[#a8896f]"
              />
            </label>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-[#E8E1DB] bg-[#FAF8F6] px-3 py-1.5 md:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981]/40" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
              </span>
              <span className="text-[8px] font-bold uppercase tracking-[0.14em] text-[#4A2E1B]">Console Online</span>
            </div>

            <div className="hidden h-8 w-px bg-[#E8E1DB] md:block" />
            <div ref={notificationsRef} className="relative">
              <button
                onClick={() => setShowNotifications((value) => !value)}
                className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E8E1DB] text-[#6b4a32] transition hover:border-[#6B4A32] hover:bg-[#F4EEE9] ${focusRing}`}
                aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
                aria-expanded={showNotifications}
              >
                <Bell size={17} strokeWidth={1.7} />
                {unreadCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute right-[7px] top-[7px] h-2 w-2 rounded-full border-2 border-white bg-[#E11D48]"
                  />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    className="absolute right-0 top-[calc(100%+14px)] w-[320px] max-w-[calc(100vw-2rem)] rounded-[18px] border border-[#e8e1db] bg-white p-4 text-[#2b211b] shadow-[0_18px_50px_rgba(43,33,27,0.10)]"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <p className="font-display text-[17px] font-semibold text-[#6b4a32]">Notifications</p>
                        <p className="mt-0.5 text-[8px] uppercase tracking-[0.13em] text-[#a8896f]">Live operational alerts</p>
                      </div>
                      <span className="rounded-full border border-[#6b4a32]/20 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.12em] text-[#6b4a32]">
                        {unreadCount} new
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {notifications.slice(0, 4).map((item) => (
                        <div
                          key={item.id}
                          className={`rounded-[14px] border p-3 ${item.unread ? "border-[#6B4A32]/50" : "border-[#e8e1db]"}`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-[10px] font-semibold">{item.title}</p>
                            {item.unread && <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6B4A32]" />}
                          </div>
                          <p className="mt-1 text-[9px] leading-4 text-[#766b63]">{item.detail}</p>
                          <p className="mt-1.5 text-[8px] uppercase tracking-[0.1em] text-[#a8896f]">{item.time}</p>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => selectSection("Notifications")}
                      className={`mt-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[#6B4A32] text-[8px] font-bold uppercase tracking-[0.12em] text-[#6B4A32] transition hover:bg-[#6B4A32] hover:text-white ${focusRing}`}
                    >
                      View all notifications
                      <ChevronRight size={12} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="hidden h-8 w-px bg-[#E8E1DB] sm:block" />

            <CompactDemoSwitcher />

            <button
              type="button"
              onClick={() => selectSection("My Profile")}
              className={`flex items-center gap-2.5 rounded-full py-0.5 pr-1 text-left transition sm:pr-3 hover:bg-[#F4EEE9] ${focusRing}`}
              aria-label="Open my profile"
              title="My profile"
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-[#F4EEE9] text-[#6b4a32] ${
                  activeSection === "My Profile" ? "border-[#6B4A32] ring-2 ring-[#6B4A32]/25" : "border-[#E8E1DB]"
                }`}
              >
                {displayProfile.photo ? (
                  <img src={displayProfile.photo} alt={displayProfile.name} className="h-full w-full object-cover" />
                ) : (
                  <UserRound size={16} strokeWidth={1.7} />
                )}
              </span>
              <span className="hidden sm:block">
                <span className="block text-[10px] font-bold text-[#2B211B]">{restaurantName}</span>
                <span className="mt-0.5 block text-[8px] text-[#a8896f]">{restaurantCity}</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="lg:flex">
      {/* Persistent sidebar — desktop (lg+). Collapses via the header's nav toggle. */}
      <aside
        className={`hidden shrink-0 overflow-hidden border-r border-[#E8E1DB] bg-[#FCFBFA] transition-[width] duration-300 ease-in-out lg:block ${
          sidebarOpen ? "lg:w-[264px]" : "lg:w-0 lg:border-r-0"
        }`}
      >
        <div className="h-full w-[264px]">
          <SidebarBody activeSection={activeSection} onSelect={selectSection} unread={unreadCount} profile={displayProfile} role={managerRole} />
        </div>
      </aside>

      {/* Sidebar drawer — mobile / tablet only */}
      <AnimatePresence>
          {mobileMenuOpen && (
          <>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-x-0 bottom-0 top-[68px] z-[40] bg-[#2b211b]/35 backdrop-blur-[2px] lg:hidden"
              aria-label="Close menu"
            />
            <motion.aside
              initial={{ x: -264 }}
              animate={{ x: 0 }}
              exit={{ x: -264 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="fixed bottom-0 left-0 top-[68px] z-[45] w-[264px] max-w-[85vw] border-r border-[#6B4A32]/20 bg-[#FCFBFA] shadow-[18px_0_50px_rgba(43,33,27,0.14)] lg:hidden"
            >
              <SidebarBody
                activeSection={activeSection}
                onSelect={selectSection}
                unread={unreadCount}
                profile={displayProfile}
                role={managerRole}
                onClose={() => setMobileMenuOpen(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* Active workspace */}
        <section className="w-full flex-1 bg-[#FDFBF7] px-4 py-7 sm:px-7 sm:py-8 lg:px-10 lg:py-9">
          <div className="mx-auto max-w-[1500px]">
            {activeSection === "Dashboard" && (
              <DashboardView
                greeting={greeting}
                restaurantName={restaurantName}
                todayLabel={todayLabel}
                orders={orders}
                tables={tables}
                tableCounts={tableCounts}
                staffMembers={staffMembers}
                staffCounts={staffCounts}
                onNewOrder={() => setNewOrderOpen(true)}
                onStatus={changeOrderStatus}
                onSelect={selectSection}
              />
            )}
            {activeSection === "Orders" && <OrdersView orders={orders} onStatus={changeOrderStatus} />}
            {activeSection === "Menu Management" && (
              <MenuView items={menuItems} onAdd={openAddMenuItem} onToggle={toggleMenuItem} />
            )}
            {activeSection === "Tables" && <TablesView tables={tables} counts={tableCounts} onStatus={setTableStatus} />}
            {activeSection === "Staff Management" && (
              <StaffView members={staffMembers} counts={staffCounts} isLoading={staffQuery.isLoading} hasError={staffQuery.isError} />
            )}
            {activeSection === "Reservations" && <ReservationsView />}
            {activeSection === "Reports" && <ReportsView />}
            {activeSection === "Notifications" && <NotificationsView items={notifications} onMarkAllRead={markAllRead} />}
            {activeSection === "Restaurant Profile" && (
              <ProfileView key={restaurant?.name ?? ""} restaurant={restaurant} onSave={saveRestaurantDetails} />
            )}
            {activeSection === "Settings" && <SettingsView />}
            {activeSection === "My Profile" && (
              <MyProfileView
                profile={displayProfile}
                role={managerRole}
                restaurantName={restaurantName}
                restaurantCity={restaurantCity}
                onSave={setProfile}
              />
            )}
          </div>
        </section>

        <footer className="border-t border-[#D9B49A] bg-white">
          <div className="flex min-h-[58px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6B4A32]" />
              <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#766b63]">Restaurant system operational</span>
            </div>
            <span className="hidden text-[8px] uppercase tracking-[0.13em] text-[#a8896f] sm:block">
              Smart Dine · Manager Console
            </span>
          </div>
        </footer>
      </div>
      </div>

      <AnimatePresence>
        {addItemOpen && (
          <AddItemModal
            onClose={() => setAddItemOpen(false)}
            onAdd={addNewMenuItem}
            error={menuSubmitError}
            isSubmitting={isCreatingCategory || isAddingMenuItem}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {newOrderOpen && (
          <NewOrderModal
            tables={tables}
            menuItems={menuItems}
            onClose={() => setNewOrderOpen(false)}
            onCreate={createOrder}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/*  Sidebar                                                                   */
/* -------------------------------------------------------------------------- */

function SidebarBody({
  activeSection,
  onSelect,
  unread,
  profile,
  role,
  onClose,
}: {
  activeSection: Section;
  onSelect: (section: Section) => void;
  unread: number;
  profile: ManagerProfile;
  role: string;
  onClose?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[63px] shrink-0 items-center justify-between border-b border-[#e8e1db] px-5">
        <Brand />
        {onClose && (
          <button
            onClick={onClose}
            className={`flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e1db] text-[#6b4a32] transition hover:border-[#6B4A32] hover:bg-[#F4EEE9] ${focusRing}`}
            aria-label="Close navigation"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <SidebarNavigation activeSection={activeSection} onSelect={onSelect} unread={unread} />
      </div>

      <div className="shrink-0 border-t border-[#e8e1db] p-4">
        <button
          type="button"
          onClick={() => onSelect("My Profile")}
          className={`flex w-full items-center gap-3 rounded-[16px] border border-[#e8e1db] p-3 text-left transition hover:border-[#6B4A32] hover:bg-[#F4EEE9] ${focusRing}`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#6b4a32] text-white">
            {profile.photo ? <img src={profile.photo} alt="" className="h-full w-full object-cover" /> : <UserRound size={14} strokeWidth={1.7} />}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-bold text-[#2b211b]">{profile.name}</p>
            <p className="mt-0.5 text-[8px] uppercase tracking-[0.1em] text-[#a8896f]">{role}</p>
          </div>
        </button>
        <Link
          href="/"
          className={`mt-2.5 flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#e8e1db] text-[8px] font-bold uppercase tracking-[0.14em] text-[#6b4a32] transition hover:border-[#6b4a32] hover:bg-[#6b4a32] hover:text-white ${focusRing}`}
        >
          <LogOut size={13} strokeWidth={1.8} />
          Back to demo home
        </Link>
      </div>
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <motion.div
        whileHover={{ rotate: -4 }}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#4A2E1B] text-white shadow-[0_6px_16px_rgba(74,46,27,0.35)]"
      >
        <Utensils size={16} strokeWidth={1.8} />
      </motion.div>
      <div>
        <p className="font-display text-[21px] font-semibold leading-none tracking-[-0.01em] text-[#4A2E1B]">Smart Dine</p>
        <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.2em] text-[#a8896f]">Manager Console</p>
      </div>
    </div>
  );
}

function SidebarNavigation({
  activeSection,
  onSelect,
  unread,
}: {
  activeSection: Section;
  onSelect: (section: Section) => void;
  unread: number;
}) {
  const renderItem = (item: NavItem) => {
    const Icon = item.icon;
    const active = activeSection === item.label;
    const badge = item.label === "Notifications" ? unread : 0;

    return (
      <button
        key={item.label}
        onClick={() => onSelect(item.label)}
        aria-current={active ? "page" : undefined}
        className={`group relative flex h-11 w-full items-center gap-3 rounded-[12px] px-3 text-left transition ${focusRing} ${
          active
            ? "bg-[#4A2E1B] text-white shadow-[0_7px_18px_rgba(74,46,27,0.22)] ring-1 ring-inset ring-[#4A2E1B]/35"
            : "text-[#766b63] hover:bg-[#F4EEE9] hover:text-[#6b4a32]"
        }`}
      >
        <Icon size={15} strokeWidth={1.7} />
        <span className="text-[10px] font-semibold tracking-[0.03em]">{item.label}</span>
        {badge > 0 && (
          <span
            className={`ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[8px] font-bold ${
              active ? "bg-[#D4A537] text-[#2B211B]" : "bg-[#6B4A32] text-white"
            }`}
          >
            {badge}
          </span>
        )}
        {active && (
          <>
            <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-white/70" />
            <ChevronRight size={12} className="ml-auto" strokeWidth={1.8} />
          </>
        )}
      </button>
    );
  };

  return (
    <div className="px-3 py-6">
      <p className="mb-3 px-3 text-[8px] font-bold uppercase tracking-[0.22em] text-[#a8896f]">Workspace</p>
      <nav className="space-y-1" aria-label="Workspace">
        {workspaceNav.map(renderItem)}
      </nav>

      <div className="my-6 h-px bg-[#e8e1db]" />

      <p className="mb-3 px-3 text-[8px] font-bold uppercase tracking-[0.22em] text-[#a8896f]">Management</p>
      <nav className="space-y-1" aria-label="Management">
        {managementNav.map(renderItem)}
      </nav>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Shared UI (same patterns as the owner dashboard)                          */
/* -------------------------------------------------------------------------- */

/**
 * Section banner — full-bleed photographic hero, shared by every workspace
 * section so the whole console reads as one premium, consistently-branded product.
 */
function SectionTitle({
  eyebrow,
  title,
  description,
  action,
  icon: Icon = Utensils,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className="relative mb-7 min-h-[220px] overflow-hidden rounded-[28px] shadow-[0_24px_60px_rgba(43,33,27,0.22)]">
      <img src={BANNER_IMAGE} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#2B1810]/92 via-[#2B1810]/80 to-[#2B1810]/45" />

      <div className="relative flex h-full flex-col justify-between gap-5 p-6 sm:p-8 xl:flex-row xl:items-end">
        <div className="flex items-start gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-[14px] border border-white/25 bg-white/10 text-[#e3c9a8] backdrop-blur sm:flex">
            <Icon size={20} strokeWidth={1.6} />
          </div>
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-px w-7 bg-[#e3c9a8]" />
              <span className="text-[8px] font-bold uppercase tracking-[0.25em] text-[#e3c9a8]">{eyebrow}</span>
            </div>
            <h2 className="font-display text-[32px] font-semibold leading-[1.05] tracking-[-0.03em] text-white sm:text-[40px]">
              {title}
            </h2>
            <p className="mt-2 max-w-[560px] text-[10px] leading-6 text-[#e9dcc9] sm:text-[11px]">{description}</p>
          </div>
        </div>
        {action && (
          <div className="relative shrink-0 self-start rounded-full bg-white/95 p-1 shadow-[0_14px_34px_rgba(0,0,0,0.22)] backdrop-blur xl:self-auto">
            {action}
          </div>
        )}
      </div>
    </div>
  );
}

/** Icon shown faded in the corner of each section's banner — reuses the sidebar's own nav icons. */
const sectionIcon: Record<Section, LucideIcon> = {
  Dashboard: LayoutDashboard,
  Orders: ClipboardList,
  "Menu Management": Utensils,
  Tables: Grid2X2,
  "Staff Management": Users,
  Reservations: CalendarDays,
  Reports: BarChart3,
  Notifications: Bell,
  "Restaurant Profile": Store,
  Settings: Settings,
  "My Profile": UserRound,
};

/** Section header for a named section (looks up copy in `sectionMeta`). */
function PageTitle({ section, action }: { section: Section; action?: ReactNode }) {
  const meta = sectionMeta[section];
  return (
    <SectionTitle
      eyebrow={meta.eyebrow}
      title={meta.title}
      description={meta.description}
      action={action}
      icon={sectionIcon[section]}
    />
  );
}

function BlockLabel({ children }: { children: ReactNode }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <span className="h-px w-7 bg-[#6B4A32]" />
      <span className="text-[8px] font-bold uppercase tracking-[0.25em] text-[#6b4a32]">{children}</span>
    </div>
  );
}

function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`overflow-hidden rounded-[22px] border border-[#e8e1db] bg-white shadow-[0_12px_40px_rgba(43,33,27,0.045)] ${className}`}>
      {children}
    </section>
  );
}

function PanelHead({
  title,
  sub,
  action,
  onClick,
}: {
  title: string;
  sub: string;
  action?: string;
  onClick?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#e8e1db] px-5 py-4">
      <div className="min-w-0">
        <h3 className="font-display text-[19px] font-semibold">{title}</h3>
        <p className="mt-1 text-[8px] font-bold uppercase tracking-[.16em] text-[#a8896f]">{sub}</p>
      </div>
      {action && (
        <button
          type="button"
          onClick={onClick}
          className={`shrink-0 rounded-full py-1 text-[8px] font-bold uppercase tracking-[.13em] text-[#6b4a32] transition hover:text-[#4A3222] ${focusRing}`}
        >
          {action} <ChevronRight size={12} className="inline" />
        </button>
      )}
    </div>
  );
}

function PillButton({
  children,
  onClick,
  variant = "outline",
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "outline" | "solid";
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`flex h-11 items-center gap-2 self-start whitespace-nowrap rounded-full px-5 text-[8px] font-bold uppercase tracking-[0.16em] transition xl:self-auto ${focusRing} ${
        variant === "solid"
          ? "bg-[#6B4A32] text-white hover:bg-[#4A3222]"
          : "border border-[#6b4a32] text-[#6b4a32] hover:bg-[#6b4a32] hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function MetricCard({
  icon,
  label,
  value,
  change,
  detail,
  featured = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  change: string;
  detail: string;
  featured?: boolean;
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`rounded-2xl border p-4 shadow-[0_14px_36px_rgba(43,33,27,0.10)] transition ${
        featured
          ? "border-t-2 border-[#6B4A32]/45 bg-[#F7F3EF]"
          : "border-[#E8E1DB] bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e1db] bg-white text-[#6b4a32] transition hover:border-[#6B4A32] hover:bg-[#F4EEE9]">
          {icon}
        </div>
        <span className="rounded-full border border-[#6B4A32]/35 bg-[#F7F3EF] px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-[#4A3222]">
          {change}
        </span>
      </div>

      <p className="mt-5 text-[8px] font-bold uppercase tracking-[0.15em] text-[#a8896f]">{label}</p>
      <p className="mt-1 font-display text-[25px] font-semibold tracking-[-0.025em] text-[#2b211b]">{value}</p>
      <p className="mt-1 text-[9px] text-[#766b63]">{detail}</p>
    </motion.div>
  );
}

function InfoCard({ title, value, detail, progress }: { title: string; value: string; detail: string; progress?: number }) {
  return (
    <div className="rounded-[18px] border border-[#e8e1db] bg-white px-4 py-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-[#a8896f]">{title}</p>
          <p className="mt-1 text-[9px] text-[#766b63]">{detail}</p>
        </div>
        <p className="font-display text-[21px] font-semibold">{value}</p>
      </div>
      {progress !== undefined && (
        <div className="mt-2 h-1 rounded-full bg-[#f1ece8]">
          <div className="h-full rounded-full bg-[#6B4A32]" style={{ width: `${progress}%` }} />
        </div>
      )}
    </div>
  );
}

function QuickAction({
  icon,
  title,
  description,
  onClick,
  solid = false,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  solid?: boolean;
}) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className={`group flex items-center gap-4 rounded-[18px] border p-4 text-left transition ${focusRing} ${
        solid
          ? "border-[#6B4A32] bg-[#6B4A32] hover:bg-[#4A3222]"
          : "border-[#E8E1DB] bg-white hover:border-[#6B4A32]"
      }`}
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
          solid
            ? "border-white/25 bg-white/10 text-white"
            : "border-[#e8e1db] text-[#6b4a32] group-hover:border-[#6B4A32] group-hover:bg-[#F4EEE9]"
        }`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className={`font-display text-[16px] font-semibold ${solid ? "text-white" : "text-[#2b211b]"}`}>{title}</p>
        <p className={`mt-1 text-[8px] uppercase tracking-[0.1em] ${solid ? "text-white/70" : "text-[#a8896f]"}`}>
          {description}
        </p>
      </div>
      <ChevronRight
        size={14}
        strokeWidth={1.7}
        className={`ml-auto shrink-0 transition group-hover:translate-x-0.5 ${
          solid ? "text-white/70" : "text-[#a8896f] group-hover:text-[#6B4A32]"
        }`}
      />
    </motion.button>
  );
}

/**
 * Order status — kept monochrome like the rest of Smart Dine.
 * New (solid) → Preparing (tinted) → Ready (outlined + check) → Completed (muted).
 */
function StatusBadge({ status }: { status: OrderStatus }) {
  const base =
    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.09em]";

  if (status === "New") {
    return (
      <span className={`${base} border-[#6B4A32] bg-[#6B4A32] text-white`}>
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/50" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
        </span>
        New
      </span>
    );
  }
  if (status === "Preparing") {
    return (
      <span className={`${base} border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]`}>
        <Clock3 size={10} strokeWidth={2} />
        Preparing
      </span>
    );
  }
  if (status === "Ready") {
    return (
      <span className={`${base} border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]`}>
        <CheckCircle2 size={10} strokeWidth={2} />
        Ready
      </span>
    );
  }
  return (
    <span className={`${base} border-[#e8e1db] bg-[#F4EEE9] text-[#766B63]`}>
      <span className="h-1.5 w-1.5 rounded-full border border-[#a8896f]" />
      Completed
    </span>
  );
}

/** Small neutral tag (roles, shift state, reservation state). */
function Tag({ children, tone = "outline" }: { children: ReactNode; tone?: "outline" | "solid" | "muted" }) {
  const tones = {
    solid: "border-[#6B4A32]/30 bg-[#F4EEE9] text-[#6B4A32]",
    outline: "border-[#6B4A32]/40 text-[#6B4A32]",
    muted: "border-[#e8e1db] text-[#a8896f]",
  };
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.09em] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

function FilterChips<T extends string>({
  options,
  value,
  onChange,
  counts,
}: {
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
  counts?: Partial<Record<T, number>>;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option)}
            className={`flex h-8 items-center gap-1.5 rounded-full border px-3.5 text-[8px] font-bold uppercase tracking-[0.1em] transition ${focusRing} ${
              active
                ? "border-[#6B4A32] bg-[#6B4A32] text-white"
                : "border-[#e8e1db] bg-white text-[#766b63] hover:border-[#6B4A32] hover:text-[#6B4A32]"
            }`}
          >
            {option}
            {counts && counts[option] !== undefined && (
              <span className={active ? "text-white/75" : "text-[#a8896f]"}>{counts[option]}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-[22px] w-10 shrink-0 rounded-full transition ${focusRing} ${checked ? "bg-[#6B4A32]" : "bg-[#e8e1db]"}`}
    >
      <span
        className={`absolute top-[3px] h-4 w-4 rounded-full bg-white shadow-sm transition-all ${checked ? "left-[21px]" : "left-[3px]"}`}
      />
    </button>
  );
}

function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="p-8 text-center sm:p-12">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#e8e1db] text-[#6B4A32]">
        {icon}
      </div>
      <h4 className="mt-4 font-display text-[20px] font-semibold text-[#2B211B]">{title}</h4>
      <p className="mx-auto mt-2 max-w-[420px] text-[10px] leading-5 text-[#766B63]">{text}</p>
    </div>
  );
}

function DishThumb({ image, icon: Icon, name, size = 52 }: { image: string; icon: LucideIcon; name: string; size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-[#e8e1db] bg-[#F4EEE9] text-[#6b4a32]"
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={name} className="h-full w-full object-cover" />
      ) : (
        <Icon size={Math.round(size * 0.38)} strokeWidth={1.6} />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Dashboard home                                                            */
/* -------------------------------------------------------------------------- */

type TableCounts = { available: number; occupied: number; reserved: number };

const DASHBOARD_HERO_IMAGE =
  "https://images.unsplash.com/photo-1722739541715-1d59cde9cca4?auto=format&fit=crop&w=2000&q=85";

function DashboardView({
  greeting,
  restaurantName,
  todayLabel,
  orders,
  tables,
  tableCounts,
  staffMembers,
  staffCounts,
  onNewOrder,
  onStatus,
  onSelect,
}: {
  greeting: string;
  restaurantName: string;
  todayLabel: string;
  orders: Order[];
  tables: FloorTable[];
  tableCounts: TableCounts;
  staffMembers: StaffMember[];
  staffCounts: { total: number; active: number; waiters: number; chefs: number };
  onNewOrder: () => void;
  onStatus: (id: string, status: OrderStatus) => void;
  onSelect: (section: Section) => void;
}) {
  const activeOrders = orders.filter((order) => order.status !== "Completed").length;
  const revenue = orders.reduce((total, order) => total + order.amount, 0);

  return (
    <>
      <div className="relative overflow-hidden rounded-[28px] shadow-[0_30px_80px_rgba(43,33,27,0.28)] lg:min-h-[240px]">
        <img src={DASHBOARD_HERO_IMAGE} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2B211B]/92 via-[#2B211B]/68 to-[#2B211B]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2B211B]/55 via-transparent to-transparent" />

        <div className="relative flex flex-col justify-between gap-6 p-6 sm:p-8 lg:min-h-[240px] lg:flex-row lg:items-end lg:p-10">
          <div className="max-w-xl">
            <div className="mb-2 flex items-center gap-2">
              <span className="h-px w-7 bg-[#e3c9a8]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#e3c9a8]">Welcome back,</span>
            </div>
            <h2 className="font-display text-[32px] font-semibold leading-[1.05] tracking-[-0.03em] text-white sm:text-[40px]">
              {greeting}{restaurantName ? `, ${restaurantName}` : ""}
            </h2>
            <p className="mt-2 max-w-[480px] text-[10px] leading-6 text-[#e9dcc9] sm:text-[11px]">
              Here&apos;s what&apos;s happening at your restaurant today.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur">
              <CalendarDays size={13} strokeWidth={1.8} />
              {todayLabel ? `Today, ${todayLabel}` : "Today"}
            </span>
            <PillButton onClick={onNewOrder} variant="solid">
              <Plus size={14} />
              New Order
              <ChevronRight size={12} />
            </PillButton>
          </div>
        </div>
      </div>

      {/* Summary cards — sit cleanly below the hero banner */}
      <div className="relative z-10 mb-7 mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={<ClipboardList size={17} />} label="Branch Orders" value={String(orders.length)} change="Live" detail="Loaded from the branch API" />
        <MetricCard icon={<Clock3 size={17} />} label="Active Orders" value={String(activeOrders)} change="Live" detail="New, preparing and ready" />
        <MetricCard icon={<ShoppingBag size={17} />} label="Today's Revenue" value="—" change="No data" detail="Revenue endpoint unavailable" featured />
        <MetricCard
          icon={<Grid2X2 size={17} />}
          label="Available Tables"
          value={`${tableCounts.available} / ${tables.length}`}
          change={`${tables.length ? Math.round((tableCounts.available / tables.length) * 100) : 0}% free`}
          detail={`${tableCounts.occupied} occupied · ${tableCounts.reserved} reserved`}
        />
      </div>

      {/* Quick actions */}
      <div className="mt-7">
        <BlockLabel>Quick actions</BlockLabel>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <QuickAction icon={<Plus size={16} />} title="New Order" description="Send an order to the kitchen" onClick={onNewOrder} solid />
          <QuickAction icon={<ClipboardList size={16} />} title="View Orders" description={`${activeOrders} active right now`} onClick={() => onSelect("Orders")} />
          <QuickAction icon={<Grid2X2 size={16} />} title="Manage Tables" description={`${tableCounts.available} tables free`} onClick={() => onSelect("Tables")} />
          <QuickAction icon={<Users size={16} />} title="Manage Staff" description={`${staffCounts.active} active`} onClick={() => onSelect("Staff Management")} />
        </div>
      </div>

      {/* Orders + activity */}
      <div className="mt-7 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,0.7fr)]">
        <OrderOverview orders={orders} limit={5} onStatus={onStatus} onViewAll={() => onSelect("Orders")} />
        <RecentActivity />
      </div>

      {/* Sales + tables */}
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <SalesOverview />
        <TableOverview tables={tables} counts={tableCounts} onManage={() => onSelect("Tables")} />
      </div>

      {/* Popular items + staff */}
      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,0.7fr)]">
        <PopularItems onViewAll={() => onSelect("Menu Management")} />
        <StaffOverview staffMembers={staffMembers} staffCounts={staffCounts} onManage={() => onSelect("Staff Management")} />
      </div>

      {/* Closing flourish */}
      <div className="relative mt-5 flex items-center justify-between gap-6 overflow-hidden rounded-[22px] border border-[#e8e1db] bg-[#F7F3EF] px-6 py-5 sm:px-8">
        <div>
          <p className="font-display text-[19px] italic leading-tight text-[#4A2E1B]">
            &ldquo;Great service builds loyalty.&rdquo;
          </p>
          <p className="mt-1.5 text-[8px] font-bold uppercase tracking-[0.16em] text-[#a8896f]">
            Fast · Accurate · Delicious
          </p>
        </div>
        <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#6B4A32]/30 bg-white text-[#6b4a32] sm:flex">
          <TrendingUp size={17} strokeWidth={1.7} />
        </div>
      </div>
    </>
  );
}

/* ------------------------------ Order overview ----------------------------- */

const orderFilters = ["All", "New", "Preparing", "Ready", "Completed"] as const;
type OrderFilter = (typeof orderFilters)[number];

function OrderOverview({ orders, limit, onStatus, onViewAll }: { orders: Order[]; limit?: number; onStatus: (id: string, status: OrderStatus) => void; onViewAll?: () => void }) {
  const [filter, setFilter] = useState<OrderFilter>("All");

  const counts: Record<OrderFilter, number> = {
    All: orders.length,
    New: orders.filter((order) => order.status === "New").length,
    Preparing: orders.filter((order) => order.status === "Preparing").length,
    Ready: orders.filter((order) => order.status === "Ready").length,
    Completed: orders.filter((order) => order.status === "Completed").length,
  };

  const filtered = orders.filter((order) => filter === "All" || order.status === filter);
  const visible = limit ? filtered.slice(0, limit) : filtered;

  return (
    <Panel>
      <PanelHead
        title="Order Overview"
        sub={limit ? "Latest orders · live service" : `${orders.length} most recent orders`}
        action={onViewAll ? "View all" : undefined}
        onClick={onViewAll}
      />
      <div className="border-b border-[#e8e1db] px-5 py-3">
        <FilterChips options={orderFilters} value={filter} onChange={setFilter} counts={counts} />
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<ClipboardList size={18} />}
          title={`No ${filter.toLowerCase()} orders`}
          text="New orders will appear here the moment they are placed."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left">
            <thead>
              <tr className="border-b border-[#E8E1DB] bg-[#FAF8F6]">
                <th className="px-5 py-3 text-[8px] font-bold uppercase tracking-[0.14em] text-[#a8896f]">Order ID</th>
                <th className="px-4 py-3 text-[8px] font-bold uppercase tracking-[0.14em] text-[#a8896f]">Table</th>
                <th className="px-4 py-3 text-[8px] font-bold uppercase tracking-[0.14em] text-[#a8896f]">Items</th>
                <th className="px-4 py-3 text-[8px] font-bold uppercase tracking-[0.14em] text-[#a8896f]">Amount</th>
                <th className="px-4 py-3 text-[8px] font-bold uppercase tracking-[0.14em] text-[#a8896f]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E1DB]">
              {visible.map((order) => (
                <tr key={order.id} className="transition hover:bg-[#FFFBF8]">
                  <td className="px-5 py-3.5">
                    <p className="font-display text-[14px] font-semibold text-[#6b4a32]">{order.displayId}</p>
                    <p className="mt-0.5 text-[8px] text-[#a8896f]">{order.time}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[10px] font-semibold text-[#2b211b]">{order.table}</td>
                  <td className="px-4 py-3.5 text-[9px] text-[#766b63]">{order.items.join(" · ")}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[10px] font-semibold text-[#2b211b]">{formatRs(order.amount)}</td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <StatusBadge status={order.status} />
                    <select
                      aria-label={`Update status for order ${order.id}`}
                      value={order.status}
                      onChange={(event: ChangeEvent<HTMLSelectElement>) => onStatus(order.id, event.target.value as OrderStatus)}
                      className="ml-2 h-7 rounded-full border border-[#e8e1db] bg-white px-2 text-[8px] font-semibold text-[#6b4a32] outline-none focus:border-[#6b4a32]"
                    >
                      {orderFilters.filter((status) => status !== "All").map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {limit && filtered.length > limit && (
        <div className="border-t border-[#e8e1db] px-5 py-3 text-[8px] font-bold uppercase tracking-[0.1em] text-[#a8896f]">
          Showing {limit} of {filtered.length} {filter === "All" ? "" : filter.toLowerCase() + " "}orders
        </div>
      )}
    </Panel>
  );
}

/* ------------------------------ Recent activity ---------------------------- */

function RecentActivity() {
  return (
    <Panel>
      <PanelHead title="Recent Activity" sub="Latest events" />
      {activities.length === 0 ? (
        <p className="px-5 py-8 text-center text-[9px] text-[#a8896f]">Activity feed is not available from the current API.</p>
      ) : <ul className="space-y-5 p-5">
        {activities.map((activity) => {
          const Icon = activity.icon;
          return (
            <li key={activity.title} className="flex gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e8e1db] text-[#6b4a32]">
                <Icon size={13} strokeWidth={1.7} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold leading-4">{activity.title}</p>
                <p className="mt-1 text-[9px] leading-4 text-[#766b63]">{activity.detail}</p>
                <p className="mt-1 text-[8px] uppercase tracking-[.1em] text-[#a8896f]">{activity.time}</p>
              </div>
            </li>
          );
        })}
      </ul>}
    </Panel>
  );
}

/* ------------------------------ Table overview ----------------------------- */

const tableTone: Record<TableStatus, { box: string; number: string; label: string; icon: string }> = {
  available: { box: "border-[#A7F3D0] bg-[#ECFDF5]", number: "text-[#064E3B]", label: "text-[#064E3B]/80", icon: "text-[#059669]" },
  occupied: { box: "border-[#FECACA] bg-[#FEE2E2]", number: "text-[#991B1B]", label: "text-[#991B1B]/80", icon: "text-[#DC2626]" },
  bill_requested: { box: "border-[#FDE68A] bg-[#FEF3C7]", number: "text-[#92400E]", label: "text-[#92400E]/80", icon: "text-[#D97706]" },
  settling: { box: "border-[#FDBA74] bg-[#FFF7ED]", number: "text-[#9A3412]", label: "text-[#9A3412]/80", icon: "text-[#EA580C]" },
  out_of_service: { box: "border-[#D6D3D1] bg-[#F5F5F4]", number: "text-[#57534E]", label: "text-[#57534E]/80", icon: "text-[#78716C]" },
};

const tableLabel: Record<TableStatus, string> = { available: "Available", occupied: "Occupied", bill_requested: "Bill requested", settling: "Settling", out_of_service: "Out of service" };

function TableLegend({ counts }: { counts: TableCounts }) {
  const items: { status: TableStatus; count: number }[] = [
    { status: "available", count: counts.available },
    { status: "occupied", count: counts.occupied },
    { status: "bill_requested", count: counts.reserved },
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {items.map(({ status, count }) => (
        <div key={status} className="flex items-center gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-full border ${tableTone[status].box}`} />
          <span className="text-[8px] uppercase tracking-[0.1em] text-[#766b63]">{tableLabel[status]}</span>
          <span className="font-mono text-[9px] font-semibold text-[#6b4a32]">{count}</span>
        </div>
      ))}
    </div>
  );
}

function TableOverview({ tables, counts, onManage }: { tables: FloorTable[]; counts: TableCounts; onManage: () => void }) {
  const occupancy = tables.length ? Math.round((counts.occupied / tables.length) * 100) : 0;

  return (
    <Panel>
      <PanelHead title="Table Overview" sub="Live floor status" action="Manage" onClick={onManage} />
      <div className="border-b border-[#e8e1db] px-5 py-3">
        <TableLegend counts={counts} />
      </div>

      <ul className="grid grid-cols-3 gap-2.5 p-4 sm:grid-cols-5 sm:p-5">
        {tables.map((table) => {
          const tone = tableTone[table.status];
          return (
            <li
              key={table.id}
              title={`${table.name} — ${tableLabel[table.status]} · ${table.seats} seats`}
              aria-label={`${table.name}, ${tableLabel[table.status]}, ${table.seats} seats`}
              className={`rounded-[14px] border px-3 py-2.5 ${tone.box}`}
            >
              <Users size={13} strokeWidth={2} className={`mb-1.5 ${tone.icon}`} />
              <p className={`font-display text-[21px] font-semibold leading-none ${tone.number}`}>
                {table.tableNumber}
              </p>
              <p className={`mt-1.5 truncate text-[8px] font-bold uppercase tracking-[0.06em] ${tone.label}`}>
                {tableLabel[table.status]}
              </p>
              <p className={`mt-0.5 text-[8px] ${tone.label}`}>
                {table.seats} seats
              </p>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-[#e8e1db] px-5 py-4">
        <div className="mb-2 flex items-center justify-between text-[8px] font-bold uppercase tracking-[0.12em]">
          <span className="text-[#a8896f]">Floor occupancy</span>
          <span className="text-[#6b4a32]">{occupancy}%</span>
        </div>
        <div className="h-1 rounded-full bg-[#f1ece8]">
          <div className="h-full rounded-full bg-[#6B4A32] transition-all" style={{ width: `${occupancy}%` }} />
        </div>
      </div>
    </Panel>
  );
}

/* ------------------------------ Sales overview ----------------------------- */

const revenueOrder: RevenueRange[] = ["today", "week", "month"];

function SalesOverview() {
  const [range, setRange] = useState<RevenueRange>("today");
  const reduceMotion = useReducedMotion();
  const active = revenueRanges[range];
  const max = Math.max(0, ...active.data.map((point) => point.value));
  const total = sumOf(active.data);
  const peak = active.data.reduce((best, point) => (point.value > best.value ? point : best), { label: "", value: 0 });

  return (
    <Panel className="flex h-full flex-col">
      <PanelHead title="Sales Overview" sub={active.caption} />

      <div className="grid gap-2 p-4 sm:grid-cols-3 sm:p-5 sm:pb-0" role="tablist" aria-label="Revenue period">
        {revenueOrder.map((key) => {
          const item = revenueRanges[key];
          const selected = key === range;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setRange(key)}
              className={`flex items-center justify-between rounded-[16px] border px-4 py-3 text-left transition sm:block ${focusRing} ${
                selected
                  ? "border-t-2 border-[#6B4A32]/45 bg-[#F7F3EF] shadow-[0_10px_30px_rgba(107,74,50,0.06)]"
                  : "border-[#e8e1db] bg-white hover:border-[#6B4A32]/40"
              }`}
            >
              <p className="text-[8px] font-bold uppercase tracking-[0.13em] text-[#a8896f]">{item.label}</p>
              <p className="font-display text-[19px] font-semibold tracking-[-0.02em] text-[#2b211b] sm:mt-1 sm:text-[20px]">
                {formatRs(sumOf(item.data))}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-1 flex-col px-4 pb-5 pt-5 sm:px-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[9px] text-[#766b63]">
            <span className="font-semibold text-[#6b4a32]">{active.change}</span> {active.compare}
          </p>
          <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#a8896f]">
            {peak.label ? `Peak · ${peak.label} · ${formatRs(peak.value)}` : "No revenue data"}
          </p>
        </div>

        <div
          key={range}
          role="img"
          aria-label={`${active.label} chart. Total ${formatRs(total)}. Peak ${peak.label} at ${formatRs(peak.value)}.`}
          className="flex flex-1 flex-col"
        >
          {/* plot area: grows to fill the panel, never shorter than 176px */}
          <div className="relative min-h-[176px] flex-1">
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden="true">
              {[0, 1, 2, 3].map((line) => (
                <div key={line} className="border-t border-dashed border-[#F0ECE8]" />
              ))}
            </div>

            <div className="absolute inset-0 flex items-end gap-1.5 sm:gap-3">
              {active.data.map((point) => {
                const isPeak = point.value === max;
                return (
                  <div
                    key={point.label}
                    tabIndex={0}
                    title={`${point.label}: ${formatRs(point.value)}`}
                    className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5 outline-none"
                  >
                    <span
                      className={`text-[8px] font-semibold text-[#6b4a32] transition ${
                        isPeak ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus:opacity-100"
                      }`}
                    >
                      {compactRs(point.value)}
                    </span>
                    <motion.div
                      initial={reduceMotion ? false : { height: 0 }}
                      animate={{ height: `${max ? Math.max((point.value / max) * 84, 3) : 0}%` }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      className={`w-full max-w-[44px] rounded-t-[8px] transition-colors ${
                        isPeak
                          ? "bg-[#6B4A32]"
                          : "bg-[#6B4A32]/25 group-hover:bg-[#6B4A32]/55 group-focus:bg-[#6B4A32]/55"
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-2.5 flex gap-1.5 border-t border-[#e8e1db] pt-2.5 sm:gap-3">
            {active.data.map((point) => (
              <span key={point.label} className="flex-1 text-center text-[8px] font-bold uppercase tracking-[0.06em] text-[#a8896f]">
                {point.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}

/* ----------------------------- Popular menu items -------------------------- */

function PopularItems({ onViewAll }: { onViewAll?: () => void }) {
  const topOrders = Math.max(1, ...popularItems.map((item) => item.orders));

  return (
    <Panel>
      <PanelHead title="Popular Menu Items" sub="Best sellers · this month" action={onViewAll ? "Menu" : undefined} onClick={onViewAll} />
      {popularItems.length === 0 ? (
        <p className="px-5 py-8 text-center text-[9px] text-[#a8896f]">Sales history is not available from the current API.</p>
      ) : <ul className="divide-y divide-[#e8e1db]">
        {popularItems.map((item, index) => (
          <li key={item.name} className="flex items-center gap-4 px-5 py-4">
            <DishThumb image={item.image} icon={item.icon} name={item.name} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <p className="truncate font-display text-[16px] font-semibold text-[#2b211b]">{item.name}</p>
                <span className="hidden text-[8px] uppercase tracking-[0.1em] text-[#a8896f] sm:inline">{item.category}</span>
              </div>
              <div className="mt-2 h-1 rounded-full bg-[#f1ece8]">
                <div
                  className={`h-full rounded-full ${index === 0 ? "bg-[#6B4A32]" : "bg-[#6B4A32]/45"}`}
                  style={{ width: `${(item.orders / topOrders) * 100}%` }}
                />
              </div>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[10px] font-semibold text-[#2b211b]">{item.orders} orders</p>
              <p className="mt-1 text-[9px] text-[#766b63]">{formatRs(item.revenue)}</p>
            </div>
          </li>
        ))}
      </ul>}
    </Panel>
  );
}

/* ------------------------------ Staff overview ----------------------------- */

function StaffOverview({
    staffMembers,
    staffCounts,
    onManage,
  }: {
    staffMembers: StaffMember[];
    staffCounts: { total: number; active: number; waiters: number; chefs: number };
    onManage: () => void;
  }) {
  const onShift = staffMembers.filter((member) => member.onShift).slice(0, 4);
  const stats = [
    { label: "Total Staff", value: staffCounts.total },
    { label: "Active Staff", value: staffCounts.active },
    { label: "Waiters", value: staffCounts.waiters },
    { label: "Chefs", value: staffCounts.chefs },
  ];
  const activePct = staffCounts.total ? Math.round((staffCounts.active / staffCounts.total) * 100) : 0;

  return (
    <Panel>
      <PanelHead title="Staff Overview" sub="Team on shift" action="Manage" onClick={onManage} />
      <div className="grid grid-cols-2 gap-2.5 p-4 sm:p-5">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-[14px] border border-[#e8e1db] px-4 py-3">
            <p className="text-[8px] font-bold uppercase tracking-[0.13em] text-[#a8896f]">{stat.label}</p>
            <p className="mt-1 font-display text-[26px] font-semibold leading-none text-[#2b211b]">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="px-5 pb-4">
        <div className="mb-2 flex items-center justify-between text-[8px] font-bold uppercase tracking-[0.12em]">
          <span className="text-[#a8896f]">On shift now</span>
          <span className="text-[#6b4a32]">
            {staffCounts.active} of {staffCounts.total}
          </span>
        </div>
        <div className="h-1 rounded-full bg-[#f1ece8]">
          <div className="h-full rounded-full bg-[#6B4A32]" style={{ width: `${activePct}%` }} />
        </div>
      </div>

      <ul className="divide-y divide-[#e8e1db] border-t border-[#e8e1db]">
        {onShift.map((member) => (
          <li key={member.name} className="flex items-center gap-3 px-5 py-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e8e1db] bg-[#F4EEE9] text-[9px] font-bold text-[#6b4a32]">
              {initials(member.name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-semibold">{member.name}</p>
              <p className="text-[8px] uppercase tracking-[0.1em] text-[#a8896f]">{member.role}</p>
            </div>
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#6B4A32]" aria-label="On shift" />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* -------------------------------------------------------------------------- */
/*  Other sections                                                            */
/* -------------------------------------------------------------------------- */

/* --------------------------------- Orders ---------------------------------- */

function OrdersView({ orders, onStatus }: { orders: Order[]; onStatus: (id: string, status: OrderStatus) => void }) {
  const activeCount = orders.filter((order) => order.status !== "Completed").length;
  const revenue = orders.reduce((total, order) => total + order.amount, 0);

  return (
    <>
      <PageTitle section="Orders" />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <InfoCard title="Today's orders" value={String(orders.length)} detail="Placed since opening" />
        <InfoCard title="Active now" value={String(activeCount)} detail="New, preparing or ready" />
        <InfoCard title="Avg. order value" value={formatRs(orders.length ? Math.round(revenue / orders.length) : 0)} detail="Across today's orders" />
      </div>
      <OrderOverview orders={orders} onStatus={onStatus} />
    </>
  );
}

/* ----------------------------- Menu management ----------------------------- */

function MenuView({ items, onAdd, onToggle }: { items: MenuItem[]; onAdd: () => void; onToggle: (item: MenuItem) => void }) {
  const availableCount = items.filter((item) => item.available).length;

  return (
    <>
      <PageTitle
        section="Menu Management"
        action={
          <PillButton onClick={onAdd}>
            <Plus size={14} />
            Add Item
          </PillButton>
        }
      />
      <Panel>
        <PanelHead title="Menu Items" sub={`${availableCount} available · ${items.length - availableCount} unavailable`} />
        <ul className="divide-y divide-[#e8e1db]">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-6">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-[#e8e1db] bg-[#F4EEE9] text-[#a8896f]">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <Utensils size={18} />
                )}
              </div>
              <div className="min-w-0 flex-1 basis-[180px]">
                <p className={`text-[11px] font-semibold ${item.available ? "" : "text-[#a8896f]"}`}>{item.name}</p>
                <p className="mt-1 text-[8px] uppercase tracking-[0.1em] text-[#a8896f]">{item.category}</p>
                {item.description && <p className="mt-1 max-w-[650px] text-[9px] leading-5 text-[#766b63]">{item.description}</p>}
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-4">
                <div className="text-right">
                  <p className="font-display text-[17px] font-semibold">{formatRs(item.price)}</p>
                  <p className="text-[8px] font-bold uppercase tracking-[.1em] text-[#6b4a32]">
                    {item.available ? "Available" : "Unavailable"}
                  </p>
                </div>
                <Switch
                  checked={item.available}
                  onChange={() => onToggle(item)}
                  label={`${item.name} is ${item.available ? "available" : "unavailable"}`}
                />
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}

/* --------------------------------- Tables ---------------------------------- */

function TablesView({
  tables,
  counts,
  onStatus,
}: {
  tables: FloorTable[];
  counts: TableCounts;
  onStatus: (id: string, status: TableStatus) => void;
}) {
  return (
    <>
      <PageTitle section="Tables" />
      <Panel>
        <div className="flex flex-col gap-3 border-b border-[#e8e1db] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[#6B4A32]/20 text-[#6B4A32]">
              <Grid2X2 size={16} />
            </div>
            <div>
              <h3 className="font-display text-[22px] font-semibold leading-none text-[#2B211B]">Dining Floor</h3>
              <p className="mt-1.5 text-[8px] font-bold uppercase tracking-[0.14em] text-[#A8896F]">{tables.length} tables · set status from each card</p>
            </div>
          </div>
          <TableLegend counts={counts} />
        </div>

        <ul className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 sm:p-5 lg:grid-cols-4 2xl:grid-cols-5">
          {tables.map((table) => {
            const tone = tableTone[table.status];
            return (
              <li key={table.id} className={`rounded-[16px] border p-3.5 transition ${tone.box}`}>
                <div className="flex items-start justify-between gap-2">
                  <p className={`font-display text-[26px] font-semibold leading-none ${tone.number}`}>{table.tableNumber}</p>
                  <span className={`text-[8px] font-bold uppercase tracking-[0.08em] ${tone.label}`}>
                    {table.seats} seats
                  </span>
                </div>
                <p className={`mt-1.5 text-[8px] font-bold uppercase tracking-[0.1em] ${tone.label}`}>{table.name}</p>
                <select
                  aria-label={`Status for ${table.name}`}
                  value={table.status}
                  onChange={(event: ChangeEvent<HTMLSelectElement>) => onStatus(table.id, event.target.value as TableStatus)}
                  className="mt-3 h-9 w-full rounded-[10px] border border-[#e8e1db] bg-white px-2 text-[9px] font-semibold text-[#2b211b] outline-none transition focus:border-[#6b4a32]"
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="bill_requested">Bill requested</option>
                  <option value="settling">Settling</option>
                  <option value="out_of_service">Out of service</option>
                </select>
              </li>
            );
          })}
        </ul>
      </Panel>
    </>
  );
}

/* ---------------------------------- Staff ---------------------------------- */

const staffFilters = ["All", "Waiters", "Chefs", "Other"] as const;
type StaffFilter = (typeof staffFilters)[number];

function StaffView({
  members,
  counts,
  isLoading,
  hasError,
}: {
  members: StaffMember[];
  counts: { total: number; active: number; waiters: number; chefs: number };
  isLoading: boolean;
  hasError: boolean;
}) {
  const { branchId } = useRestaurantBranch();
  const [createStaff] = useCreateStaffMutation();
  const [updateStaff] = useUpdateStaffMutation();
  const [filter, setFilter] = useState<StaffFilter>("All");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState({ name: "", email: "", role: "WAITER" as StaffRole });
  const [inviteLink, setInviteLink] = useState<{ email: string; url: string } | null>(null);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [formError, setFormError] = useState("");

  const visible = members.filter((member) => {
    if (filter === "All") return true;
    if (filter === "Waiters") return member.role === "WAITER";
    if (filter === "Chefs") return member.role === "KITCHEN";
    return member.role !== "WAITER" && member.role !== "KITCHEN";
  });

  async function saveStaff(event: FormEvent) {
    event.preventDefault();
    if (!branchId) return setFormError("Branch information is not available.");
    setFormError("");
    try {
      if (editingId) {
        await updateStaff({
          branchId,
          staffId: editingId,
          data: { name: draft.name.trim(), email: draft.email.trim(), role: draft.role },
        }).unwrap();
      } else {
        const invitation = await inviteStaffAction({ email: draft.email, role: draft.role });
        if (!invitation.success) {
          setFormError(invitation.error);
          return;
        }
        setInviteLink({ email: draft.email, url: invitation.data.inviteUrl });
        await createStaff({
          branchId,
          data: { name: draft.name.trim(), email: draft.email.trim(), role: draft.role },
        }).unwrap();
      }
      setFormOpen(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to save team member.");
    }
  }

  function editStaff(member: StaffMember) {
    setEditingId(member.id);
    setDraft({ name: member.name, email: member.email, role: member.role });
    setFormError("");
    setFormOpen(true);
  }

  async function setStaffActive(member: StaffMember, active: boolean) {
    if (!branchId) return;
    try {
      await updateStaff({
        branchId,
        staffId: member.id,
        data: { status: active ? "ACTIVE" : "INACTIVE" },
      }).unwrap();
    } catch {
      setFormError(`Unable to update ${member.name}.`);
    }
  }

  async function copyInviteLink() {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink.url);
      setInviteCopied(true);
    } catch {
      setFormError("Unable to copy the invite link. Select and copy it manually.");
    }
  }

  return (
    <>
      <PageTitle
        section="Staff Management"
        action={<PillButton onClick={() => { setEditingId(null); setDraft({ name: "", email: "", role: "WAITER" }); setFormError(""); setFormOpen(true); }}><Plus size={14} />Add staff</PillButton>}
      />
      {inviteLink && (
        <div className="mb-4 rounded-[14px] border border-[#6B4A32]/20 bg-[#FBF7F3] p-4">
          <p className="text-[9px] font-semibold text-[#6B4A32]">Invite link for {inviteLink.email}. No email was sent.</p>
          <div className="mt-2 flex gap-2">
            <input aria-label="Staff invite link" readOnly value={inviteLink.url} className="h-10 min-w-0 flex-1 rounded-[10px] border border-[#E8E1DB] bg-white px-3 text-[9px] text-[#2B211B]" />
            <button type="button" onClick={() => void copyInviteLink()} className="flex h-10 shrink-0 items-center gap-2 rounded-[10px] bg-[#6B4A32] px-3 text-[8px] font-bold uppercase text-white">{inviteCopied ? <Check size={13} /> : <Copy size={13} />}{inviteCopied ? "Copied" : "Copy"}</button>
          </div>
        </div>
      )}
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <InfoCard title="Total staff" value={String(counts.total)} detail="Assigned to this branch" />
        <InfoCard title="Active staff" value={String(counts.active)} detail="Active team members" progress={counts.total ? Math.round((counts.active / counts.total) * 100) : 0} />
        <InfoCard title="Waiters" value={String(counts.waiters)} detail="Floor service" />
        <InfoCard title="Chefs" value={String(counts.chefs)} detail="Kitchen team" />
      </div>

      <Panel>
        <PanelHead title="Team" sub={`${visible.length} team members`} />
        <div className="border-b border-[#e8e1db] px-5 py-3">
          <FilterChips options={staffFilters} value={filter} onChange={setFilter} />
        </div>
        {isLoading ? <EmptyState icon={<Users size={18} />} title="Loading team" text="Fetching branch team members." /> : null}
        {hasError ? <EmptyState icon={<Ban size={18} />} title="Team unavailable" text="Unable to load team members from the API." /> : null}
        {!isLoading && !hasError && visible.length === 0 ? <EmptyState icon={<Users size={18} />} title="No items found" text="Add a team member to this branch." /> : null}
        {!isLoading && !hasError && visible.length > 0 ? <ul className="divide-y divide-[#e8e1db]">
          {visible.map((member) => (
            <li key={member.id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e8e1db] bg-[#F4EEE9] text-[10px] font-bold text-[#6b4a32]">
                {initials(member.name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-semibold">{member.name}</p>
                <p className="mt-1 text-[9px] text-[#766b63]">{member.email}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                <Tag tone="muted">{member.role}</Tag>
                <Switch checked={member.onShift} onChange={() => void setStaffActive(member, !member.onShift)} label={`${member.name} active`} />
                <button type="button" onClick={() => editStaff(member)} className="text-[8px] font-bold uppercase text-[#6b4a32]">Edit</button>
              </div>
            </li>
          ))}
        </ul> : null}
      </Panel>
      {formOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 p-4">
          <form onSubmit={saveStaff} className="w-full max-w-md space-y-4 rounded-[18px] bg-white p-5 shadow-xl">
            <h3 className="font-display text-xl font-semibold">{editingId ? "Edit team member" : "Add team member"}</h3>
            <label className={labelClass}>Name<input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className={inputClass} /></label>
            <label className={labelClass}>Email<input required type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} className={inputClass} /></label>
            <label className={labelClass}>Role<select value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value as StaffRole })} className={inputClass}>{["MANAGER", "WAITER", "KITCHEN", "CASHIER"].map((role) => <option key={role} value={role}>{role}</option>)}</select></label>
            {formError && <p role="alert" className="text-[9px] text-red-700">{formError}</p>}
            <div className="flex justify-end gap-2"><button type="button" onClick={() => setFormOpen(false)} className="rounded-full border px-4 py-2 text-[9px]">Cancel</button><button type="submit" className="rounded-full bg-[#6b4a32] px-4 py-2 text-[9px] font-bold text-white">Save</button></div>
          </form>
        </div>
      )}
    </>
  );
}

/* ------------------------------- Reservations ------------------------------ */

function ReservationsView() {
  const guests = reservations.reduce((total, item) => total + item.guests, 0);
  const pending = reservations.filter((item) => item.status === "Pending").length;

  return (
    <>
      <PageTitle section="Reservations" />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <InfoCard title="Bookings tonight" value={String(reservations.length)} detail="Confirmed and pending" />
        <InfoCard title="Guests expected" value={String(guests)} detail="Across all bookings" />
        <InfoCard title="Awaiting confirmation" value={String(pending)} detail="Call guests to confirm" />
      </div>

      <Panel>
        <PanelHead title="Tonight's Bookings" sub="Sorted by arrival time" />
        <ul className="divide-y divide-[#e8e1db]">
          {reservations.map((item) => (
            <li key={`${item.time}-${item.name}`} className="flex items-center gap-4 px-5 py-4 sm:px-6">
              <div className="w-[76px] shrink-0">
                <p className="font-display text-[17px] font-semibold text-[#6b4a32]">{item.time}</p>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-semibold">{item.name}</p>
                <p className="mt-1 text-[9px] text-[#766b63]">
                  {item.guests} guests · {item.table}
                  {item.note ? ` · ${item.note}` : ""}
                </p>
              </div>
              <Tag tone={item.status === "Confirmed" ? "solid" : "muted"}>{item.status}</Tag>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}

/* --------------------------------- Reports --------------------------------- */

function ReportsView() {
  const peak = revenueRanges.today.data.reduce((best, point) => (point.value > best.value ? point : best));
  const peakHour = peak.label.replace(/p$/, " PM");

  return (
    <>
      <PageTitle section="Reports" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={<ShoppingBag size={17} />} label="Avg. Order Value" value={formatRs(Math.round(TODAY_REVENUE / TODAY_ORDERS))} change="+3.2%" detail="vs. yesterday" featured />
        <MetricCard icon={<ClipboardList size={17} />} label="Orders This Week" value="861" change="+5.7%" detail="vs. last week" />
        <MetricCard icon={<Clock3 size={17} />} label="Peak Hour" value={peakHour} change="Today" detail={`${formatRs(peak.value)} in one hour`} />
        <MetricCard icon={<TrendingUp size={17} />} label="Table Turnover" value="3.8×" change="+0.4×" detail="today's average" />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <SalesOverview />
        <PopularItems />
      </div>
    </>
  );
}

/* ------------------------------- Notifications ----------------------------- */

function NotificationsView({ items, onMarkAllRead }: { items: NotificationItem[]; onMarkAllRead: () => void }) {
  const unread = items.filter((item) => item.unread).length;

  return (
    <>
      <PageTitle
        section="Notifications"
        action={
          unread > 0 ? (
            <PillButton onClick={onMarkAllRead}>
              <CheckCircle2 size={14} />
              Mark all as read
            </PillButton>
          ) : undefined
        }
      />
      <Panel>
        <PanelHead title="All Notifications" sub={unread ? `${unread} unread` : "You're all caught up"} />
        <ul className="divide-y divide-[#e8e1db]">
          {items.map((item) => (
            <li key={item.id} className="flex items-start gap-4 px-5 py-4 sm:px-6">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e8e1db] text-[#6b4a32]">
                <Bell size={14} strokeWidth={1.7} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold">{item.title}</p>
                <p className="mt-1 text-[9px] leading-5 text-[#766b63]">{item.detail}</p>
                <p className="mt-1 text-[8px] uppercase tracking-[0.1em] text-[#a8896f]">{item.time}</p>
              </div>
              {item.unread && <Tag tone="solid">New</Tag>}
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}

/* ---------------------------- Restaurant profile --------------------------- */

function ProfileView({
  restaurant,
  onSave,
}: {
  restaurant?: RestaurantStatus;
  onSave: (data: Record<string, unknown>) => Promise<boolean>;
}) {
  const [form, setForm] = useState({
    name: restaurant?.name ?? "",
    address: restaurant?.address ?? "",
    city: restaurant?.city ?? "",
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  return (
    <>
      <PageTitle section="Restaurant Profile" />
      <Panel>
        <PanelHead title="Restaurant Details" sub={restaurant?.status ?? "Restaurant profile"} />
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            setSaving(true);
            const success = await onSave(form);
            setSaved(success);
            setSaving(false);
          }}
          className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6"
        >
          <div className="sm:col-span-2">
            <label htmlFor="rp-name" className={labelClass}>Restaurant Name</label>
            <input id="rp-name" value={form.name} onChange={(event) => update("name", event.target.value)} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="rp-address" className={labelClass}>Address</label>
            <input id="rp-address" value={form.address} onChange={(event) => update("address", event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="rp-city" className={labelClass}>City</label>
            <input id="rp-city" value={form.city} onChange={(event) => update("city", event.target.value)} className={inputClass} />
          </div>
          <div className="flex items-center gap-4 sm:col-span-2">
            <button
              type="submit"
              className={`h-11 rounded-full bg-[#6B4A32] px-6 text-[8px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#4A3222] ${focusRing}`}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
            {saved && (
              <span className="flex items-center gap-1.5 text-[9px] font-semibold text-[#6b4a32]" role="status">
                <CheckCircle2 size={13} /> Changes saved
              </span>
            )}
          </div>
        </form>
      </Panel>
    </>
  );
}

/* --------------------------------- Settings -------------------------------- */

function SettingsView() {
  const [options, setOptions] = useState([
    { key: "sound", title: "New order sound", description: "Play a short chime when a new order arrives.", on: true },
    { key: "reservations", title: "Reservation reminders", description: "Alert me 15 minutes before a booking arrives.", on: true },
    { key: "unavailable", title: "Show unavailable dishes", description: "Keep out-of-stock dishes visible on the guest menu, marked as unavailable.", on: false },
    { key: "summary", title: "Daily sales summary", description: "Send an end-of-day summary of orders and revenue to my email.", on: true },
    { key: "lowstock", title: "Kitchen stock warnings", description: "Notify me when the kitchen marks a dish as unavailable.", on: true },
  ]);

  return (
    <>
      <PageTitle section="Settings" />
      <Panel>
        <PanelHead title="Preferences" sub="Alerts & guest menu" />
        <ul className="divide-y divide-[#e8e1db]">
          {options.map((option) => (
            <li key={option.key} className="flex items-center justify-between gap-5 px-5 py-5 sm:px-6">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold">{option.title}</p>
                <p className="mt-1 max-w-[520px] text-[9px] leading-5 text-[#766b63]">{option.description}</p>
              </div>
              <Switch
                checked={option.on}
                label={option.title}
                onChange={() =>
                  setOptions((current) => current.map((item) => (item.key === option.key ? { ...item, on: !item.on } : item)))
                }
              />
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}

/* ------------------------------- My profile -------------------------------- */

function MyProfileView({
  profile,
  role,
  restaurantName,
  restaurantCity,
  onSave,
}: {
  profile: ManagerProfile;
  role: string;
  restaurantName: string;
  restaurantCity: string;
  onSave: (profile: ManagerProfile) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [passwordMsg, setPasswordMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [prefs, setPrefs] = useState([
    { key: "orders", title: "New order alerts", description: "Notify me when a new order reaches the kitchen.", on: true },
    { key: "reservations", title: "Reservation reminders", description: "Remind me before a booking arrives.", on: true },
    { key: "email", title: "Email summary", description: "Send me a daily summary by email.", on: false },
  ]);

  function update(key: keyof ManagerProfile, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function pickPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setPhotoError("Please choose an image file.");
    if (file.size > 3 * 1024 * 1024) return setPhotoError("Image must be smaller than 3 MB.");
    setPhotoError("");
    const reader = new FileReader();
    reader.onload = () => update("photo", String(reader.result));
    reader.readAsDataURL(file);
  }

  function changePassword(event: FormEvent) {
    event.preventDefault();
    if (passwords.next.length < 8) return setPasswordMsg({ ok: false, text: "New password must be at least 8 characters." });
    if (passwords.next !== passwords.confirm) return setPasswordMsg({ ok: false, text: "Passwords do not match." });
    setPasswords({ current: "", next: "", confirm: "" });
    setPasswordMsg({ ok: true, text: "Password updated." });
  }

  return (
    <>
      <PageTitle section="My Profile" />
      <div className="grid gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
        <Panel className="self-start">
          <div className="flex flex-col items-center px-6 py-8 text-center">
            <div className="relative">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-[#F4EEE9] bg-[#6b4a32] text-[28px] font-semibold text-white shadow-[0_12px_30px_rgba(74,46,27,0.25)]">
                {form.photo ? <img src={form.photo} alt={form.name} className="h-full w-full object-cover" /> : initials(form.name || "SD")}
              </div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className={`absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#6B4A32] text-white transition hover:bg-[#4A3222] ${focusRing}`}
                aria-label="Change profile photo"
              >
                <Camera size={15} />
              </button>
              <input ref={fileRef} type="file" accept="image/*" onChange={pickPhoto} className="hidden" />
            </div>
            <p className="mt-4 font-display text-[21px] font-semibold text-[#2b211b]">{form.name}</p>
            <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.16em] text-[#a8896f]">{role} · {restaurantName}</p>
            <div className="mt-5 flex gap-2">
              <PillButton onClick={() => fileRef.current?.click()}>Upload photo</PillButton>
              {form.photo && <PillButton onClick={() => update("photo", "")}>Remove</PillButton>}
            </div>
            {photoError && <p className="mt-3 text-[9px] text-[#E11D48]" role="alert">{photoError}</p>}
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel>
            <PanelHead title="Personal Details" sub="Visible to your team" />
            <form
              onSubmit={(event) => {
                event.preventDefault();
                onSave(form);
                setSaved(true);
              }}
              className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6"
            >
              <div className="sm:col-span-2">
                <label htmlFor="mp-name" className={labelClass}>Full Name</label>
                <input id="mp-name" required value={form.name} onChange={(event) => update("name", event.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="mp-email" className={labelClass}><Mail size={10} className="mr-1 inline" />Email</label>
                <input id="mp-email" type="email" required value={form.email} onChange={(event) => update("email", event.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="mp-phone" className={labelClass}><Phone size={10} className="mr-1 inline" />Phone</label>
                <input id="mp-phone" value={form.phone} onChange={(event) => update("phone", event.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Role</label>
                <input value={role} disabled className={`${inputClass} bg-[#F4EEE9]/60 text-[#766b63]`} />
              </div>
              <div>
                <label className={labelClass}>Branch</label>
                <input value={[restaurantName, restaurantCity].filter(Boolean).join(" · ")} disabled className={`${inputClass} bg-[#F4EEE9]/60 text-[#766b63]`} />
              </div>
              <div className="flex items-center gap-4 sm:col-span-2">
                <button
                  type="submit"
                  className={`h-11 rounded-full bg-[#6B4A32] px-6 text-[8px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#4A3222] ${focusRing}`}
                >
                  Save Changes
                </button>
                {saved && (
                  <span className="flex items-center gap-1.5 text-[9px] font-semibold text-[#6b4a32]" role="status">
                    <CheckCircle2 size={13} /> Profile updated
                  </span>
                )}
              </div>
            </form>
          </Panel>

          <Panel>
            <PanelHead title="Change Password" sub="Keep your account secure" />
            <form onSubmit={changePassword} className="grid gap-4 p-5 sm:grid-cols-3 sm:p-6">
              <div>
                <label htmlFor="mp-cur" className={labelClass}><Lock size={10} className="mr-1 inline" />Current</label>
                <input id="mp-cur" type="password" required value={passwords.current} onChange={(event) => setPasswords((c) => ({ ...c, current: event.target.value }))} className={inputClass} />
              </div>
              <div>
                <label htmlFor="mp-new" className={labelClass}>New password</label>
                <input id="mp-new" type="password" required value={passwords.next} onChange={(event) => setPasswords((c) => ({ ...c, next: event.target.value }))} className={inputClass} />
              </div>
              <div>
                <label htmlFor="mp-conf" className={labelClass}>Confirm</label>
                <input id="mp-conf" type="password" required value={passwords.confirm} onChange={(event) => setPasswords((c) => ({ ...c, confirm: event.target.value }))} className={inputClass} />
              </div>
              <div className="flex items-center gap-4 sm:col-span-3">
                <button
                  type="submit"
                  className={`h-11 rounded-full border border-[#6b4a32] px-6 text-[8px] font-bold uppercase tracking-[0.12em] text-[#6b4a32] transition hover:bg-[#6b4a32] hover:text-white ${focusRing}`}
                >
                  Update Password
                </button>
                {passwordMsg && (
                  <span className={`text-[9px] font-semibold ${passwordMsg.ok ? "text-[#6b4a32]" : "text-[#E11D48]"}`} role="status">
                    {passwordMsg.text}
                  </span>
                )}
              </div>
            </form>
          </Panel>

          <Panel>
            <PanelHead title="Alert Preferences" sub="Personal notifications" />
            <ul className="divide-y divide-[#e8e1db]">
              {prefs.map((option) => (
                <li key={option.key} className="flex items-center justify-between gap-5 px-5 py-4 sm:px-6">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold">{option.title}</p>
                    <p className="mt-1 text-[9px] leading-5 text-[#766b63]">{option.description}</p>
                  </div>
                  <Switch
                    checked={option.on}
                    label={option.title}
                    onChange={() => setPrefs((current) => current.map((item) => (item.key === option.key ? { ...item, on: !item.on } : item)))}
                  />
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}

/* ------------------------------- New order --------------------------------- */

function NewOrderModal({
  tables,
  menuItems,
  onClose,
  onCreate,
}: {
  tables: FloorTable[];
  menuItems: MenuItem[];
  onClose: () => void;
  onCreate: (tableId: string, item: MenuItem, quantity: number) => void;
}) {
  const availableItems = menuItems.filter((item) => item.available);
  const [tableId, setTableId] = useState(
    tables.find((table) => table.status === "available")?.id ?? tables[0]?.id ?? "",
  );
  const [itemId, setItemId] = useState(availableItems[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const selectedItem = availableItems.find((item) => item.id === itemId);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#2b211b]/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.form
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        onSubmit={(event) => {
          event.preventDefault();
          if (selectedItem) onCreate(tableId, selectedItem, quantity);
        }}
        className="w-full max-w-[460px] rounded-[20px] border border-[#e8e1db] bg-[#FDFBF7] p-5 shadow-[0_24px_80px_rgba(43,33,27,0.24)] sm:p-7"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#a8896f]">Service · Main Branch</p>
            <h2 className="mt-1 font-display text-[25px] font-semibold text-[#2b211b]">Create an order</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close new order" className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e1db] text-[#6b4a32] hover:bg-[#F4EEE9]">
            <X size={15} />
          </button>
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className={labelClass}>Table</span>
            <select value={tableId} onChange={(event) => setTableId(event.target.value)} className={inputClass}>
              {tables.map((table) => (
                <option key={table.id} value={table.id}>{table.name} · {table.seats} seats</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={labelClass}>Menu item</span>
            <select value={itemId} onChange={(event) => setItemId(event.target.value)} className={inputClass} required>
              {availableItems.map((item) => (
                <option key={item.id} value={item.id}>{item.name} · {formatRs(item.price)}</option>
              ))}
            </select>
          </label>
          <label className="block max-w-[150px]">
            <span className={labelClass}>Quantity</span>
            <input type="number" min={1} max={20} value={quantity} onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))} className={inputClass} />
          </label>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#e8e1db] pt-5">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-[#a8896f]">Order total</p>
            <p className="mt-1 font-display text-[20px] font-semibold text-[#2b211b]">
              {formatRs((selectedItem?.price ?? 0) * quantity)}
            </p>
          </div>
          <button type="submit" disabled={!selectedItem} className={`flex h-11 items-center gap-2 rounded-full bg-[#6B4A32] px-5 text-[9px] font-bold uppercase tracking-[0.1em] text-white transition hover:bg-[#4A3222] disabled:cursor-not-allowed disabled:opacity-45 ${focusRing}`}>
            <Plus size={14} />
            Send to kitchen
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}

/* ------------------------------ Add menu item ------------------------------ */

function AddItemModal({ onClose, onAdd, error, isSubmitting }: {
  onClose: () => void;
  onAdd: (item: Omit<MenuItem, "id">) => Promise<boolean>;
  error: string;
  isSubmitting: boolean;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Main Course");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [imageName, setImageName] = useState("");
  const [validationError, setValidationError] = useState("");
  const [imageError, setImageError] = useState("");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  function handleImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setImageError("Choose a valid image file.");
      return;
    }
    if (file.size > 1_500_000) {
      setImageError("Choose an image smaller than 1.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setImageError("Unable to read this image.");
        return;
      }
      setImage(reader.result);
      setImageName(file.name);
      setImageError("");
    };
    reader.onerror = () => setImageError("Unable to read this image.");
    reader.readAsDataURL(file);
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] flex items-end justify-center overflow-y-auto bg-[#2b211b]/20 p-3 sm:items-center sm:p-5"
    >
      <motion.form
        role="dialog"
        aria-modal="true"
        aria-label="Add menu item"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          const payload = {
            name: name.trim(),
            category,
            price: Number(price),
            description: description.trim(),
            image,
            available: true,
          };
          console.log("Form payload:", payload);
          setValidationError("");
          if (!payload.name) {
            setValidationError("Enter a menu item name.");
            return;
          }
          if (!Number.isFinite(payload.price) || payload.price <= 0) {
            setValidationError("Enter a price greater than zero.");
            return;
          }
          await onAdd(payload);
        }}
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="my-auto w-full max-w-[560px] rounded-[24px] border border-[#e8e1db] bg-white p-5 shadow-[0_24px_70px_rgba(43,33,27,.16)] sm:p-6"
      >
        <div className="flex justify-between gap-4">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[.18em] text-[#a8896f]">Menu Management</p>

            <h3 className="mt-1 font-display text-[25px] font-semibold">Add Menu Item</h3>
            <p className="mt-1 text-[9px] text-[#766b63]">Add the item details guests will see on the menu.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e8e1db] text-[#6b4a32] transition hover:border-[#6B4A32] hover:bg-[#F4EEE9] ${focusRing}`}
          >
            <X size={15} />
          </button>
        </div>

        {(validationError || error) && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[9px] text-red-700">{validationError || error}</p>}

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="ai-name" className={labelClass}>Item Name</label>
            <input id="ai-name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Chicken Karahi" className={inputClass} />
          </div>
          <div>
            <label htmlFor="ai-desc" className={labelClass}>Description</label>
            <textarea
              id="ai-desc"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Short description of the dish..."
              rows={3}
              className="w-full resize-none rounded-[12px] border border-[#e8e1db] px-3 py-3 text-[10px] leading-5 outline-none transition focus:border-[#6b4a32]"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ai-cat" className={labelClass}>Category</label>
              <select id="ai-cat" value={category} onChange={(event) => setCategory(event.target.value)} className={inputClass}>
                <option>Main Course</option>
                <option>BBQ</option>
                <option>Breads</option>
                <option>Rice</option>
                <option>Fast Food</option>
                <option>Drinks</option>
                <option>Desserts</option>
              </select>
            </div>
            <div>
              <label htmlFor="ai-price" className={labelClass}>Price (PKR)</label>
              <input
                id="ai-price"
                required
                inputMode="numeric"
                value={price}
                onChange={(event) => setPrice(event.target.value.replace(/\D/g, ""))}
                placeholder="e.g. 1450"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <span className={labelClass}>Item Image</span>
            <label className="group flex min-h-[120px] cursor-pointer items-center gap-4 rounded-[16px] border border-dashed border-[#a8896f] p-3 transition hover:border-[#6B4A32]">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt="Preview" className="h-[96px] w-[96px] shrink-0 rounded-[12px] object-cover" />
              ) : (
                <div className="flex h-[96px] w-[96px] shrink-0 items-center justify-center rounded-[12px] border border-[#e8e1db] bg-[#F4EEE9] text-[#6b4a32]">
                  <Utensils size={24} />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-[10px] font-semibold text-[#2b211b]">{imageName || "Upload item photo"}</p>
                <p className="mt-1 text-[9px] leading-5 text-[#766b63]">JPG, PNG or WEBP. A clear food photo works best.</p>
                <span className="mt-2 inline-flex rounded-full border border-[#6b4a32] px-3 py-1.5 text-[8px] font-bold uppercase tracking-[.1em] text-[#6b4a32]">
                  Choose Image
                </span>
              </div>
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImage} className="sr-only" />
            </label>
            {imageError && <p role="alert" className="mt-1 text-[9px] text-red-700">{imageError}</p>}
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className={`h-11 flex-1 rounded-full border border-[#e8e1db] text-[8px] font-bold uppercase tracking-[.1em] transition hover:border-[#6B4A32] ${focusRing}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`h-11 flex-1 rounded-full bg-[#6b4a32] text-[8px] font-bold uppercase tracking-[.1em] text-white transition hover:bg-[#4A3222] ${focusRing}`}
            >
              {isSubmitting ? "Saving..." : "Add Item"}
            </button>
          </div>
        </div>
      </motion.form>
    </motion.div>
  );
}
