export type StaffRole = "MANAGER" | "WAITER" | "KITCHEN" | "CASHIER";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Invited";
  imageUrl?: string;
};

export type ActionResult<T = undefined> =
  | ({ success: true } & (T extends undefined ? object : { data: T }))
  | { success: false; error: string };

export async function inviteStaffAction(input: {
  email: string;
  role: StaffRole;
}): Promise<ActionResult<{ inviteUrl: string }>> {
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: "Enter a valid email address." };
  }
  return {
    success: true,
    data: { inviteUrl: `/sign-up?demo-invite=${encodeURIComponent(email)}&role=${input.role}` },
  };
}

export async function getTeamMembersAction(): Promise<ActionResult<TeamMember[]>> {
  return {
    success: true,
    data: [
      { id: "staff-1", name: "Ayesha Khan", email: "ayesha@example.com", role: "MANAGER", status: "Active" },
      { id: "staff-2", name: "Bilal Ahmed", email: "bilal@example.com", role: "WAITER", status: "Active" },
    ],
  };
}

export async function updateRestaurantProfileAction(input: {
  restaurantName: string;
}): Promise<ActionResult> {
  if (input.restaurantName.trim().length < 2) {
    return { success: false, error: "Restaurant name must be at least 2 characters." };
  }
  return { success: true };
}
