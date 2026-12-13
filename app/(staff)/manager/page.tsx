import ManagerDashboard from "./ManagerDashboard";
import RoleGuard from "@/components/auth/RoleGuard";

export default function ManagerPage() {
  return (
    <RoleGuard allowedRoles={["OWNER", "MANAGER"]}>
      <ManagerDashboard />
    </RoleGuard>
  );
}