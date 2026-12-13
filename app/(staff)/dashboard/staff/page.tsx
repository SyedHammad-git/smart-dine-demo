import DashboardRoute from "../DashboardRoute";

export default function StaffRoute() {
  return (
    <DashboardRoute
      initialSection="Staff"
      allowedRoles={["OWNER", "MANAGER"]}
    />
  );
}
