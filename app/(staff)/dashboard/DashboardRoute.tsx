"use client";

import RoleGuard from "@/components/auth/RoleGuard";
import type { AppRole } from "../../../store/slices/authSlice";
import DashboardPage from "./page";

export default function DashboardRoute({
  initialSection,
  allowedRoles,
}: {
  initialSection: string;
  allowedRoles: AppRole[];
}) {
  return (
    <RoleGuard allowedRoles={allowedRoles}>
      <DashboardPage initialSection={initialSection} />
    </RoleGuard>
  );
}
