"use client";

import { SectionTitle } from "../shared/ui";
import { RecentOrders, type RecentOrderRow } from "../shared/panels";

export function OrdersView({ orders, onSelect }: { orders: RecentOrderRow[]; onSelect: (section: string) => void }) {
	return (
		<>
			<SectionTitle eyebrow="Service · Live" title="Orders." description="Review incoming orders and their current operational status." />
			<RecentOrders orders={orders} onView={() => onSelect("Tables")} />
		</>
	);
}
