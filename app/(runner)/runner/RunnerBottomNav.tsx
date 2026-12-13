"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ClipboardList,
  Home,
  Table2,
  UtensilsCrossed,
  User,
} from "lucide-react";

export type RunnerNavKey = "home" | "orders" | "tables" | "menu" | "profile";

const NAV_ITEMS: {
  key: RunnerNavKey;
  label: string;
  href: string;
  icon: typeof Home;
}[] = [
  { key: "home", label: "Home", href: "/runner", icon: Home },
  { key: "orders", label: "Orders", href: "/runner/orders", icon: ClipboardList },
  { key: "tables", label: "Tables", href: "/runner/tables", icon: Table2 },
  { key: "menu", label: "Menu", href: "/runner/menu", icon: UtensilsCrossed },
  { key: "profile", label: "Profile", href: "/runner/profile", icon: User },
];

/**
 * Shared premium bottom navigation, the Runner module's primary navigation
 * on every screen size (see design brief — the old sidebar is gone). Active
 * state and the Orders badge count are driven by the calling page's own
 * data; this component only renders them.
 */
export function RunnerBottomNav({
  active,
  ordersBadge = 0,
}: {
  active: RunnerNavKey;
  ordersBadge?: number;
}) {
  return (
    <nav
      aria-label="Runner navigation"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[calc(env(safe-area-inset-bottom,0px)+12px)] pt-2 sm:px-6"
    >
      <div className="flex w-full max-w-[560px] items-center justify-between gap-0.5 rounded-[22px] border border-[#E8E1DB] bg-white/95 px-1.5 py-1.5 shadow-[0_18px_48px_rgba(43,33,27,0.14)] backdrop-blur-sm sm:max-w-[640px] sm:gap-1 sm:px-2.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.key;
          const badge = item.key === "orders" && ordersBadge > 0 ? ordersBadge : null;

          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className="relative flex flex-1 justify-center"
            >
              <motion.span
                initial={false}
                animate={{
                  backgroundColor: isActive ? "#6B4A32" : "rgba(0,0,0,0)",
                }}
                transition={{ duration: 0.25 }}
                className="relative flex w-full flex-col items-center gap-1 rounded-[16px] px-2 py-2 sm:py-2.5"
              >
                <span className="relative">
                  <Icon
                    size={20}
                    strokeWidth={1.7}
                    className={isActive ? "text-white" : "text-[#2B211B]"}
                  />
                  {badge !== null && (
                    <span className="absolute -right-2 -top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#6B4A32] px-1 text-[8px] font-bold text-white ring-2 ring-white">
                      {badge}
                    </span>
                  )}
                </span>
                <span
                  className={`text-[10px] font-semibold ${
                    isActive ? "text-white" : "text-[#766B63]"
                  }`}
                >
                  {item.label}
                </span>
              </motion.span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
