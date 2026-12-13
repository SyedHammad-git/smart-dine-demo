import DashboardRoute from "../DashboardRoute";

export default function KitchenRoute() {
  return (
    <DashboardRoute
      initialSection="Orders"
      allowedRoles={["OWNER", "MANAGER", "KITCHEN"]}
    />
  );
}
