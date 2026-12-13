"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  ChefHat,
  Clock3,
  History,
  LayoutGrid,
  PackageCheck,
  Settings2,
  UtensilsCrossed,
} from "lucide-react";
import { ConnectionBadge } from "./ConnectionBadge";
import { useConnectionState } from "../../hooks/useConnectionState";
import { formatClock } from "../../hooks/priority";
import { CompactDemoSwitcher } from "@/components/demo/CompactDemoSwitcher";

type View = "board" | "history" | "out-of-stock" | "settings";

const navItems: { view: View; label: string; href: string; icon: typeof LayoutGrid }[] = [
  { view: "board", label: "Board", href: "/kds", icon: LayoutGrid },
  { view: "history", label: "History", href: "/kds/history", icon: History },
  {
    view: "out-of-stock",
    label: "Out of Stock",
    href: "/kds/out-of-stock",
    icon: PackageCheck,
  },
  { view: "settings", label: "Settings", href: "/kds/settings", icon: Settings2 },
];

export function KDSShell({
  active,
  branch = "Main Branch",
  operational = true,
  children,
}: {
  active: View;
  branch?: string;
  operational?: boolean;
  children: ReactNode;
}) {
  const { state, lastUpdated } = useConnectionState();
  const [now, setNow] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#fcfbfa] text-[#2b211b]">
      {/* Top status bar */}
      <header className="sticky top-0 z-40 border-b border-[#e8e1db] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1920px] items-center justify-between gap-4 px-5 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#6b4a32] bg-[#6b4a32] text-white">
              <UtensilsCrossed size={16} strokeWidth={1.7} />
            </div>

            <div className="min-w-0">
              <p className="font-display truncate text-[16px] font-semibold leading-none tracking-[-0.01em] text-[#2b211b]">
                Smart Dine
              </p>
              <p className="mt-1 truncate text-[9px] font-semibold uppercase tracking-[0.18em] text-[#a8896f]">
                Kitchen Display
              </p>
            </div>

            <span className="ml-2 hidden items-center gap-2 rounded-full border border-[#e8e1db] bg-[#fcfbfa] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#766b63] sm:flex">
              {branch}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <ConnectionBadge state={state} />

            <div className="hidden h-6 w-px bg-[#e8e1db] sm:block" />

            <div className="hidden items-center gap-1.5 text-[#766b63] sm:flex">
              <Clock3 size={14} strokeWidth={1.7} />
              <span className="font-mono text-[12px] font-medium">
                {new Date(now).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>

            <div className="h-6 w-px bg-[#e8e1db]" />

            <CompactDemoSwitcher />
          </div>
        </div>

        {/* Primary navigation */}
        <div className="border-t border-[#e8e1db]">
          <nav
            className="mx-auto flex max-w-[1920px] items-center gap-1 overflow-x-auto px-5 py-2 lg:px-8"
            aria-label="Kitchen display sections"
          >
            {navItems.map(({ view, label, href, icon: Icon }) => {
              const isActive = view === active;
              return (
                <a
                  key={view}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] transition ${
                    isActive
                      ? "bg-[#6b4a32] text-white"
                      : "text-[#766b63] hover:bg-[#fcfbfa] hover:text-[#6b4a32]"
                  }`}
                >
                  <Icon size={14} strokeWidth={1.8} />
                  {label}
                </a>
              );
            })}
          </nav>
        </div>
      </header>

      <div className="flex-1">{children}</div>

      {/* Footer */}
      <footer className="border-t border-[#e8e1db] bg-white">
        <div className="mx-auto flex min-h-[46px] max-w-[1920px] items-center justify-between gap-4 px-5 py-2 lg:px-8">
          <div className="flex items-center gap-2">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                operational && state === "connected"
                  ? "bg-[#3f6b46]"
                  : "bg-[#a86a20]"
              }`}
            />
            <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#766b63]">
              {operational && state === "connected"
                ? "Kitchen system operational"
                : "Kitchen system degraded"}
            </span>
          </div>

          <div className="hidden items-center gap-4 sm:flex">
            <span className="text-[9px] uppercase tracking-[0.12em] text-[#a8896f]">
              Last updated {formatClock(lastUpdated)}
            </span>
            <span className="h-3 w-px bg-[#e8e1db]" />
            <span className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.12em] text-[#a8896f]">
              <ChefHat size={11} strokeWidth={1.8} />
              Smart Dine KDS
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
