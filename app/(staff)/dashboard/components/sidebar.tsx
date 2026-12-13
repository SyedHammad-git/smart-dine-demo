"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ChevronRight,
  Settings,
  Store,
  UserRound,
  Utensils,
  WalletCards,
} from "lucide-react";
import { navigation } from "../data";
import type { AppRole } from "@/store/slices/authSlice";
import { RoleSwitcher } from "@/components/demo/RoleSwitcher";

const roleLabels: Record<AppRole, string> = {
  OWNER: "Restaurant Owner",
  MANAGER: "Manager",
  WAITER: "Waiter",
  KITCHEN: "Kitchen",
  CASHIER: "Cashier",
};

export function SidebarContent({
  activeSection,
  onSelect,
  role = "OWNER",
}: {
  activeSection: string;
  onSelect: (section: string) => void;
  role?: AppRole;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[88px] items-center border-b border-[#e8e1db] px-6">
        <Brand />
      </div>

      <div className="flex-1">
        <SidebarNavigation activeSection={activeSection} onSelect={onSelect} />
      </div>

      <div className="border-t border-[#e8e1db] p-4">
        <div className="flex items-center gap-3 rounded-[16px] border border-[#e8e1db] p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6b4a32] text-white">
            <UserRound size={14} strokeWidth={1.7} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[9px] font-bold text-[#2b211b]">{roleLabels[role]}</p>
            <p className="mt-0.5 text-[7px] uppercase tracking-[0.1em] text-[#a8896f]">
              {role}
            </p>
          </div>
        </div>
        <div className="mt-3 px-1 text-[#6b4a32]">
          <RoleSwitcher />
        </div>
      </div>
    </div>
  );
}

export function Brand() {
  return (
    <div className="flex items-center gap-3">
      <motion.div
        whileHover={{ rotate: -5 }}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#6B4A32] bg-[#F4EEE9] text-[#6b4a32]"
      >
        <Utensils size={16} strokeWidth={1.7} />
      </motion.div>
      <div>
        <p className="font-display text-[21px] font-semibold leading-none text-[#6b4a32]">
          Smart Dine
        </p>
        <p className="mt-1 text-[7px] font-bold uppercase tracking-[0.2em] text-[#a8896f]">
          Restaurant Console
        </p>
      </div>
    </div>
  );
}

export function SidebarNavigation({
  activeSection,
  onSelect,
}: {
  activeSection: string;
  onSelect: (section: string) => void;
}) {
  const visibleNavigation = navigation;

  return (
    <div className="px-3 py-6">
      <p className="mb-3 px-3 text-[7px] font-bold uppercase tracking-[0.22em] text-[#a8896f]">
        Workspace
      </p>

      <nav className="space-y-1">
        {visibleNavigation.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.label;

          return (
            <button
              key={item.label}
              onClick={() => onSelect(item.label)}
              className={`group relative flex h-11 w-full items-center gap-3 rounded-[12px] px-3 text-left transition ${
                active
                  ? "bg-[#6b4a32] text-white shadow-[0_7px_18px_rgba(107,74,50,0.12)] ring-1 ring-inset ring-[#6B4A32]/35"
                  : "text-[#766b63] hover:bg-[#faf9f8] hover:text-[#6b4a32]"
              }`}
            >
              <Icon size={15} strokeWidth={1.7} />
              <span className="text-[9px] font-semibold tracking-[0.03em]">{item.label}</span>
              {active && (
                <>
                  <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#6B4A32]" />
                  <ChevronRight size={12} className="ml-auto" strokeWidth={1.8} />
                </>
              )}
            </button>
          );
        })}
      </nav>

      <>
      <div className="my-7 h-px bg-[#e8e1db]" />

      <p className="mb-3 px-3 text-[7px] font-bold uppercase tracking-[0.22em] text-[#a8896f]">
        Management
      </p>

      <nav className="space-y-1">
        <Link
          href="/dashboard/branches"
          className="flex h-11 w-full items-center gap-3 rounded-[12px] px-3 text-left text-[#766b63] transition hover:bg-[#faf9f8] hover:text-[#6b4a32]"
        >
          <Store size={15} strokeWidth={1.7} />
          <span className="text-[9px] font-semibold">Branches</span>
        </Link>

        <button
          onClick={() => onSelect("Billing")}
          className={`flex h-11 w-full items-center gap-3 rounded-[12px] px-3 text-left text-[#766b63] transition hover:bg-[#faf9f8] hover:text-[#6b4a32] ${
            activeSection === "Billing" ? "bg-[#faf9f8] text-[#6b4a32]" : ""
          }`}
        >
          <WalletCards size={15} strokeWidth={1.7} />
          <span className="text-[9px] font-semibold">Billing & Plans</span>
        </button>

        <button
          onClick={() => onSelect("Settings")}
          className={`flex h-11 w-full items-center gap-3 rounded-[12px] px-3 text-left text-[#766b63] transition hover:bg-[#faf9f8] hover:text-[#6b4a32] ${
            activeSection === "Settings" ? "bg-[#faf9f8] text-[#6b4a32]" : ""
          }`}
        >
          <Settings size={15} strokeWidth={1.7} />
          <span className="text-[9px] font-semibold">Settings</span>
        </button>
      </nav>
      </>
      <div className="mt-6 border-t border-[#e8e1db] pt-4">
        <p className="mb-2 px-3 text-[7px] font-bold uppercase tracking-[0.22em] text-[#a8896f]">Explore all views</p>
        <nav className="space-y-1">
          {[
            ["Kitchen Display", "/kds"],
            ["Runner View", "/runner"],
            ["Manager View", "/manager"],
            ["Customer QR Menu", "/t/table-1"],
            ["Platform Demo", "/super-admin"],
          ].map(([label, href]) => (
            <Link key={href} href={href} className="block rounded-lg px-3 py-2 text-[9px] font-semibold text-[#766b63] hover:bg-[#faf9f8] hover:text-[#6b4a32]">{label}</Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
