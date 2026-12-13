"use client";

import { motion } from "framer-motion";
import { ArrowRight, ChefHat, Check, Clock3, Ellipsis } from "lucide-react";
import type { Order, OrderStatus } from "../../hooks/types";
import { statusConfig } from "../../hooks/useKitchenOrders";
import { formatElapsed, getPriority, statusBadgeStyles } from "../../hooks/priority";

const actionCopy: Record<OrderStatus, { label: string; icon: typeof ArrowRight }> = {
  new: { label: "Start Preparing", icon: ArrowRight },
  preparing: { label: "Mark Ready", icon: Check },
  ready: { label: "Hand Off", icon: ArrowRight },
};

export function KDSTicket({
  order,
  priorityThresholdMinutes = 15,
  now,
  onPrimaryAction,
  onOpenDetail,
  onMore,
}: {
  order: Order;
  priorityThresholdMinutes?: number;
  now: number;
  onPrimaryAction: (orderId: string, status: OrderStatus) => void;
  onOpenDetail: (orderId: string) => void;
  onMore?: (orderId: string) => void;
}) {
  const priority = getPriority(order.createdAt, now, priorityThresholdMinutes);
  const Action = actionCopy[order.status];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className="overflow-hidden rounded-2xl border border-[#e8e1db] bg-white shadow-[0_7px_24px_rgba(74,50,34,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#6b4a32]/30 hover:shadow-[0_14px_34px_rgba(74,50,34,0.08)]"
    >
      <button
        onClick={() => onOpenDetail(order.id)}
        className="flex w-full items-start justify-between gap-3 border-b border-[#e8e1db] px-4 py-3.5 text-left"
        aria-label={`Open details for order ${order.id}`}
      >
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#6b4a32] text-white shadow-sm">
            <ChefHat size={15} strokeWidth={1.7} />
          </span>

          <div>
            <span className="font-display text-[20px] font-semibold leading-none text-[#2b211b]">
              #{order.id}
            </span>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#a8896f]">
              Table {order.table}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <div className="flex items-center gap-1.5">
            {priority === "urgent" && (
              <span className="rounded-full border border-[#e3b5a4] bg-[#fbeee9] px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-[#a4472c]">
                Urgent
              </span>
            )}
            <span
              className={`rounded-full border px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] ${statusBadgeStyles[order.status]}`}
            >
              {statusConfig[order.status].shortLabel}
            </span>
          </div>

          <div
            className={`flex items-center gap-1.5 text-[10px] font-semibold ${
              priority === "urgent"
                ? "text-[#a4472c]"
                : priority === "attention"
                  ? "text-[#766b63]"
                  : "text-[#a8896f]"
            }`}
          >
            <Clock3 size={12} strokeWidth={1.8} />
            <span className="font-mono">{formatElapsed(order.createdAt, now)}</span>
          </div>
        </div>
      </button>

      <div className="px-4 py-3">
        <div className="space-y-2">
          {order.items.map((item) => (
            <div key={item.id}>
              <div className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#a8896f]" />
                <p className="min-w-0 flex-1 truncate text-[12px] font-medium text-[#2b211b]">
                  {item.name}
                </p>
                <span className="shrink-0 font-mono text-[11px] font-semibold text-[#766b63]">
                  ×{item.quantity}
                </span>
              </div>

              {item.modifiers && item.modifiers.length > 0 && (
                <div className="ml-4 mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
                  {item.modifiers.map((modifier) => (
                    <span key={modifier} className="text-[9px] text-[#a8896f]">
                      • {modifier}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {order.note && (
          <div className="mt-4 rounded-r-xl border-l-2 border-[#6b4a32] bg-[#fcfbfa] py-1.5 pl-3.5">
            <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#6b4a32]">
              Kitchen note
            </p>
            <p className="mt-1 text-[10px] leading-5 text-[#766b63]">{order.note}</p>
          </div>
        )}
      </div>

      <div className="flex border-t border-[#e8e1db]">
        <button
          onClick={() => onPrimaryAction(order.id, order.status)}
          className="flex h-12 flex-1 items-center justify-center gap-2 bg-[#6b4a32] text-[9px] font-bold uppercase tracking-[0.15em] text-white transition hover:bg-[#4a3222]"
        >
          {Action.label}
          <Action.icon size={14} strokeWidth={1.8} />
        </button>

        {onMore && (
          <button
            onClick={() => onMore(order.id)}
            className="flex h-12 w-12 items-center justify-center border-l border-[#e8e1db] text-[#a8896f] transition hover:bg-[#fafafa] hover:text-[#6b4a32]"
            aria-label={`More options for order ${order.id}`}
          >
            <Ellipsis size={16} strokeWidth={1.8} />
          </button>
        )}
      </div>
    </motion.article>
  );
}
