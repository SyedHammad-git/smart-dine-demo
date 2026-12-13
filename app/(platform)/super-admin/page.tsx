"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Database,
  FileClock,
  Inbox,
  LayoutDashboard,
  Loader2,
  Mail,
  MapPin,
  Menu,
  MoreHorizontal,
  Phone,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Store,
  Users,
  X,
} from "lucide-react";
import {
  useActivateRestaurantMutation,
  useGetPlatformAuditLogsQuery,
  useGetPlatformHealthQuery,
  useGetPlatformRestaurantsQuery,
} from "../../../store/apiSlice";
import {
  approveRestaurantAction,
  getPendingRequestsAction,
  type PendingRequest,
} from "./actions";

type View = "overview" | "restaurants" | "approvals" | "subscriptions" | "audit" | "health";

type Restaurant = {
  id: string;
  name: string;
  city: string;
  plan: string;
  status: string;
  tables: number;
  monthly: number;
};

export default function PlatformPage() {
  const [view, setView] = useState<View>("overview");
  const [search, setSearch] = useState("");
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const restaurantsQuery = useGetPlatformRestaurantsQuery();
  const auditsQuery = useGetPlatformAuditLogsQuery();
  const healthQuery = useGetPlatformHealthQuery(undefined, { pollingInterval: 30000 });
  const [activateRestaurant] = useActivateRestaurantMutation();
  const restaurants: Restaurant[] = (restaurantsQuery.data?.restaurants ?? []).map((restaurant) => ({
    id: restaurant.id,
    name: restaurant.name,
    city: restaurant.city,
    plan: restaurant.plan,
    status: restaurant.status === "ACTIVE" ? "Active" : restaurant.status === "PENDING" ? "Pending" : "Paused",
    tables: restaurant.tables,
    monthly: restaurant.monthly_price,
  }));
  const audits = (auditsQuery.data?.audit_logs ?? []).map((item) => ({
    ...item,
    time: item.created_at ? new Date(item.created_at).toLocaleString() : "",
  }));
  const health = healthQuery.data ? [
    { name: "FastAPI", status: healthQuery.data.api, icon: Activity },
    { name: "Database", status: healthQuery.data.database, icon: Database },
  ] : [];

  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([]);
  const [pendingStatus, setPendingStatus] = useState<"idle" | "loading" | "error">(
    "idle",
  );
  const [pendingError, setPendingError] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [approveError, setApproveError] = useState<string | null>(null);
  const [justApprovedName, setJustApprovedName] = useState<string | null>(null);

  const loadPendingRequests = useCallback(async () => {
    setPendingStatus("loading");
    setPendingError(null);

    const result = await getPendingRequestsAction();

    if (result.success) {
      setPendingRequests(result.data);
      setPendingStatus("idle");
    } else {
      setPendingError(result.error);
      setPendingStatus("error");
    }
  }, []);

  // Load once on mount so the sidebar badge count is correct immediately,
  // regardless of which tab is open first.
  useEffect(() => {
    queueMicrotask(() => void loadPendingRequests());
  }, [loadPendingRequests]);

  const handleApprove = async (request: PendingRequest) => {
    setApprovingId(request.userId);
    setApproveError(null);

    const result = await approveRestaurantAction(request.userId);

    if (result.success) {
      // Optimistic removal — the row disappears from the queue the moment
      // Clerk confirms the update, without waiting for a full refetch.
      setPendingRequests((current) =>
        current.filter((item) => item.userId !== request.userId),
      );
      setJustApprovedName(request.restaurantName);
      window.setTimeout(() => setJustApprovedName(null), 3500);
    } else {
      setApproveError(result.error);
    }

    setApprovingId(null);
  };

  async function activateSelectedRestaurant() {
    if (!selectedRestaurant) return;
    try {
      await activateRestaurant(selectedRestaurant.id).unwrap();
      setSelectedRestaurant({ ...selectedRestaurant, status: "Active" });
    } catch {
      setApproveError("Unable to activate this restaurant.");
    }
  }

  const filteredRestaurants = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) return restaurants;
    return restaurants.filter(
      (r) =>
        r.name.toLowerCase().includes(value) ||
        r.city.toLowerCase().includes(value) ||
        r.id.toLowerCase().includes(value) ||
        r.plan.toLowerCase().includes(value)
    );
  }, [restaurants, search]);
  const activeSubscriptions = restaurants.filter((restaurant) => restaurant.monthly > 0).length;
  const monthlyRevenue = restaurants.reduce((total, restaurant) => total + restaurant.monthly, 0);
  const platformMetrics = [
    { label: "Restaurants", value: String(restaurants.length), note: restaurantsQuery.isLoading ? "Loading" : "From database", icon: Building2 },
    { label: "Active subscriptions", value: String(activeSubscriptions), note: "Accounts with an assigned paid plan", icon: CreditCard },
    { label: "Monthly revenue", value: `PKR ${monthlyRevenue.toLocaleString()}`, note: "Current subscription plan values", icon: CircleDollarSign },
    { label: "API / Database", value: healthQuery.isError ? "Unavailable" : healthQuery.data ? "Operational" : "Checking", note: "Live connectivity check", icon: Activity },
  ];
  const planSummaries = Array.from(new Set(restaurants.map((restaurant) => restaurant.plan))).map((name) => {
    const planRestaurants = restaurants.filter((restaurant) => restaurant.plan === name);
    return {
      name,
      count: planRestaurants.length,
      monthly: planRestaurants.reduce((total, restaurant) => total + restaurant.monthly, 0),
    };
  });

  const nav = [
    { id: "overview" as View, label: "Overview", icon: LayoutDashboard },
    { id: "restaurants" as View, label: "Restaurants", icon: Building2 },
    {
      id: "approvals" as View,
      label: "Approvals",
      icon: Clock3,
      badge: pendingRequests.length || undefined,
    },
    { id: "subscriptions" as View, label: "Subscriptions", icon: CreditCard },
    { id: "audit" as View, label: "Audit Logs", icon: FileClock },
    { id: "health" as View, label: "System Health", icon: Server },
  ];

  return (
    <main className="min-h-screen bg-[#faf9f7] text-[#2b211b]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#2b211b]/20 backdrop-blur-[2px]"
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 w-[248px] border-r border-[#e7dfd8] bg-white shadow-[20px_0_60px_rgba(43,33,27,0.10)] transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-full flex-col">
          <div className="border-b border-[#eee8e3] px-7 py-7">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[#6b4a32] text-white shadow-[0_8px_22px_rgba(107,74,50,0.16)]">
                <Store size={18} strokeWidth={1.7} />
              </div>
              <div className="min-w-0">
                <p className="font-display text-[20px] font-semibold tracking-[-0.02em] text-[#6b4a32]">Smart Dine</p>
                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.22em] text-[#a8896f]">Platform Console</p>
              </div>
              <button type="button" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e8e1db] text-[#6b4a32]"><X size={15} /></button>
            </div>
          </div>

          <nav className="flex-1 px-4 py-6">
            <p className="px-3 pb-3 text-[8px] font-bold uppercase tracking-[0.22em] text-[#b2a59b]">Control Center</p>
            <div className="space-y-1.5">
              {nav.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setView(item.id); setSidebarOpen(false); }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-[10px] font-bold transition ${
                      active
                        ? "bg-[#6b4a32] text-white shadow-[0_8px_20px_rgba(107,74,50,0.14)]"
                        : "text-[#766b63] hover:bg-[#f7f3f0] hover:text-[#6b4a32]"
                    }`}
                  >
                    <Icon size={16} strokeWidth={1.7} />
                    <span className="flex-1">{item.label}</span>
                    {"badge" in item && item.badge ? (
                      <span
                        className={`flex h-4.5 min-w-[18px] items-center justify-center rounded-full px-1.5 text-[8.5px] font-bold ${
                          active ? "bg-white text-[#6b4a32]" : "bg-[#6b4a32] text-white"
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="m-4 rounded-2xl border border-[#e8e1db] bg-[#faf9f7] p-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#6b4a32]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#6b4a32]">Platform online</span>
            </div>
            <p className="mt-2 text-[9px] leading-5 text-[#a8896f]">All core services are currently responding normally.</p>
          </div>
        </div>
      </aside>

      <div className="min-h-screen w-full">
        <header className="sticky top-0 z-30 w-full border-b border-[#e7dfd8] bg-white/95 backdrop-blur">
          <div className="flex min-h-[74px] w-full items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Open navigation"
                onClick={() => setSidebarOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e8e1db] bg-white text-[#6b4a32] shadow-[0_6px_18px_rgba(74,50,34,0.05)] transition hover:border-[#6b4a32] hover:bg-[#faf9f7]"
              >
                <Menu size={19} strokeWidth={1.8} />
              </button>
              <div className="min-w-0">
                <p className="text-[8px] font-bold uppercase tracking-[0.24em] text-[#a8896f]">Platform administration</p>
                <h1 className="mt-1 truncate font-display text-[24px] font-semibold tracking-[-0.025em] text-[#2b211b]">
                  {nav.find((n) => n.id === view)?.label}
                </h1>
              </div>
            </div>
            <div className="hidden items-center gap-3 sm:flex">
              <div className="flex items-center gap-2 rounded-full border border-[#e8e1db] bg-white px-3 py-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#6b4a32]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#766b63]">System operational</span>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e1db] text-[#6b4a32]">
                <Users size={15} />
              </div>
            </div>
          </div>

        </header>

        <section className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
          {view === "overview" && (
            <>
              <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="h-px w-8 bg-[#6b4a32]" />
                    <span className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#6b4a32]">Platform overview</span>
                  </div>
                  <h2 className="font-display text-[34px] font-semibold tracking-[-0.03em]">Command center</h2>
                  <p className="mt-2 max-w-xl text-[11px] leading-6 text-[#766b63]">
                    A clear operational view of restaurants, subscriptions, activity and service health.
                  </p>
                </div>
                <button
                  onClick={() => setView("restaurants")}
                  className="flex h-10 items-center justify-center gap-2 rounded-xl bg-[#6b4a32] px-4 text-[9px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#4a3222]"
                >
                  View restaurants <ArrowUpRight size={14} />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {platformMetrics.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.label} className="rounded-2xl border border-[#e8e1db] bg-white p-5 shadow-[0_8px_28px_rgba(74,50,34,0.035)]">
                      <div className="flex items-start justify-between">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#6b4a32]/15 bg-[#faf9f7] text-[#6b4a32]">
                          <Icon size={16} strokeWidth={1.7} />
                        </div>
                        <ArrowUpRight size={14} className="text-[#b3a69c]" />
                      </div>
                      <p className="mt-5 text-[9px] font-bold uppercase tracking-[0.16em] text-[#a8896f]">{card.label}</p>
                      <p className="mt-1 font-display text-[28px] font-semibold text-[#2b211b]">{card.value}</p>
                      <p className="mt-1 text-[9px] text-[#766b63]">{card.note}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 grid gap-5 xl:grid-cols-[1.45fr_0.85fr]">
                <div className="rounded-2xl border border-[#e8e1db] bg-white p-5">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#a8896f]">Recent activity</p>
                      <h3 className="mt-1 font-display text-[20px] font-semibold">Platform events</h3>
                    </div>
                    <button onClick={() => setView("audit")} className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#6b4a32]">View all</button>
                  </div>
                  <div className="divide-y divide-[#eee8e3]">
                    {audits.slice(0, 5).map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-4 py-4">
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-semibold text-[#2b211b]">{item.action}</p>
                          <p className="mt-1 text-[9px] text-[#a8896f]">{item.actor} · {item.target}</p>
                        </div>
                        <span className="shrink-0 text-[9px] text-[#a8896f]">{item.time}</span>
                      </div>
                    ))}
                    {!auditsQuery.isLoading && audits.length === 0 && <p className="py-6 text-center text-[9px] text-[#a8896f]">No items found</p>}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e8e1db] bg-white p-5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#a8896f]">Service health</p>
                  <h3 className="mt-1 font-display text-[20px] font-semibold">All systems</h3>
                  <div className="mt-5 space-y-3">
                    {health.map((item) => {
                      const Icon = item.icon;
                      return (
                        <div key={item.name} className="flex items-center gap-3 rounded-xl border border-[#eee8e3] p-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#faf9f7] text-[#6b4a32]"><Icon size={14} /></div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-semibold">{item.name}</p>
                            <p className="mt-0.5 text-[8px] text-[#a8896f]">{item.status}</p>
                          </div>
                          <CheckCircle2 size={15} className="text-[#6b4a32]" />
                        </div>
                      );
                    })}
                    {health.length === 0 && <p className="py-3 text-[9px] text-[#a8896f]">{healthQuery.isError ? "Health check unavailable" : "Checking services…"}</p>}
                  </div>
                </div>
              </div>
            </>
          )}

          {view === "restaurants" && (
            <>
              <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#a8896f]">Tenant directory</p>
                  <h2 className="mt-1 font-display text-[30px] font-semibold">Restaurants</h2>
                </div>
                <div className="relative w-full md:w-[300px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a8896f]" size={15} />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search restaurant, city or ID..." className="h-10 w-full rounded-xl border border-[#e8e1db] bg-white pl-9 pr-3 text-[10px] outline-none focus:border-[#6b4a32]" />
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#e8e1db] bg-white">
                <div className="hidden grid-cols-[1.5fr_1fr_0.8fr_0.7fr_0.7fr_40px] gap-4 border-b border-[#eee8e3] px-5 py-3 md:grid">
                  {["Restaurant", "City", "Plan", "Tables", "Status", ""].map((h) => <span key={h} className="text-[8px] font-bold uppercase tracking-[0.14em] text-[#a8896f]">{h}</span>)}
                </div>
                {restaurantsQuery.isLoading ? <p className="px-5 py-8 text-center text-[9px] text-[#a8896f]">Loading restaurants…</p> : null}
                {restaurantsQuery.isError ? <p role="alert" className="px-5 py-8 text-center text-[9px] text-red-700">Unable to load restaurants.</p> : null}
                {!restaurantsQuery.isLoading && !restaurantsQuery.isError && filteredRestaurants.length === 0 ? <p className="px-5 py-8 text-center text-[9px] text-[#a8896f]">No items found</p> : null}
                {filteredRestaurants.map((restaurant) => (
                  <button key={restaurant.id} onClick={() => setSelectedRestaurant(restaurant)} className="grid w-full grid-cols-1 gap-2 border-b border-[#eee8e3] px-5 py-4 text-left transition hover:bg-[#fcfaf8] md:grid-cols-[1.5fr_1fr_0.8fr_0.7fr_0.7fr_40px] md:items-center md:gap-4">
                    <div>
                      <p className="text-[11px] font-semibold">{restaurant.name}</p>
                      <p className="mt-1 text-[8px] font-mono text-[#a8896f]">{restaurant.id}</p>
                    </div>
                    <span className="text-[10px] text-[#766b63]">{restaurant.city}</span>
                    <span className="w-fit rounded-full border border-[#6b4a32]/15 bg-[#faf9f7] px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.08em] text-[#6b4a32]">{restaurant.plan}</span>
                    <span className="text-[10px] text-[#766b63]">{restaurant.tables}</span>
                    <span className={`w-fit rounded-full px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.08em] ${restaurant.status === "Active" ? "bg-[#f2eee9] text-[#6b4a32]" : "bg-[#f6f3f0] text-[#a8896f]"}`}>{restaurant.status}</span>
                    <ChevronRight size={15} className="text-[#a8896f]" />
                  </button>
                ))}
              </div>
            </>
          )}

          {view === "approvals" && (
            <>
              <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#a8896f]">Onboarding queue</p>
                  <h2 className="mt-1 font-display text-[30px] font-semibold">Pending Requests</h2>
                  <p className="mt-2 max-w-xl text-[11px] leading-6 text-[#766b63]">
                    New restaurants awaiting review before their team can access the dashboard.
                  </p>
                </div>
                <button
                  onClick={() => void loadPendingRequests()}
                  disabled={pendingStatus === "loading"}
                  className="flex h-10 items-center justify-center gap-2 rounded-xl border border-[#e8e1db] bg-white px-4 text-[9px] font-bold uppercase tracking-[0.12em] text-[#6b4a32] transition hover:border-[#6b4a32] disabled:opacity-60"
                >
                  <RefreshCw
                    size={13}
                    className={pendingStatus === "loading" ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>

              {justApprovedName && (
                <div className="mb-4 flex items-center gap-2.5 rounded-2xl border border-[#6b4a32]/20 bg-[#faf9f7] px-4 py-3">
                  <CheckCircle2 size={15} className="shrink-0 text-[#6b4a32]" />
                  <p className="text-[10.5px] font-semibold text-[#6b4a32]">
                    {justApprovedName} was approved and can now access their dashboard.
                  </p>
                </div>
              )}

              {approveError && (
                <div className="mb-4 flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
                  <AlertCircle size={15} className="shrink-0 text-red-600" />
                  <p className="text-[10.5px] font-semibold text-red-700">{approveError}</p>
                </div>
              )}

              {pendingStatus === "loading" && pendingRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#e8e1db] bg-white py-20">
                  <Loader2 size={20} className="animate-spin text-[#6b4a32]" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#a8896f]">
                    Loading pending requests…
                  </p>
                </div>
              ) : pendingStatus === "error" ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50 py-20 text-center">
                  <AlertCircle size={22} className="text-red-500" />
                  <p className="text-[11px] font-semibold text-red-700">{pendingError}</p>
                  <button
                    onClick={() => void loadPendingRequests()}
                    className="mt-1 rounded-xl bg-[#6b4a32] px-4 py-2 text-[9px] font-bold uppercase tracking-[0.12em] text-white"
                  >
                    Try again
                  </button>
                </div>
              ) : pendingRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#e8e1db] bg-white py-20 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#faf9f7] text-[#6b4a32]">
                    <Inbox size={20} strokeWidth={1.6} />
                  </div>
                  <p className="text-[12px] font-semibold text-[#2b211b]">All caught up</p>
                  <p className="max-w-xs text-[10.5px] leading-5 text-[#a8896f]">
                    There are no restaurant sign-ups waiting for review right now.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingRequests.map((request) => {
                    const isApproving = approvingId === request.userId;
                    const submitted = new Date(request.submittedAt);
                    return (
                      <div
                        key={request.userId}
                        className="rounded-2xl border border-[#e8e1db] bg-white p-5 shadow-[0_8px_28px_rgba(74,50,34,0.035)] transition sm:p-6"
                      >
                        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="text-[14px] font-semibold text-[#2b211b]">
                                {request.restaurantName}
                              </h3>
                              <span className="rounded-full bg-[#faf9f7] px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-[#a8896f]">
                                {request.cuisineType}
                              </span>
                              <span className="flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-amber-700">
                                <Clock3 size={9} />
                                Pending
                              </span>
                            </div>
                            <p className="mt-1 text-[10px] text-[#766b63]">
                              Owner: <span className="font-semibold text-[#2b211b]">{request.ownerName}</span>
                            </p>

                            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                              <div className="flex items-center gap-2 text-[10px] text-[#766b63]">
                                <Mail size={12} className="shrink-0 text-[#a8896f]" />
                                <span className="truncate">{request.email}</span>
                              </div>
                              <div className="flex items-center gap-2 text-[10px] text-[#766b63]">
                                <Phone size={12} className="shrink-0 text-[#a8896f]" />
                                <span className="truncate">{request.phone}</span>
                              </div>
                              <div className="flex items-center gap-2 text-[10px] text-[#766b63] sm:col-span-2">
                                <MapPin size={12} className="shrink-0 text-[#a8896f]" />
                                <span className="truncate">{request.address}</span>
                              </div>
                            </div>

                            <p className="mt-4 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#b2a59b]">
                              Submitted{" "}
                              {submitted.toLocaleDateString(undefined, {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })}{" "}
                              ·{" "}
                              {submitted.toLocaleTimeString(undefined, {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>

                          <button
                            onClick={() => void handleApprove(request)}
                            disabled={isApproving || approvingId !== null}
                            className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#6b4a32] px-5 text-[9px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#4a3222] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isApproving ? (
                              <>
                                <Loader2 size={13} className="animate-spin" />
                                Approving…
                              </>
                            ) : (
                              <>
                                <Check size={13} />
                                Approve
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {view === "subscriptions" && (
            <>
              <div className="mb-6">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#a8896f]">Billing overview</p>
                <h2 className="mt-1 font-display text-[30px] font-semibold">Subscriptions</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {planSummaries.map((plan) => (
                  <div key={plan.name} className="rounded-2xl border border-[#e8e1db] bg-white p-5">
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#a8896f]">{plan.name}</p>
                    <p className="mt-2 font-display text-[34px] font-semibold text-[#6b4a32]">{plan.count}</p>
                    <p className="mt-1 text-[10px] font-semibold">PKR {plan.monthly.toLocaleString()} / month</p>
                  </div>
                ))}
                {planSummaries.length === 0 && <p className="col-span-full text-center text-[9px] text-[#a8896f]">No items found</p>}
              </div>
              <div className="mt-5 rounded-2xl border border-[#e8e1db] bg-white">
                {restaurants.map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-4 border-b border-[#eee8e3] px-5 py-4 last:border-0">
                    <div><p className="text-[11px] font-semibold">{r.name}</p><p className="mt-1 text-[8px] text-[#a8896f]">{r.plan} plan</p></div>
                    <span className="text-[10px] font-semibold text-[#6b4a32]">{r.monthly ? `PKR ${r.monthly.toLocaleString()}` : "Trial"}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {view === "audit" && (
            <>
              <div className="mb-6">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#a8896f]">Traceability</p>
                <h2 className="mt-1 font-display text-[30px] font-semibold">Audit Logs</h2>
              </div>
              <div className="rounded-2xl border border-[#e8e1db] bg-white">
                {audits.map((item) => (
                  <div key={item.id} className="flex items-start gap-4 border-b border-[#eee8e3] px-5 py-5 last:border-0">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#faf9f7] text-[#6b4a32]"><FileClock size={14} /></div>
                    <div className="min-w-0 flex-1"><p className="text-[11px] font-semibold">{item.action}</p><p className="mt-1 text-[9px] text-[#a8896f]">{item.actor} · {item.target}</p></div>
                    <span className="shrink-0 text-[9px] text-[#a8896f]">{item.time}</span>
                  </div>
                ))}
                {!auditsQuery.isLoading && audits.length === 0 && <p className="px-5 py-8 text-center text-[9px] text-[#a8896f]">No items found</p>}
              </div>
            </>
          )}

          {view === "health" && (
            <>
              <div className="mb-6">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#a8896f]">Infrastructure</p>
                <h2 className="mt-1 font-display text-[30px] font-semibold">System Health</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {health.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.name} className="rounded-2xl border border-[#e8e1db] bg-white p-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6b4a32] text-white"><Icon size={17} /></div>
                        <div className="flex-1"><p className="text-[11px] font-semibold">{item.name}</p><p className="mt-1 text-[9px] text-[#a8896f]">{item.status}</p></div>
                        <CheckCircle2 size={17} className="text-[#6b4a32]" />
                      </div>
                      <div className="mt-5 flex items-end justify-between border-t border-[#eee8e3] pt-4">
                        <div><p className="text-[8px] font-bold uppercase tracking-[0.14em] text-[#a8896f]">Current status</p><p className="mt-1 font-display text-[20px] font-semibold text-[#6b4a32]">{item.status}</p></div>
                        <span className="rounded-full bg-[#f3eee9] px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.1em] text-[#6b4a32]">Live check</span>
                      </div>
                    </div>
                  );
                })}
                {health.length === 0 && <p className="col-span-full text-center text-[9px] text-[#a8896f]">{healthQuery.isError ? "Health check unavailable" : "Checking services…"}</p>}
              </div>
            </>
          )}
        </section>
      </div>

      {selectedRestaurant && (
        <div className="fixed inset-0 z-50 flex items-end justify-end bg-[#2b211b]/20 backdrop-blur-[2px]" onClick={() => setSelectedRestaurant(null)}>
          <div className="h-full w-full max-w-[430px] overflow-y-auto border-l border-[#e8e1db] bg-white p-6 shadow-[-20px_0_60px_rgba(43,33,27,0.12)]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#a8896f]">Restaurant profile</p>
                <h3 className="mt-1 font-display text-[25px] font-semibold">{selectedRestaurant.name}</h3>
              </div>
              <button onClick={() => setSelectedRestaurant(null)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e1db] text-[#6b4a32]"><X size={15} /></button>
            </div>
            <div className="mt-7 grid grid-cols-2 gap-3">
              {[
                ["Restaurant ID", selectedRestaurant.id],
                ["Location", selectedRestaurant.city],
                ["Plan", selectedRestaurant.plan],
                ["Tables", String(selectedRestaurant.tables)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-[#eee8e3] bg-[#faf9f7] p-4">
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#a8896f]">{label}</p>
                  <p className="mt-2 text-[11px] font-semibold">{value}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-2xl border border-[#e8e1db] p-5">
              <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-[#a8896f]">Account status</p>
              <div className="mt-3 flex items-center gap-2"><CheckCircle2 size={16} className="text-[#6b4a32]" /><span className="text-[11px] font-semibold">{selectedRestaurant.status}</span></div>
              <p className="mt-3 text-[9px] leading-5 text-[#766b63]">Restaurant data is loaded from the platform database.</p>
              {selectedRestaurant.status !== "Active" && <button type="button" onClick={() => void activateSelectedRestaurant()} className="mt-4 rounded-full bg-[#6b4a32] px-4 py-2 text-[8px] font-bold uppercase text-white">Activate restaurant</button>}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
