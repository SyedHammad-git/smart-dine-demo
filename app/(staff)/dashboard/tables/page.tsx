import DashboardRoute from "../DashboardRoute";

export default function TablesRoute() {
  return (
    <DashboardRoute
      initialSection="Tables"
      allowedRoles={["OWNER", "MANAGER", "WAITER"]}
    />
  );
}
