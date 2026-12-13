import RestaurantAccessGuard from "@/components/RestaurantAccessGuard";

export default function StaffLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <RestaurantAccessGuard>{children}</RestaurantAccessGuard>;
}