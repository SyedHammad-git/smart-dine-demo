import DashboardRoute from "../DashboardRoute";

export default function SettingsRoute() {
  return (
    <DashboardRoute initialSection="Settings" allowedRoles={["OWNER"]} />
  );
}
