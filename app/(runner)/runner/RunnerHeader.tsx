"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Clock3,
  UserRound,
  UtensilsCrossed,
} from "lucide-react";
import { useAuthUser } from "@/components/auth/AuthUserProvider";
import { CompactDemoSwitcher } from "@/components/demo/CompactDemoSwitcher";

/**
 * Shared premium header for every Runner page (Home, Orders, Tables, Menu,
 * Profile). `now` and `online` are passed in from the page's own state so
 * the clock keeps ticking against the real clock the page already
 * maintains — everything else (account dropdown, sign-out) is self
 * contained and reads the real signed-in user from Clerk.
 *
 * Visual: a dark, warm restaurant-photo header (matches the reference) —
 * every other page in the Runner module reuses this exact header.
 */
export function RunnerHeader({
  now,
  online = true,
  panelLabel = "Runner Panel",
}: {
  now: number;
  online?: boolean;
  panelLabel?: string;
}) {
  const { role } = useAuthUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click and on Escape.
  useEffect(() => {
    if (!menuOpen) return;

    function handlePointer(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-[#2B211B]">
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover opacity-55"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1800&q=85')",
            backgroundPosition: "center 35%",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#2B211B] via-[#2B211B]/80 to-[#2B211B]/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#2B211B]/20 via-transparent to-[#2B211B]/50"
        />
      </div>

      <div className="relative z-10 mx-auto flex h-[86px] max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-8 lg:px-10">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border-2 border-[#C98A4B] bg-[#2B211B]/40 text-white shadow-[0_2px_10px_rgba(0,0,0,0.25)] sm:h-12 sm:w-12">
            <UtensilsCrossed size={19} strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-[17px] font-semibold tracking-[0.12em] text-white drop-shadow-sm sm:text-[20px]">
              SMART DINE
            </p>
            <p className="mt-1 truncate text-[7.5px] font-bold uppercase tracking-[0.28em] text-white/70 sm:text-[8.5px]">
              Hospitality Technology
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-5">
          <div className="hidden items-center gap-2 sm:flex">
            <span
              className={`h-2 w-2 rounded-full ${online ? "bg-emerald-400" : "bg-white/40"}`}
              aria-hidden="true"
            />
            <div className="leading-none">
              <p className="text-[11px] font-semibold text-white">
                {online ? "Online" : "Offline"}
              </p>
              <p className="mt-0.5 text-[9px] text-white/70">{panelLabel}</p>
            </div>
          </div>

          <div className="hidden h-7 w-px bg-white/25 sm:block" />

          <div className="hidden items-center gap-1.5 text-white/90 sm:flex">
            <Clock3 size={14} strokeWidth={1.7} />
            <span className="font-mono text-[12px]">
              {new Date(now).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>

          <div className="hidden h-7 w-px bg-white/25 sm:block" />

          <CompactDemoSwitcher variant="dark" />

          {/* Account menu */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="flex items-center gap-1 rounded-full py-1 pl-0.5 pr-1 text-white transition hover:opacity-80"
              aria-label="Account menu"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white text-white sm:h-10 sm:w-10">
                <UserRound size={17} strokeWidth={1.7} />
              </span>
              <ChevronDown
                size={14}
                strokeWidth={2}
                className={`hidden text-white transition-transform sm:block ${menuOpen ? "rotate-180" : ""}`}
              />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 top-[calc(100%+10px)] w-[240px] overflow-hidden rounded-[16px] border border-[#E8E1DB] bg-white text-left shadow-[0_20px_50px_rgba(43,33,27,0.22)]"
                >
                  <div className="flex items-center gap-3 border-b border-[#E8E1DB] bg-[#FBF7F3] px-4 py-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E8E1DB] bg-white text-[#6B4A32]">
                      <UserRound size={17} strokeWidth={1.7} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold text-[#2B211B]">
                        Syed Hammad
                      </p>
                      <p className="truncate text-[10px] text-[#766B63]">
                        {role}
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/runner/profile"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-[12px] font-medium text-[#2B211B] transition hover:bg-[#FBF7F3]"
                  >
                    <UserRound size={15} strokeWidth={1.7} className="text-[#6B4A32]" />
                    View Profile
                  </Link>

                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
