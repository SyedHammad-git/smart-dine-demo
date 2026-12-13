"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import type { AppRole } from "@/store/slices/authSlice";
import { demoRestaurant, type RestaurantStatus } from "@/store/mockData";

type AuthUserState = {
  role: AppRole;
  setRole: (role: AppRole) => void;
  restaurantId: string;
  branchId: string;
  restaurant: RestaurantStatus;
  isLoading: false;
  error: undefined;
  requiresSetup: false;
};

const AuthUserContext = createContext<AuthUserState | null>(null);
const roleEvent = "smart-dine-demo-role-change";

function readRole(): AppRole {
  const savedRole = window.localStorage.getItem("smart-dine-demo-role");
  return savedRole && ["OWNER", "MANAGER", "WAITER", "KITCHEN", "CASHIER"].includes(savedRole)
    ? savedRole as AppRole
    : "OWNER";
}

function subscribeToRole(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(roleEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(roleEvent, onChange);
  };
}

export function defaultLandingPath(role?: AppRole) {
  if (role === "WAITER") return "/dashboard/tables";
  if (role === "KITCHEN") return "/dashboard/kitchen";
  if (role === "CASHIER") return "/dashboard/pos";
  return "/dashboard";
}

export function AuthUserProvider({ children }: { children: ReactNode }) {
  const role = useSyncExternalStore<AppRole>(subscribeToRole, readRole, () => "OWNER");

  function changeRole(nextRole: AppRole) {
    window.localStorage.setItem("smart-dine-demo-role", nextRole);
    window.dispatchEvent(new Event(roleEvent));
  }

  const value: AuthUserState = {
    role,
    setRole: changeRole,
    restaurantId: demoRestaurant.restaurant_id,
    branchId: demoRestaurant.branch_id,
    restaurant: { ...demoRestaurant, role },
    isLoading: false,
    error: undefined,
    requiresSetup: false,
  };

  return <AuthUserContext.Provider value={value}>{children}</AuthUserContext.Provider>;
}

export function useAuthUser() {
  const context = useContext(AuthUserContext);
  if (!context) throw new Error("useAuthUser must be used within AuthUserProvider");
  return context;
}
