"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Compass } from "lucide-react";
import { useAuthUser } from "@/components/auth/AuthUserProvider";
import type { AppRole } from "@/store/slices/authSlice";

const demoLinks = [
  ["Owner Dashboard", "/dashboard"],
  ["Tables", "/dashboard/tables"],
  ["Orders", "/dashboard/orders"],
  ["Kitchen (KDS)", "/kds"],
  ["POS / Billing", "/dashboard/pos"],
  ["Runner", "/runner"],
  ["Manager", "/manager"],
  ["Super Admin", "/super-admin"],
  ["Customer QR Menu", "/t/table-1"],
];

const roles: { value: AppRole; label: string }[] = [
  { value: "OWNER", label: "Owner" },
  { value: "MANAGER", label: "Manager" },
  { value: "WAITER", label: "Waiter" },
  { value: "KITCHEN", label: "Kitchen" },
  { value: "CASHIER", label: "Cashier" },
];

export function CompactDemoSwitcher({ variant = "light" }: { variant?: "light" | "dark" }) {
  const { role, setRole } = useAuthUser();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeRole = roles.find((item) => item.value === role)?.label ?? "Owner";

  useEffect(() => {
    if (!open) return;

    function handlePointer(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls="compact-demo-menu"
        onClick={() => setOpen((value) => !value)}
        className={`flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${
          variant === "dark"
            ? "border border-white/25 bg-white/10 text-white hover:bg-white/20"
            : "border border-[#e8e1db] bg-[#f8f4f0] text-[#6b4a32] hover:bg-[#f1e9e1]"
        }`}
      >
        <Compass size={13} />
        <span className="hidden sm:inline">Demo</span>
        <span className="max-w-[52px] truncate text-[10px] opacity-80">{activeRole}</span>
        <ChevronDown size={12} className={open ? "rotate-180 transition-transform" : "transition-transform"} />
      </button>

      {open && (
        <div
          id="compact-demo-menu"
          className="absolute right-0 top-[calc(100%+8px)] z-[120] w-56 overflow-hidden rounded-xl border border-[#e8e1db] bg-white text-[#2b211b] shadow-[0_16px_40px_rgba(43,33,27,0.2)]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#e8e1db] bg-[#fbf7f3] px-3 py-2">
            <span className="text-[10px] font-semibold text-[#766b63]">Active demo role</span>
            <span className="rounded-full bg-[#6b4a32]/10 px-2 py-1 text-[9px] font-bold text-[#6b4a32]">{activeRole}</span>
          </div>
          <label className="flex items-center justify-between gap-2 border-b border-[#e8e1db] px-3 py-2">
            <span className="text-[10px] font-medium text-[#766b63]">Switch role</span>
            <select
              aria-label="Switch demo role"
              value={role}
              onChange={(event) => setRole(event.target.value as AppRole)}
              className="max-w-[112px] rounded-md border border-[#e8e1db] bg-white px-2 py-1 text-[10px] font-semibold text-[#6b4a32] outline-none focus:border-[#6b4a32]"
            >
              {roles.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
          <nav aria-label="Demo pages" className="max-h-[min(60vh,360px)] overflow-y-auto p-1.5">
            {demoLinks.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-md px-2.5 py-2 text-[11px] font-medium text-[#51463e] transition hover:bg-[#f8f4f0] hover:text-[#6b4a32]"
              >
                {label}
                <ArrowUpRight size={12} />
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
