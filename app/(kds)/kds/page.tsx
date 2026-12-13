"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  Check,
  ChefHat,
  Flame,
  RefreshCw,
  Search,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { KDSShell } from "../../../components/kds/KDSShell";
import { KDSTicket } from "../../../components/kds/KDSTicket";
import { OrderDrawer } from "../../../components/kds/OrderDrawer";
import { useKitchenOrders, statusConfig } from "../../../hooks/useKitchenOrders";
import type { OrderStatus } from "../../../hooks/types";
import { formatElapsed, getPriority } from "../../../lib/priority";

const columns: OrderStatus[] = ["new", "preparing", "ready"];

const statDotColor: Record<OrderStatus, string> = {
  new: "#c17a3f",
  preparing: "#b5432a",
  ready: "#3f7d58",
};

export default function KDSBoardPage() {
  const { orders, now, counts, lastAction, moveOrder, resetBoard } =
    useKitchenOrders();

  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) return orders;

    return orders.filter((order) => {
      const itemNames = order.items.map((item) => item.name).join(" ").toLowerCase();
      return (
        order.id.toLowerCase().includes(value) ||
        order.table.toLowerCase().includes(value) ||
        itemNames.includes(value)
      );
    });
  }, [orders, search]);

  const selectedOrder = orders.find((order) => order.id === selectedOrderId) ?? null;

  function handlePrimaryAction(orderId: string, status: OrderStatus) {
    if (status === "ready") return;
    void moveOrder(orderId, status === "new" ? "preparing" : "ready");
  }

  return (
    <KDSShell active="board">
      <div className="min-h-screen bg-[#f4efe8]">
        {/* Hero / Service floor card */}
        <div className="mx-auto max-w-[1920px] px-5 pt-5 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-[#e8e1db] bg-[#2b1d14] shadow-[0_20px_50px_rgba(43,29,20,0.18)]">
            <div className="absolute inset-0">
              <img
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=60"
                alt=""
                className="h-full w-full object-cover opacity-30"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#2b1d14] via-[#2b1d14]/85 to-[#2b1d14]/30" />
            </div>

            <div className="relative z-10 flex flex-col justify-between gap-6 px-6 py-7 sm:px-8 sm:py-8 lg:flex-row lg:items-start">
              <div className="max-w-xl">
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-px w-6 bg-white/60" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/75">
                    Production Floor
                  </span>
                </div>
                <h1 className="font-display text-[32px] font-semibold tracking-[-0.02em] text-white sm:text-[42px]">
                  Kitchen Orders
                </h1>
                <p className="mt-2 text-[13px] leading-6 text-white/70">
                  Track every ticket from fire to handoff, and keep the pass moving.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setShowSearch((v) => !v)}
                    aria-label="Search orders"
                    className={`flex h-10 items-center gap-2 rounded-full px-4 text-[10px] font-bold uppercase tracking-[0.12em] transition ${
                      showSearch
                        ? "bg-[#6b4a32] text-white"
                        : "border border-white/25 bg-transparent text-white/85 hover:bg-white/10"
                    }`}
                  >
                    <Search size={14} strokeWidth={1.8} />
                    Search
                  </button>
                  <button
                    onClick={() => setSoundEnabled((v) => !v)}
                    aria-label="Toggle kitchen sounds"
                    className={`flex h-10 items-center gap-2 rounded-full px-4 text-[10px] font-bold uppercase tracking-[0.12em] transition ${
                      soundEnabled
                        ? "bg-[#6b4a32] text-white"
                        : "border border-white/25 bg-transparent text-white/85 hover:bg-white/10"
                    }`}
                  >
                    {soundEnabled ? (
                      <Volume2 size={14} strokeWidth={1.8} />
                    ) : (
                      <VolumeX size={14} strokeWidth={1.8} />
                    )}
                    {soundEnabled ? "Sound On" : "Sound Off"}
                  </button>
                  <button
                    onClick={resetBoard}
                    className="flex h-10 items-center gap-2 rounded-full border border-white/25 bg-transparent px-4 text-[10px] font-bold uppercase tracking-[0.12em] text-white/85 transition hover:bg-white/10"
                  >
                    <RefreshCw size={14} strokeWidth={1.8} />
                    Refresh
                  </button>
                </div>
              </div>

              <div className="flex overflow-hidden rounded-2xl border border-[#e8e1db] bg-white shadow-lg">
                {columns.map((key, index) => (
                  <div
                    key={key}
                    className={`min-w-[92px] px-4 py-3 ${
                      index < columns.length - 1 ? "border-r border-[#e8e1db]" : ""
                    }`}
                  >
                    <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#a8896f]">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: statDotColor[key] }}
                      />
                      {key === "new" ? "New" : key === "preparing" ? "Cooking" : "Ready"}
                    </p>
                    <p className="mt-1 font-display text-xl font-semibold text-[#2b1d14]">
                      {counts[key]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <AnimatePresence>
            {showSearch && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-4 rounded-2xl border border-[#e8e1db] bg-white px-4 py-3 shadow-sm">
                  <div className="relative max-w-md">
                    <Search
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a8896f]"
                      size={16}
                    />
                    <input
                      autoFocus
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search order number, table or item..."
                      className="h-11 w-full rounded-xl border border-[#e8e1db] bg-white pl-10 pr-10 text-sm outline-none transition placeholder:text-[#a8896f] focus:border-[#6b4a32] focus:shadow-[0_0_0_3px_rgba(107,74,50,0.07)]"
                    />
                    {search && (
                      <button
                        onClick={() => setSearch("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#766b63] hover:text-[#6b4a32]"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Columns */}
        <div className="mx-auto max-w-[1920px] px-5 py-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#6b4a32]/20 bg-white px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#6b4a32] shadow-sm">
              <ChefHat size={12} strokeWidth={1.8} />
              Live board
            </span>
            <span className="text-[9px] uppercase tracking-[0.12em] text-[#a8896f]">
              Timers update every second
            </span>
          </div>

          <div className="grid gap-4 lg:gap-5 xl:grid-cols-3">
            {columns.map((status) => {
              const config = statusConfig[status];
              const columnOrders = filteredOrders.filter((order) => order.status === status);

              return (
                <section key={status} id={`${status}-column`} className="min-w-0 scroll-mt-32">
                  <div className="mb-3 flex items-center justify-between rounded-2xl border border-[#e8e1db] bg-white px-4 py-3 shadow-[0_10px_30px_rgba(43,33,27,0.05)]">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2b1d14] text-white shadow-sm">
                        {status === "new" && <Bell size={15} strokeWidth={1.8} />}
                        {status === "preparing" && <Flame size={15} strokeWidth={1.8} />}
                        {status === "ready" && <Check size={15} strokeWidth={2} />}
                      </div>
                      <div>
                        <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2b211b]">
                          {config.label}
                        </h2>
                        <p className="mt-0.5 text-[9px] text-[#a8896f]">{config.description}</p>
                      </div>
                    </div>
                    <span className="flex h-7 min-w-7 items-center justify-center rounded-full border border-[#6b4a32]/20 bg-white px-2 font-mono text-[11px] font-semibold text-[#6b4a32]">
                      {columnOrders.length.toString().padStart(2, "0")}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <AnimatePresence mode="popLayout">
                      {columnOrders.map((order) => (
                        <KDSTicket
                          key={order.id}
                          order={order}
                          now={now}
                          onPrimaryAction={handlePrimaryAction}
                          onOpenDetail={setSelectedOrderId}
                        />
                      ))}
                    </AnimatePresence>

                    {columnOrders.length === 0 && (
                      <div className="flex min-h-[160px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#e8e1db] bg-white px-5 text-center">
                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#2b1d14] text-white">
                          {status === "new" && <Bell size={15} strokeWidth={1.7} />}
                          {status === "preparing" && <Flame size={15} strokeWidth={1.7} />}
                          {status === "ready" && <Check size={15} strokeWidth={1.7} />}
                        </div>
                        <p className="font-display text-[15px] font-medium text-[#2b1d14]">
                          All clear
                        </p>
                        <p className="mt-1 max-w-[220px] text-[9px] leading-5 text-[#a8896f]">
                          No {config.label.toLowerCase()} orders at the moment.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        {/* Toast */}
        <AnimatePresence>
          {lastAction && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="fixed bottom-6 left-1/2 z-50 flex w-[calc(100%-32px)] max-w-[420px] -translate-x-1/2 items-center gap-2 rounded-2xl border border-[#6b4a32]/25 bg-white px-4 py-3 shadow-[0_16px_45px_rgba(43,33,27,0.13)] sm:w-auto"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#2b1d14] text-white">
                <Check size={13} strokeWidth={2} />
              </div>
              <span className="text-[10px] font-semibold tracking-[0.04em] text-[#2b211b]">
                {lastAction}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Order detail drawer */}
        {selectedOrder && (
          <OrderDrawer
            open={Boolean(selectedOrder)}
            onClose={() => setSelectedOrderId(null)}
            orderId={selectedOrder.id}
            table={selectedOrder.table}
            statusLabel={statusConfig[selectedOrder.status].label}
            statusTone={selectedOrder.status}
            elapsedLabel={formatElapsed(selectedOrder.createdAt, now)}
            priority={getPriority(selectedOrder.createdAt, now)}
            items={selectedOrder.items}
            note={selectedOrder.note}
            timeline={[
              { label: "Order received", timestamp: selectedOrder.createdAt },
              { label: "Accepted", timestamp: selectedOrder.acceptedAt ?? null },
              { label: "Preparing", timestamp: selectedOrder.preparingAt ?? null },
              { label: "Ready", timestamp: selectedOrder.readyAt ?? null },
              { label: "Handoff", timestamp: null },
            ]}
            primaryAction={{
              label:
                selectedOrder.status === "new"
                  ? "Start Preparing"
                  : selectedOrder.status === "preparing"
                    ? "Mark Ready"
                    : "Hand Off",
              icon: selectedOrder.status === "preparing" ? Check : ArrowRight,
              onClick: () => handlePrimaryAction(selectedOrder.id, selectedOrder.status),
            }}
          />
        )}
      </div>
    </KDSShell>
  );
}
