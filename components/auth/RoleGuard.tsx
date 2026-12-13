import type { AppRole } from "@/store/slices/authSlice";

export default function RoleGuard({
  children,
}: {
  allowedRoles: AppRole[];
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
