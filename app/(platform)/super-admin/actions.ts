export type PendingRequest = {
  userId: string;
  restaurantName: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  cuisineType: string;
  submittedAt: string;
};

export async function getPendingRequestsAction(): Promise<
  { success: true; data: PendingRequest[] } | { success: false; error: string }
> {
  return {
    success: true,
    data: [{
      userId: "owner-demo",
      restaurantName: "Saffron House",
      ownerName: "Mariam Iqbal",
      email: "mariam@example.com",
      phone: "+92 300 5550101",
      address: "Blue Area, Islamabad",
      cuisineType: "Pakistani",
      submittedAt: new Date().toISOString(),
    }],
  };
}

export async function approveRestaurantAction(targetUserId: string): Promise<
  { success: true } | { success: false; error: string }
> {
  if (!targetUserId) return { success: false, error: "Missing demo restaurant owner id." };
  return { success: true };
}
