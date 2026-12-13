"use client";

import { useEffect, useMemo, useState } from "react";
import {
  useGetBranchOrdersQuery,
  useUpdateOrderStatusMutation,
} from "../../../../store/apiSlice";
import { useRestaurantBranch } from "../../../../hooks/useRestaurantBranch";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Clock3,
  MapPin,
  Search,
  UserRound,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { RunnerHeader } from "../RunnerHeader";
import { RunnerBottomNav } from "../RunnerBottomNav";
import { cardBase, formatElapsed, getUrgency } from "../design-system";

const initialNow = Date.now();

/* ------------------------------------------------------------------ */
/* Data + logic — same order shape and statuses as the Runner Board.   */
/* In production this reads from the same order source as Home; the   */
/* three states (Ready / Claimed / Delivered) mirror what the app      */
/* already tracks — no new statuses are invented.                      */
/* ------------------------------------------------------------------ */

type OrderStatus = "ready" | "claimed" | "delivered";

type Order = {
  id: string;
  displayId: string;
  table: string;
  status: OrderStatus;
  readyAt: number;
  items: { name: string; quantity: number; image_url?: string | null }[];
  note?: string;
};

const STATUS_TABS: { key: OrderStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "ready", label: "Ready" },
  { key: "claimed", label: "Claimed" },
  { key: "delivered", label: "Delivered" },
];

export default function OrdersPage() {
  const { branchId } = useRestaurantBranch();
  const ordersQuery = useGetBranchOrdersQuery(
    { branchId: branchId ?? "", activeOnly: false },
    { skip: !branchId, pollingInterval: 5000, refetchOnFocus: true },
  );
  const [setOrderStatus] = useUpdateOrderStatusMutation();
  const [claimedIds, setClaimedIds] = useState<string[]>([]);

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

  const orders = useMemo<Order[]>(
    () =>
      (ordersQuery.data?.orders ?? [])
        .filter((order) => order.status === "READY" || order.status === "DELIVERED")
        .map((order) => ({
          id: order.id,
          displayId: order.order_number,
          table: `T-${order.table_number}`,
          status: order.status === "DELIVERED" ? "delivered" : claimedIds.includes(order.id) ? "claimed" : "ready",
          readyAt: order.created_at ? new Date(order.created_at).getTime() : 0,
          items: order.items.map(({ name, quantity, image_url }) => ({ name, quantity, image_url })),
          note: order.items.map((item) => item.notes).filter(Boolean).join(" · ") || undefined,
        })),
    [claimedIds, ordersQuery.data],
  );
  const [now, setNow] = useState(initialNow);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [selected, setSelected] = useState<Order | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const filtered = useMemo(() => {
    const value = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (!value) return true;
      const items = order.items.map((i) => i.name).join(" ").toLowerCase();
      return (
        order.id.toLowerCase().includes(value) ||
        order.displayId.toLowerCase().includes(value) ||
        order.table.toLowerCase().includes(value) ||
        items.includes(value)
      );
    });
  }, [orders, statusFilter, search]);

  const counts = useMemo(
    () => ({
      all: orders.length,
      ready: orders.filter((o) => o.status === "ready").length,
      claimed: orders.filter((o) => o.status === "claimed").length,
      delivered: orders.filter((o) => o.status === "delivered").length,
    }),
    [orders],
  );

  function claimOrder(orderId: string) {
    setClaimedIds((current) => {
      const next = current.includes(orderId) ? current : [...current, orderId];
      sessionStorage.setItem("smart-dine:runner-claimed", JSON.stringify(next));
      return next;
    });
  }

  async function markDelivered(orderId: string) {
    try {
      await setOrderStatus({ orderId, status: "DELIVERED" }).unwrap();
      setClaimedIds((current) => {
        const next = current.filter((id) => id !== orderId);
        sessionStorage.setItem("smart-dine:runner-claimed", JSON.stringify(next));
        return next;
      });
    } catch {
      return;
    }
  }

  return (
    <main className="min-h-screen bg-[#FCFBFA] pb-28 text-[#2B211B] sm:pb-32">
      <RunnerHeader now={now} online />

      <section className="mx-auto max-w-[1600px] px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
        {/* Page title */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-px w-8 bg-[#6B4A32]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#6B4A32]">
                Service Floor
              </span>
            </div>
            <h1 className="font-display text-[30px] font-semibold leading-[1.05] tracking-[-0.02em] text-[#2B211B] sm:text-[36px]">
              Orders
            </h1>
            <p className="mt-2 max-w-[440px] text-[12px] leading-[1.7] text-[#766B63]">
              Every order moving through the kitchen and floor right now.
            </p>
          </div>

          <button
            onClick={() => setShowSearch((v) => !v)}
            className="flex h-10 w-10 shrink-0 items-center justify-center self-start rounded-[12px] border border-[#E8E1DB] bg-white text-[#6B4A32] transition hover:border-[#6B4A32] hover:bg-[#6B4A32] hover:text-white sm:self-auto"
            aria-label="Search"
          >
            <Search size={16} strokeWidth={1.7} />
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
              <div className="relative mb-5">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A8896F]" />
                <input
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search order, table or item..."
                  className="h-11 w-full rounded-[12px] border border-[#E8E1DB] bg-white pl-9 pr-9 text-[13px] outline-none placeholder:text-[#A8896F] focus:border-[#6B4A32] focus:ring-2 focus:ring-[#6B4A32]/10"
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

        {/* Status summary + filter tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setStatusFilter(tab.key)}
                className={`flex items-center gap-2 rounded-full border px-4 py-2 text-[9.5px] font-bold uppercase tracking-[0.14em] transition ${
                  active
                    ? "border-[#6B4A32] bg-[#6B4A32] text-white shadow-[0_6px_16px_rgba(74,50,34,0.2)]"
                    : "border-[#E8E1DB] bg-white text-[#6B4A32] hover:border-[#6B4A32]"
                }`}
              >
                {tab.label}
                <span
                  className={`flex h-4.5 min-w-[18px] items-center justify-center rounded-full px-1 text-[8px] font-bold ${
                    active ? "bg-white text-[#6B4A32]" : "bg-[#FBF7F3] text-[#6B4A32]"
                  }`}
                >
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Order list */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((order) => {
              const urgency = getUrgency(order.readyAt, now);
              return (
                <motion.article
                  layout
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  onClick={() => setSelected(order)}
                  className={`cursor-pointer overflow-hidden p-4 sm:p-5 ${cardBase}`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#6B4A32] text-white">
                        <UtensilsCrossed size={17} strokeWidth={1.7} />
                      </div>
                      <div>
                        <p className="font-display text-[18px] font-semibold text-[#6B4A32]">
                          {order.displayId}
                        </p>
                        <div className="mt-1 flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#766B63]">
                          <MapPin size={11} strokeWidth={1.8} />
                          Table {order.table}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-[#2B211B] sm:flex-1 sm:justify-center">
                      {order.items.map((item) => (
                        <span key={item.name} className="whitespace-nowrap">
                          {item.name}{" "}
                          <span className="font-mono text-[10px] text-[#6B4A32]">
                            ×{item.quantity}
                          </span>
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <StatusPill status={order.status} urgency={urgency} />
                      {order.status === "ready" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            claimOrder(order.id);
                          }}
                          className="flex h-9 items-center gap-1.5 rounded-[9px] bg-[#6B4A32] px-3.5 text-[8.5px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#4A3222]"
                        >
                          <UserRound size={12} />
                          Claim
                        </button>
                      )}
                      {order.status === "claimed" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            markDelivered(order.id);
                          }}
                          className="flex h-9 items-center gap-1.5 rounded-[9px] border border-[#6B4A32] px-3.5 text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#6B4A32] transition hover:bg-[#6B4A32] hover:text-white"
                        >
                          <Check size={12} />
                          Deliver
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>

          {filtered.length === 0 && (
            <div className="flex min-h-[190px] flex-col items-center justify-center rounded-[18px] border border-dashed border-[#E8E1DB] bg-white px-5 text-center">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#E8E1DB] text-[#A8896F]">
                <UtensilsCrossed size={17} strokeWidth={1.6} />
              </div>
              <p className="font-display text-[16px] font-medium text-[#6B4A32]">
                No matching orders
              </p>
              <p className="mt-1 max-w-[260px] text-[9px] leading-5 text-[#A8896F]">
                Try a different filter or search term.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Order detail */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-end justify-center bg-[#2B211B]/30 p-3 sm:items-center sm:p-6"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[460px] rounded-[20px] border border-[#E8E1DB] bg-white p-6 shadow-[0_24px_70px_rgba(43,33,27,0.18)]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#A8896F]">
                    Order detail
                  </p>
                  <h3 className="mt-1 font-display text-[26px] font-semibold text-[#6B4A32]">
                    #{selected.id}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#766B63]">
                    <MapPin size={12} />
                    Table {selected.table}
                  </p>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E1DB] text-[#6B4A32]"
                  aria-label="Close"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="mt-5">
                <StatusPill status={selected.status} urgency={getUrgency(selected.readyAt, now)} />
              </div>

              <div className="mt-5 space-y-2 border-t border-[#E8E1DB] pt-4">
                {selected.items.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <span className="text-[12px] text-[#2B211B]">{item.name}</span>
                    <span className="font-mono text-[11px] font-semibold text-[#6B4A32]">
                      ×{item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              {selected.note && (
                <div className="mt-4 border-l-2 border-[#6B4A32] pl-3">
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#6B4A32]">
                    Service note
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-[#766B63]">{selected.note}</p>
                </div>
              )}

              <div className="mt-5 flex items-center gap-2 text-[10px] text-[#766B63]">
                <Clock3 size={13} />
                Waiting {formatElapsed(selected.readyAt, now)}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <RunnerBottomNav active="orders" ordersBadge={counts.ready} />
    </main>
  );
}

function StatusPill({
  status,
  urgency,
}: {
  status: OrderStatus;
  urgency: "normal" | "attention" | "urgent";
}) {
  if (status === "delivered") {
    return (
      <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-emerald-700">
        Delivered
      </span>
    );
  }
  if (status === "claimed") {
    return (
      <span className="rounded-full bg-sky-50 px-3 py-1.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-sky-700">
        Claimed
      </span>
    );
  }
  return (
    <span
      className={`rounded-full px-3 py-1.5 text-[8.5px] font-bold uppercase tracking-[0.1em] ${
        urgency === "urgent"
          ? "bg-[#6B4A32] text-white"
          : "bg-amber-50 text-amber-700"
      }`}
    >
      Ready
    </span>
  );
}
