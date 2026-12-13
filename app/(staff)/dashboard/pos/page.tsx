import DashboardRoute from "../DashboardRoute";

export default function PointOfSaleRoute() {
  return (
    <DashboardRoute
      initialSection="Orders"
      allowedRoles={["OWNER", "MANAGER", "CASHIER"]}
    />
  );
}
