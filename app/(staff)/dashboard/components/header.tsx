"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bell, Menu, Store } from "lucide-react";
import type { ApprovalOrder } from "../types";
import { CompactDemoSwitcher } from "@/components/demo/CompactDemoSwitcher";

export function Header({
  activeSection,
  onOpenMobileMenu,
  showNotifications,
  onToggleNotifications,
  approvalOrders,
  onApprove,
  onReject,
}: {
  activeSection: string;
  onOpenMobileMenu: () => void;
  showNotifications: boolean;
  onToggleNotifications: () => void;
  approvalOrders: ApprovalOrder[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  return (
        <header className="sticky top-0 z-50 w-full border-b border-[#4A3222] bg-[#6B4A32] text-white shadow-[0_8px_30px_rgba(107,74,50,0.18)]">
          <div className="flex min-h-[62px] w-full items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
            <div className="flex min-w-0 items-center gap-3">
              {/* Mobile Menu Button - Hidden on Desktop */}
              <button
                onClick={onOpenMobileMenu}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-white/30 bg-white/10 text-white transition hover:bg-white/20 hover:border-white/60 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu size={17} strokeWidth={1.7} />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="hidden h-px w-5 bg-[#6b4a32] sm:block" />
                  <p className="truncate text-[8px] font-bold uppercase tracking-[0.22em] text-[#a8896f]">
                    Restaurant Console
                  </p>
                </div>
                <h1 className="mt-1 truncate font-display text-[23px] font-semibold tracking-[-0.02em] text-white sm:text-[25px]">
                  {activeSection}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-4">
              <div className="hidden items-center gap-2 md:flex">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/25" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                </span>
                <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/80">
                  Open
                </span>
              </div>

              <button
                onClick={onToggleNotifications}
                className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition hover:border-white hover:bg-white/15"
                aria-label="Notifications"
              >
                <Bell size={18} strokeWidth={1.7} />
                <span
                  aria-hidden="true"
                  className="absolute right-[6px] top-[6px] h-2 w-2 rounded-full border-2 border-[#6B4A32] bg-white"
                />
              </button>

              <div className="hidden h-7 w-px bg-white/25 sm:block" />

              <div className="hidden items-center gap-2 sm:flex">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 bg-white/10 text-white">
                  <Store size={14} strokeWidth={1.7} />
                </div>
                <div>
                  <p className="text-[9px] font-bold text-white">Main Branch</p>
                  <p className="mt-0.5 text-[8px] text-white/70">Faisalabad</p>
                </div>
              </div>

              <div className="h-7 w-px bg-white/25" />

              <span className="hidden text-[10px] font-semibold sm:block">Demo Owner</span>
              <CompactDemoSwitcher variant="dark" />
            </div>
          </div>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                className="absolute right-4 top-[64px] w-[300px] rounded-[18px] border border-[#e8e1db] bg-white p-4 shadow-[0_18px_50px_rgba(43,33,27,0.10)] sm:right-8 lg:right-10"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="font-display text-[17px] font-semibold text-[#6b4a32]">
                      Notifications
                    </p>
                    <p className="mt-0.5 text-[8px] uppercase tracking-[0.13em] text-[#a8896f]">
                      Live operational alerts
                    </p>
                  </div>
                  <span className="rounded-full border border-[#6b4a32]/20 px-2 py-1 text-[7px] font-bold uppercase tracking-[0.12em] text-[#6b4a32]">
                    3 new
                  </span>
                </div>

                <div className="space-y-2.5">
                  {approvalOrders.filter((order) => order.status === "pending").map((order) => (
                    <div key={order.id} className="rounded-[14px] border border-[#6B4A32]/50 p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[9px] font-semibold">New order · {order.id}</p>
                          <p className="mt-1 text-[8px] text-[#a8896f]">Table {order.table.replace("T-", "")} · Rs. {order.amount.toLocaleString()}</p>
                        </div>
                        <span className="rounded-full bg-[#6B4A32]/10 px-2 py-1 text-[6px] font-bold uppercase tracking-[.1em] text-[#6B4A32]">Pending</span>
                      </div>
                      <p className="mt-2 text-[7px] leading-4 text-[#766b63]">{order.items.join(" · ")}</p>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onApprove(order.id)}
                          className="flex h-10 min-w-0 items-center justify-center overflow-hidden rounded-full bg-[#6B4A32] px-2 text-[6px] font-bold uppercase leading-none tracking-[0.08em] text-white whitespace-nowrap"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => onReject(order.id)}
                          className="flex h-10 min-w-0 items-center justify-center overflow-hidden rounded-full border border-[#6B4A32] px-2 text-[6px] font-bold uppercase leading-none tracking-[0.06em] text-[#6B4A32] whitespace-nowrap"
                        >
                          Not Approve
                        </button>
                      </div>
                    </div>
                  ))}
                  <div className="rounded-[12px] border border-[#e8e1db] p-3">
                    <p className="text-[9px] font-semibold">Guest requested bill</p>
                    <p className="mt-1 text-[8px] text-[#a8896f]">Table T-18</p>
                  </div>
                  <div className="rounded-[12px] border border-[#e8e1db] p-3">
                    <p className="text-[9px] font-semibold">Kitchen order ready</p>
                    <p className="mt-1 text-[8px] text-[#a8896f]">Order #1840</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>
  );
}
