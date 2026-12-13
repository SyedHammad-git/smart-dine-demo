import DashboardRoute from "../DashboardRoute";

export default function OrdersRoute() {
  return (
    <DashboardRoute
      initialSection="Orders"
      allowedRoles={["OWNER", "MANAGER", "WAITER", "KITCHEN", "CASHIER"]}
    />
  );
}
