"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Check,
  Clock3,
  MapPin,
  MessageSquare,
  PhoneCall,
  RefreshCw,
  Search,
  UserRound,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { RunnerHeader } from "./RunnerHeader";
import { RunnerBottomNav } from "./RunnerBottomNav";
import { cardBase, formatElapsed, getUrgency } from "./design-system";
import {
  useGetBranchOrdersQuery,
  useUpdateOrderStatusMutation,
  type BranchOrder,
} from "../../../store/apiSlice";
import { useRestaurantBranch } from "../../../hooks/useRestaurantBranch";

/* ------------------------------------------------------------------ */
/* Application data + logic — UNCHANGED from the existing page.        */
/* Only the presentation below has been redesigned.                    */
/* ------------------------------------------------------------------ */

type DeliveryStatus = "ready" | "claimed";

type RunnerOrder = {
  id: string;
  displayId: string;
  table: string;
  status: DeliveryStatus;
  readyAt: number;
  items: {
    name: string;
    quantity: number;
    image_url?: string | null;
  }[];
  note?: string;
};

type AssistanceRequest = {
  id: string;
  table: string;
  type: "Waiter" | "Bill";
  createdAt: number;
};

const initialNow = Date.now();

export default function RunnerPage() {
  const { branchId } = useRestaurantBranch();
  const ordersQuery = useGetBranchOrdersQuery(
    { branchId: branchId ?? "", activeOnly: true },
    { skip: !branchId, pollingInterval: 5000, refetchOnFocus: true },
  );
  const [setOrderStatus] = useUpdateOrderStatusMutation();
  const [claimedIds, setClaimedIds] = useState<string[]>([]);
  const [requests, setRequests] = useState<AssistanceRequest[]>([]);
  const [now, setNow] = useState(initialNow);
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [activeTab, setActiveTab] = useState<"handoff" | "requests">(
    "handoff",
  );
  const [toast, setToast] = useState("");

  const orders = useMemo<RunnerOrder[]>(
    () =>
      (ordersQuery.data?.orders ?? [])
        .filter((order) => order.status === "READY")
        .map((order) => ({
          id: order.id,
          displayId: order.order_number,
          table: `T-${order.table_number}`,
          status: claimedIds.includes(order.id) ? "claimed" : "ready",
          readyAt: order.created_at ? new Date(order.created_at).getTime() : now,
          items: order.items.map(({ name, quantity, image_url }) => ({ name, quantity, image_url })),
          note: order.items.map((item) => item.notes).filter(Boolean).join(" · ") || undefined,
        })),
    [claimedIds, now, ordersQuery.data],
  );

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const stored = sessionStorage.getItem("smart-dine:runner-claimed");
        if (stored) setClaimedIds(JSON.parse(stored) as string[]);
      } catch {
        sessionStorage.removeItem("smart-dine:runner-claimed");
      }
    });
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timeout = window.setTimeout(() => {
      setToast("");
    }, 2400);

    return () => window.clearTimeout(timeout);
  }, [toast]);

  const filteredOrders = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return orders;

    return orders.filter((order) => {
      const items = order.items
        .map((item) => item.name)
        .join(" ")
        .toLowerCase();

      return (
        order.id.toLowerCase().includes(value) ||
        order.table.toLowerCase().includes(value) ||
        items.includes(value)
      );
    });
  }, [orders, search]);

  const readyOrders = filteredOrders.filter(
    (order) => order.status === "ready",
  );

  const claimedOrders = filteredOrders.filter(
    (order) => order.status === "claimed",
  );

  function claimOrder(orderId: string) {
    setClaimedIds((current) => {
      const next = current.includes(orderId) ? current : [...current, orderId];
      sessionStorage.setItem("smart-dine:runner-claimed", JSON.stringify(next));
      return next;
    });

    const displayId = orders.find((order) => order.id === orderId)?.displayId ?? orderId;
    setToast(`Order ${displayId} claimed`);
  }

  async function markDelivered(orderId: string) {
    try {
      await setOrderStatus({ orderId, status: "DELIVERED" }).unwrap();
      setClaimedIds((current) => {
        const next = current.filter((id) => id !== orderId);
        sessionStorage.setItem("smart-dine:runner-claimed", JSON.stringify(next));
        return next;
      });
      const displayId = orders.find((order) => order.id === orderId)?.displayId ?? orderId;
      setToast(`Order ${displayId} delivered successfully`);
    } catch {
      setToast(`Unable to deliver order ${orderId}`);
    }
  }

  function resolveRequest(requestId: string) {
    setRequests((current) =>
      current.filter((request) => request.id !== requestId),
    );

    setToast("Service request resolved");
  }

  function resetBoard() {
    void ordersQuery.refetch();
    setNow(Date.now());
    setToast("Service board refreshed");
  }

  /* ------------------------------------------------------------------ */
  /* Presentation — redesigned to match the reference.                   */
  /* ------------------------------------------------------------------ */

  return (
    <main className="min-h-screen bg-[#FCFBFA] pb-28 text-[#2B211B] sm:pb-32">
      <RunnerHeader now={now} online />

      <section className="mx-auto max-w-[1600px] px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
        {/* -------------------------- Hero / summary panel -------------------------- */}
        <div className="relative overflow-hidden rounded-[22px] border border-[#E8E1DB] shadow-[0_14px_46px_rgba(43,33,27,0.07)]">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1800&q=85')",
              backgroundPosition: "center 40%",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#2B211B]/90 via-[#2B211B]/55 to-[#2B211B]/10"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#2B211B]/35 via-transparent to-transparent"
          />

          <div className="relative z-10 flex flex-col gap-6 p-5 sm:p-7 lg:flex-row lg:items-start lg:justify-between lg:p-8">
            <div>
              <div className="mb-2.5 flex items-center gap-2">
                <span className="h-px w-8 bg-white/70" />
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/85">
                  Service Floor
                </span>
              </div>

              <h1 className="font-display text-[30px] font-semibold leading-[1.05] tracking-[-0.02em] text-white drop-shadow-sm sm:text-[38px]">
                Runner Board
              </h1>

              <p className="mt-3 max-w-[420px] text-[12px] leading-[1.7] text-white/80">
                Move prepared orders from the kitchen to the right table,
                while keeping guest requests visible.
              </p>

              {/* Tabs */}
              <div className="mt-5 inline-flex items-center gap-1 rounded-full border border-[#E8E1DB] bg-white p-1 shadow-[0_6px_18px_rgba(43,33,27,0.05)]">
                <button
                  type="button"
                  onClick={() => setActiveTab("handoff")}
                  className={`rounded-full px-4 py-2 text-[9.5px] font-bold uppercase tracking-[0.14em] transition ${
                    activeTab === "handoff"
                      ? "bg-[#6B4A32] text-white shadow-[0_6px_16px_rgba(74,50,34,0.25)]"
                      : "text-[#6B4A32] hover:bg-[#FBF7F3]"
                  }`}
                >
                  Order Handoff
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("requests")}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-[9.5px] font-bold uppercase tracking-[0.14em] transition ${
                    activeTab === "requests"
                      ? "bg-[#6B4A32] text-white shadow-[0_6px_16px_rgba(74,50,34,0.25)]"
                      : "text-[#6B4A32] hover:bg-[#FBF7F3]"
                  }`}
                >
                  Guest Requests
                  {requests.length > 0 && (
                    <span
                      className={`flex h-4.5 min-w-[18px] items-center justify-center rounded-full px-1 text-[8px] font-bold ${
                        activeTab === "requests"
                          ? "bg-white text-[#6B4A32]"
                          : "bg-[#6B4A32] text-white"
                      }`}
                    >
                      {requests.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Summary */}
            <div className="flex shrink-0 items-stretch gap-0 divide-x divide-[#E8E1DB] self-start rounded-[16px] border border-[#E8E1DB] bg-white shadow-[0_10px_28px_rgba(43,33,27,0.06)]">
              <SummaryStat
                label="Ready"
                value={orders.filter((o) => o.status === "ready").length}
                dot="bg-amber-500"
              />
              <SummaryStat
                label="Claimed"
                value={orders.filter((o) => o.status === "claimed").length}
                dot="bg-sky-500"
              />
              <SummaryStat
                label="Requests"
                value={requests.length}
                dot="bg-[#A8896F]"
              />
            </div>
          </div>
        </div>

        {/* -------------------------- Toolbar: search + refresh -------------------------- */}
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            onClick={() => setShowSearch((value) => !value)}
            className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#E8E1DB] bg-white text-[#6B4A32] transition hover:border-[#6B4A32] hover:bg-[#6B4A32] hover:text-white"
            aria-label="Search"
          >
            <Search size={16} strokeWidth={1.7} />
          </button>

          <button
            onClick={resetBoard}
            className="flex h-10 items-center gap-2 rounded-[12px] border border-[#6B4A32] bg-white px-3 text-[#6B4A32] shadow-[0_4px_14px_rgba(74,50,34,0.05)] transition hover:bg-[#6B4A32] hover:text-white"
          >
            <RefreshCw size={14} strokeWidth={1.7} />
            <span className="hidden text-[9.5px] font-bold uppercase tracking-[0.14em] sm:inline">
              Refresh
            </span>
          </button>
        </div>

        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="relative mt-3">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A8896F]"
                />
                <input
                  autoFocus
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search order, table or item..."
                  className="h-11 w-full rounded-[12px] border border-[#E8E1DB] bg-white pl-9 pr-9 text-[13px] outline-none placeholder:text-[#A8896F] shadow-[0_4px_16px_rgba(74,50,34,0.03)] focus:border-[#6B4A32] focus:ring-2 focus:ring-[#6B4A32]/10"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#766B63]"
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* -------------------------- Tab content -------------------------- */}
        <div className="mt-7">
          <AnimatePresence mode="wait">
            {activeTab === "handoff" ? (
              <motion.div
                key="handoff"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-9"
              >
                {/* Ready */}
                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-[19px] font-semibold text-[#2B211B]">
                        Ready for delivery
                      </h2>
                      <p className="mt-0.5 text-[9px] uppercase tracking-[0.14em] text-[#A8896F]">
                        Collect from kitchen
                      </p>
                    </div>
                    <span className="rounded-[8px] border border-[#E8E1DB] px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#6B4A32]">
                      {readyOrders.length.toString().padStart(2, "0")}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <AnimatePresence mode="popLayout">
                      {readyOrders.map((order) => {
                        const urgency = getUrgency(order.readyAt, now);
                        return (
                          <OrderRow
                            key={order.id}
                            order={order}
                            now={now}
                            urgency={urgency}
                            action={
                              <button
                                onClick={() => claimOrder(order.id)}
                                className={`flex h-11 items-center justify-center gap-2 rounded-[10px] px-5 text-[9.5px] font-bold uppercase tracking-[0.13em] transition sm:h-12 sm:px-6 ${
                                  urgency === "normal"
                                    ? "bg-[#6B4A32] text-white hover:bg-[#4A3222]"
                                    : "border border-[#6B4A32] bg-white text-[#6B4A32] hover:bg-[#6B4A32] hover:text-white"
                                }`}
                              >
                                <UserRound size={14} strokeWidth={1.8} />
                                Claim Order
                                <ArrowRightIcon />
                              </button>
                            }
                          />
                        );
                      })}
                    </AnimatePresence>

                    {readyOrders.length === 0 && (
                      <EmptyState
                        icon={<UtensilsCrossed size={17} strokeWidth={1.6} />}
                        title="No orders waiting"
                        description="New kitchen-ready orders will appear here."
                      />
                    )}
                  </div>
                </section>

                {/* Claimed / My deliveries */}
                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-[19px] font-semibold text-[#2B211B]">
                        My deliveries
                      </h2>
                      <p className="mt-0.5 text-[9px] uppercase tracking-[0.14em] text-[#A8896F]">
                        Orders in your care
                      </p>
                    </div>
                    <span className="rounded-[8px] border border-[#E8E1DB] px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#6B4A32]">
                      {claimedOrders.length.toString().padStart(2, "0")}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <AnimatePresence mode="popLayout">
                      {claimedOrders.map((order) => (
                        <OrderRow
                          key={order.id}
                          order={order}
                          now={now}
                          urgency={getUrgency(order.readyAt, now)}
                          claimed
                          action={
                            <button
                              onClick={() => markDelivered(order.id)}
                              className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#6B4A32] px-5 text-[9.5px] font-bold uppercase tracking-[0.13em] text-white transition hover:bg-[#4A3222] sm:h-12 sm:px-6"
                            >
                              Mark Delivered
                              <Check size={14} strokeWidth={1.9} />
                            </button>
                          }
                        />
                      ))}
                    </AnimatePresence>

                    {claimedOrders.length === 0 && (
                      <EmptyState
                        icon={<Check size={17} strokeWidth={1.6} />}
                        title="Nothing assigned"
                        description="Claim a ready order to start a delivery."
                      />
                    )}
                  </div>
                </section>
              </motion.div>
            ) : (
              <motion.div
                key="requests"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-[19px] font-semibold text-[#2B211B]">
                      Guest assistance
                    </h2>
                    <p className="mt-0.5 text-[9px] uppercase tracking-[0.14em] text-[#A8896F]">
                      Respond to table requests
                    </p>
                  </div>
                  <div className="flex h-9 items-center gap-2 rounded-[11px] border border-[#E8E1DB] bg-white px-3 shadow-[0_4px_14px_rgba(74,50,34,0.04)]">
                    <Bell size={13} strokeWidth={1.7} className="text-[#6B4A32]" />
                    <span className="font-mono text-[10px] font-semibold text-[#6B4A32]">
                      {requests.length} active
                    </span>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <AnimatePresence mode="popLayout">
                    {requests.map((request) => {
                      const urgency = getUrgency(request.createdAt, now);
                      return (
                        <motion.article
                          layout
                          key={request.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.97 }}
                          className={`overflow-hidden ${cardBase}`}
                        >
                          <div className="flex items-start justify-between px-4 py-4">
                            <div className="flex gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#E8E1DB] bg-white text-[#6B4A32]">
                                {request.type === "Bill" ? (
                                  <PhoneCall size={16} strokeWidth={1.7} />
                                ) : (
                                  <Bell size={16} strokeWidth={1.7} />
                                )}
                              </div>
                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#6B4A32]">
                                  {request.type} Request
                                </p>
                                <p className="mt-1 font-display text-[19px] font-semibold text-[#2B211B]">
                                  Table {request.table}
                                </p>
                                <p className="mt-1 text-[9px] uppercase tracking-[0.1em] text-[#A8896F]">
                                  Request {request.id}
                                </p>
                              </div>
                            </div>

                            <div
                              className={`flex items-center gap-1 text-[9px] font-semibold ${
                                urgency === "urgent" ? "text-[#6B4A32]" : "text-[#766B63]"
                              }`}
                            >
                              <Clock3 size={12} />
                              {formatElapsed(request.createdAt, now)}
                            </div>
                          </div>

                          <button
                            onClick={() => resolveRequest(request.id)}
                            className="flex h-12 w-full items-center justify-center gap-2 border-t border-[#E8E1DB] bg-[#6B4A32] text-[9px] font-bold uppercase tracking-[0.15em] text-white transition hover:bg-[#4A3222]"
                          >
                            Resolve Request
                            <Check size={14} strokeWidth={1.8} />
                          </button>
                        </motion.article>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {requests.length === 0 && (
                  <EmptyState
                    icon={<Check size={17} strokeWidth={1.6} />}
                    title="All requests resolved"
                    description="There are currently no guest assistance requests."
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* -------------------------- Service panel -------------------------- */}
        <div className="relative mt-8 flex items-center gap-4 overflow-hidden rounded-[18px] border border-[#E8E1DB] bg-white p-4 shadow-[0_8px_26px_rgba(43,33,27,0.05)] sm:p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#6B4A32] text-white">
            <MessageSquare size={18} strokeWidth={1.7} />
          </div>
          <p className="max-w-[320px] text-[12px] leading-[1.6] text-[#2B211B]">
            Keep an eye on guest requests and deliver orders on time.
          </p>
          <div className="relative ml-auto hidden h-20 w-56 shrink-0 overflow-hidden rounded-[12px] sm:block">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1400&q=80')",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-l from-transparent via-white/10 to-white/70" />
            <p className="absolute left-3 top-1/2 -translate-y-1/2 -rotate-3 font-script text-[15px] italic leading-tight text-[#6B4A32]">
              Great Service
              <br />
              Builds Loyalty
            </p>
          </div>
        </div>
      </section>

      {/* -------------------------- Toast -------------------------- */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="fixed bottom-[104px] right-4 z-50 flex max-w-[calc(100%-32px)] items-center gap-2 rounded-[14px] border border-[#6B4A32] bg-white px-4 py-3 shadow-[0_12px_35px_rgba(43,33,27,0.13)] sm:right-6 sm:bottom-28"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] bg-[#6B4A32] text-white">
              <Check size={13} strokeWidth={2} />
            </div>
            <span className="text-[10px] font-semibold tracking-[0.04em] text-[#2B211B]">
              {toast}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <RunnerBottomNav active="home" ordersBadge={readyOrders.length} />
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Presentational helpers                                              */
/* ------------------------------------------------------------------ */

function SummaryStat({
  label,
  value,
  dot,
}: {
  label: string;
  value: number;
  dot: string;
}) {
  return (
    <div className="px-4 py-3 sm:px-5 sm:py-3.5">
      <p className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#A8896F]">
        {label}
      </p>
      <div className="mt-1.5 flex items-center gap-1.5">
        <span className={`h-2 w-2 rounded-full ${dot}`} />
        <span className="font-display text-[20px] font-semibold text-[#2B211B] sm:text-[22px]">
          {value}
        </span>
      </div>
    </div>
  );
}

const OrderRow = React.forwardRef<HTMLElement, {
  order: {
    id: string;
    displayId: string;
    table: string;
    readyAt: number;
    items: { name: string; quantity: number; image_url?: string | null }[];
    note?: string;
  };
  now: number;
  urgency: "normal" | "attention" | "urgent";
  claimed?: boolean;
  action: React.ReactNode;
}>(function OrderRow({ order, now, urgency, claimed = false, action }, ref) {
  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className={`overflow-hidden p-4 sm:p-5 ${cardBase}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch sm:gap-6">
        {/* Order + table */}
        <div className="flex shrink-0 items-start gap-3 sm:w-[190px]">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#6B4A32] text-white shadow-[0_5px_14px_rgba(74,50,34,0.18)]">
            <UtensilsCrossed size={18} strokeWidth={1.7} />
          </div>
          <div>
            <p className="font-display text-[19px] font-semibold text-[#6B4A32]">
              {order.displayId}
            </p>
            <div className="mt-1 flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#766B63]">
              <MapPin size={11} strokeWidth={1.8} />
              Table {order.table}
            </div>
          </div>
        </div>

        {/* Divider (desktop only) */}
        <div className="hidden w-px shrink-0 self-stretch bg-[#E8E1DB] sm:block" />

        {/* Items */}
        <div className="flex-1 border-t border-dashed border-[#E8E1DB] pt-3 sm:border-t-0 sm:pt-0">
          <div className="space-y-1.5">
            {order.items.map((item) => (
              <div key={`${item.name}-${item.quantity}`} className="flex items-center gap-2">
                {item.image_url ? <img src={item.image_url} alt="" className="h-8 w-8 rounded-md object-cover" /> : null}
                <span className="min-w-0 flex-1 text-[11.5px] font-medium text-[#2B211B]">{item.name}</span>
                <span className="font-mono text-[10px] font-semibold text-[#6B4A32]">×{item.quantity}</span>
              </div>
            ))}
          </div>

          {order.note && (
            <div className="mt-3 border-l-2 border-[#6B4A32] pl-3">
              <p className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#6B4A32]">
                Service note
              </p>
              <p className="mt-0.5 text-[10px] leading-5 text-[#766B63]">
                {order.note}
              </p>
            </div>
          )}
        </div>

        {/* Divider (desktop only) */}
        <div className="hidden w-px shrink-0 self-stretch bg-[#E8E1DB] sm:block" />

        {/* Time + action */}
        <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-dashed border-[#E8E1DB] pt-3 sm:w-[220px] sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
          <div className="sm:text-right">
            <div
              className={`flex items-center gap-1.5 text-[10px] font-semibold sm:justify-end ${
                urgency === "urgent"
                  ? "text-[#6B4A32]"
                  : urgency === "attention"
                    ? "text-[#766B63]"
                    : "text-[#A8896F]"
              }`}
            >
              <Clock3 size={13} strokeWidth={1.8} />
              <span className="font-mono">{formatElapsed(order.readyAt, now)}</span>
            </div>
            <p className="mt-0.5 text-[8px] uppercase tracking-[0.12em] text-[#A8896F]">
              {claimed ? "assigned" : "waiting"}
            </p>
          </div>
          {action}
        </div>
      </div>
    </motion.article>
  );
});

function ArrowRightIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M5 12H19M13 6L19 12L13 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[190px] flex-col items-center justify-center rounded-[18px] border border-dashed border-[#E8E1DB] bg-white px-5 text-center shadow-[0_6px_20px_rgba(74,50,34,0.025)]">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#E8E1DB] text-[#A8896F]">
        {icon}
      </div>
      <p className="font-display text-[16px] font-medium text-[#6B4A32]">
        {title}
      </p>
      <p className="mt-1 max-w-[260px] text-[9px] leading-5 text-[#A8896F]">
        {description}
      </p>
    </div>
  );
}
