"use client";

import { useAuthUser } from "@/components/auth/AuthUserProvider";
import type { AppRole } from "@/store/slices/authSlice";

const roles: { value: AppRole; label: string }[] = [
  { value: "OWNER", label: "Owner" },
  { value: "MANAGER", label: "Manager" },
  { value: "WAITER", label: "Waiter" },
  { value: "KITCHEN", label: "Kitchen" },
  { value: "CASHIER", label: "Cashier" },
];

export function RoleSwitcher({ compact = false }: { compact?: boolean }) {
  const { role, setRole } = useAuthUser();

  return (
    <label className="flex items-center gap-2">
      {!compact && <span className="text-[9px] font-semibold uppercase tracking-[0.12em]">Demo view</span>}
      <select
        aria-label="Switch demo role"
        value={role}
        onChange={(event) => setRole(event.target.value as AppRole)}
        className="max-w-[150px] rounded-lg border border-current/25 bg-transparent px-2 py-1.5 text-[11px] font-semibold outline-none"
      >
        {roles.map((item) => <option key={item.value} value={item.value} className="bg-white text-[#2b211b]">{item.label}</option>)}
      </select>
    </label>
  );
}
