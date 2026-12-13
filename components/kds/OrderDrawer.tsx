"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChefHat, Check, Clock3, X, type LucideIcon } from "lucide-react";
import type { OrderItem, Priority, TimelineEvent } from "../../hooks/types";
import { formatClock } from "../../hooks/priority";

type StatusTone = "new" | "preparing" | "ready" | "done" | "cancelled";

const toneStyles: Record<StatusTone, string> = {
  new: "border-[#e8e1db] bg-[#fcfbfa] text-[#6b4a32]",
  preparing: "border-[#e7cfa8] bg-[#fbf1de] text-[#8a5a20]",
  ready: "border-[#cfe0cf] bg-[#eef4ee] text-[#3f6b46]",
  done: "border-[#cfe0cf] bg-[#eef4ee] text-[#3f6b46]",
  cancelled: "border-[#e3b5a4] bg-[#fbeee9] text-[#a4472c]",
};

export function OrderDrawer({
  open,
  onClose,
  orderId,
  table,
  statusLabel,
  statusTone,
  elapsedLabel,
  priority = "normal",
  items,
  note,
  timeline,
  primaryAction,
}: {
  open: boolean;
  onClose: () => void;
  orderId: string;
  table: string;
  statusLabel: string;
  statusTone: StatusTone;
  elapsedLabel?: string;
  priority?: Priority;
  items: OrderItem[];
  note?: string;
  timeline: TimelineEvent[];
  primaryAction?: { label: string; icon: LucideIcon; onClick: () => void };
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#2b211b]/35 backdrop-blur-[1px]"
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.25 }}
            role="dialog"
            aria-label={`Order ${orderId} details`}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col border-l border-[#e8e1db] bg-white shadow-[0_20px_60px_rgba(43,33,27,0.18)] sm:inset-y-4 sm:right-4 sm:max-h-[calc(100vh-2rem)] sm:rounded-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#e8e1db] px-5 py-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6b4a32] text-white">
                  <ChefHat size={17} strokeWidth={1.7} />
                </span>
                <div>
                  <p className="font-display text-[22px] font-semibold leading-none text-[#2b211b]">
                    #{orderId}
                  </p>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#a8896f]">
                    Table {table}
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                aria-label="Close order details"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e8e1db] text-[#766b63] transition hover:border-[#6b4a32] hover:text-[#6b4a32]"
              >
                <X size={16} strokeWidth={1.8} />
              </button>
            </div>

            <div className="flex items-center gap-2 border-b border-[#e8e1db] px-5 py-3">
              {priority === "urgent" && (
                <span className="rounded-full border border-[#e3b5a4] bg-[#fbeee9] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#a4472c]">
                  Urgent
                </span>
              )}
              <span
                className={`rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] ${toneStyles[statusTone]}`}
              >
                {statusLabel}
              </span>
              {elapsedLabel && (
                <span className="ml-auto flex items-center gap-1.5 text-[11px] font-semibold text-[#766b63]">
                  <Clock3 size={13} strokeWidth={1.8} />
                  <span className="font-mono">{elapsedLabel}</span>
                </span>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a8896f]">
                Items
              </p>
              <div className="mt-3 space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#e8e1db] bg-[#fcfbfa] px-3.5 py-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[13px] font-semibold text-[#2b211b]">
                        {item.name}
                      </p>
                      <span className="font-mono text-[12px] font-semibold text-[#766b63]">
                        ×{item.quantity}
                      </span>
                    </div>
                    {item.modifiers && item.modifiers.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                        {item.modifiers.map((modifier) => (
                          <span key={modifier} className="text-[10px] text-[#a8896f]">
                            • {modifier}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {note && (
                <div className="mt-4 rounded-r-xl border-l-2 border-[#6b4a32] bg-[#fcfbfa] px-3.5 py-2.5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#6b4a32]">
                    Kitchen note
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-[#766b63]">{note}</p>
                </div>
              )}

              <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.16em] text-[#a8896f]">
                Timeline
              </p>
              <div className="mt-3 space-y-0">
                {timeline.map((event, index) => {
                  const reached = event.timestamp !== null;
                  const isLast = index === timeline.length - 1;

                  return (
                    <div key={event.label} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                            reached
                              ? "border-[#6b4a32] bg-[#6b4a32] text-white"
                              : "border-[#e8e1db] bg-white text-[#c9beb5]"
                          }`}
                        >
                          {reached ? (
                            <Check size={11} strokeWidth={2} />
                          ) : (
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          )}
                        </span>
                        {!isLast && (
                          <span
                            className={`w-px flex-1 ${
                              reached ? "bg-[#6b4a32]/40" : "bg-[#e8e1db]"
                            }`}
                            style={{ minHeight: "18px" }}
                          />
                        )}
                      </div>

                      <div className="pb-4">
                        <p
                          className={`text-[11px] font-semibold uppercase tracking-[0.08em] ${
                            reached ? "text-[#2b211b]" : "text-[#a8896f]"
                          }`}
                        >
                          {event.label}
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#a8896f]">
                          {event.timestamp ? formatClock(event.timestamp) : "Pending"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action */}
            {primaryAction && (
              <div className="border-t border-[#e8e1db] p-4">
                <button
                  onClick={primaryAction.onClick}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#6b4a32] text-[10px] font-bold uppercase tracking-[0.15em] text-white transition hover:bg-[#4a3222]"
                >
                  {primaryAction.label}
                  <primaryAction.icon size={15} strokeWidth={1.8} />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
