"use client";

import { useEffect, useMemo, useState } from "react";
import {
  useGetBranchOrdersQuery,
  useGetTablesQuery,
} from "../../../../store/apiSlice";
import { useRestaurantBranch } from "../../../../hooks/useRestaurantBranch";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Clock3, PhoneCall, Users, X } from "lucide-react";
import { RunnerHeader } from "../RunnerHeader";
import { RunnerBottomNav } from "../RunnerBottomNav";
import { cardBase } from "../design-system";

const initialNow = Date.now();

/* ------------------------------------------------------------------ */
/* Data — mirrors the same table/session concepts the Runner Board     */
/* already tracks (assigned order, guest request). Only real, already- */
/* supported states are used: Available, Occupied, Waiting, Serving,   */
/* Bill Requested.                                                     */
/* ------------------------------------------------------------------ */

type TableStatus = "available" | "occupied" | "reserved" | "out_of_service";

type ServiceTable = {
  id: string;
  seats: number;
  status: TableStatus;
  activeOrder?: string;
  guestRequest?: "Waiter" | "Bill";
};

const STATUS_META: Record<
  TableStatus,
  { label: string; dot: string; text: string; bg: string; border: string }
> = {
  available: { label: "Available", dot: "bg-emerald-600", text: "text-emerald-800", bg: "bg-emerald-50", border: "border-emerald-100" },
  occupied: { label: "Occupied", dot: "bg-rose-600", text: "text-rose-800", bg: "bg-rose-50", border: "border-rose-100" },
  reserved: { label: "Reserved", dot: "bg-amber-500", text: "text-amber-800", bg: "bg-amber-50", border: "border-amber-100" },
  out_of_service: { label: "Out of service", dot: "bg-stone-500", text: "text-stone-700", bg: "bg-stone-50", border: "border-stone-200" },
};

export default function TablesPage() {
  const { branchId } = useRestaurantBranch();
  const tablesQuery = useGetTablesQuery(branchId ?? "", {
    skip: !branchId,
    pollingInterval: 10000,
    refetchOnFocus: true,
  });
  const ordersQuery = useGetBranchOrdersQuery(
    { branchId: branchId ?? "", activeOnly: true },
    { skip: !branchId, pollingInterval: 5000, refetchOnFocus: true },
  );
  const sharedTables = tablesQuery.data?.tables ?? [];
  const sharedOrders = ordersQuery.data?.orders ?? [];
  const tables = useMemo<ServiceTable[]>(
    () =>
      sharedTables.map((table) => {
        const tableNumber = table.table_number;
        const activeOrder = sharedOrders.find(
          (order) => order.table_id === table.id,
        );
        return {
          id: `T-${tableNumber}`,
          seats: table.capacity,
          guestRequest: table.status === "BILL_REQUESTED" ? "Bill" : undefined,
          status: table.status === "AVAILABLE"
            ? "available"
            : table.status === "BILL_REQUESTED" || table.status === "SETTLING"
              ? "reserved"
              : table.status === "OUT_OF_SERVICE"
                ? "out_of_service"
                : "occupied",
          activeOrder: activeOrder ? activeOrder.order_number : undefined,
        };
      }),
    [sharedTables, sharedOrders],
  );
  const [now, setNow] = useState(initialNow);
  const [selected, setSelected] = useState<ServiceTable | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const counts = tables.reduce(
    (acc, t) => ({ ...acc, [t.status]: (acc[t.status] ?? 0) + 1 }),
    {} as Partial<Record<TableStatus, number>>,
  );

  const readyBadge = sharedOrders.filter((order) => order.status === "READY").length;

  return (
    <main className="min-h-screen bg-[#FCFBFA] pb-28 text-[#2B211B] sm:pb-32">
      <RunnerHeader now={now} online />

      <section className="mx-auto max-w-[1600px] px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
        <div className="mb-6">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-px w-8 bg-[#6B4A32]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#6B4A32]">
              Service Floor
            </span>
          </div>
          <h1 className="font-display text-[30px] font-semibold leading-[1.05] tracking-[-0.02em] text-[#2B211B] sm:text-[36px]">
            Tables
          </h1>
          <p className="mt-2 max-w-[440px] text-[12px] leading-[1.7] text-[#766B63]">
            A live view of every table on the floor and what each one needs
            right now.
          </p>
        </div>

        {/* Legend / counts */}
        <div className="mb-6 flex flex-wrap gap-2">
          {(Object.keys(STATUS_META) as TableStatus[]).map((status) => {
            const meta = STATUS_META[status];
            const count = counts[status] ?? 0;
            return (
              <span
                key={status}
                className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-[9px] font-bold uppercase tracking-[0.1em] ${meta.border} ${meta.bg} ${meta.text}`}
              >
                <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                {meta.label}
                <span className="font-mono text-[9px] opacity-70">{count}</span>
              </span>
            );
          })}
        </div>

        {/* Floor-plan inspired grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {tables.map((table) => {
            const meta = STATUS_META[table.status];
            return (
              <motion.button
                key={table.id}
                layout
                onClick={() => setSelected(table)}
                whileHover={{ y: -2 }}
                className={`relative flex flex-col items-start gap-3 rounded-[18px] border p-4 text-left transition-shadow ${cardBase} ${
                  table.status === "available" ? "" : meta.bg
                }`}
              >
                {table.guestRequest && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#6B4A32] text-white shadow-[0_4px_10px_rgba(74,50,34,0.3)]">
                    {table.guestRequest === "Bill" ? (
                      <PhoneCall size={11} strokeWidth={2} />
                    ) : (
                      <Bell size={11} strokeWidth={2} />
                    )}
                  </span>
                )}

                <div className="flex w-full items-center justify-between">
                  <p className="font-display text-[20px] font-semibold text-[#2B211B]">
                    {table.id}
                  </p>
                  <span className="flex items-center gap-1 text-[9px] font-semibold text-[#766B63]">
                    <Users size={11} strokeWidth={1.8} />
                    {table.seats}
                  </span>
                </div>

                <span className={`flex items-center gap-1.5 text-[8.5px] font-bold uppercase tracking-[0.1em] ${meta.text}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                  {meta.label}
                </span>

                {table.activeOrder && (
                  <span className="text-[9px] font-semibold text-[#6B4A32]">
                    Order {table.activeOrder}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
        {tablesQuery.isLoading && <p role="status" className="py-8 text-center text-[10px] text-[#766B63]">Loading tables…</p>}
        {tablesQuery.isError && <p role="alert" className="py-8 text-center text-[10px] text-red-700">Unable to load tables.</p>}
        {!tablesQuery.isLoading && !tablesQuery.isError && tables.length === 0 && <p className="py-8 text-center text-[10px] text-[#766B63]">No items found</p>}
      </section>

      {/* Table detail */}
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
              className="w-full max-w-[420px] rounded-[20px] border border-[#E8E1DB] bg-white p-6 shadow-[0_24px_70px_rgba(43,33,27,0.18)]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#A8896F]">
                    Table detail
                  </p>
                  <h3 className="mt-1 font-display text-[28px] font-semibold text-[#2B211B]">
                    {selected.id}
                  </h3>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E1DB] text-[#6B4A32]"
                  aria-label="Close"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="mt-5 space-y-3 border-t border-[#E8E1DB] pt-4 text-[12px] text-[#2B211B]">
                <div className="flex items-center justify-between">
                  <span className="text-[#766B63]">Seats</span>
                  <span className="font-semibold">{selected.seats}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#766B63]">Status</span>
                  <span className={`font-semibold ${STATUS_META[selected.status].text}`}>
                    {STATUS_META[selected.status].label}
                  </span>
                </div>
                {selected.activeOrder && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#766B63]">Active order</span>
                    <span className="font-semibold text-[#6B4A32]">{selected.activeOrder}</span>
                  </div>
                )}
                {selected.guestRequest && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#766B63]">Guest request</span>
                    <span className="font-semibold text-[#6B4A32]">{selected.guestRequest}</span>
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center gap-2 text-[10px] text-[#A8896F]">
                <Clock3 size={12} />
                Live floor status
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <RunnerBottomNav active="tables" ordersBadge={readyBadge} />
    </main>
  );
}
