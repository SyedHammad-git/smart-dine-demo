"use client";

import { PanelHead, StatusBadge } from "./ui";

export type RecentOrderRow = { id: string; table: string; amount: number; status: string; time: string };

export function RecentOrders({ orders = [], onView }: { orders?: RecentOrderRow[]; onView: () => void }) {
	return (
		<section className="overflow-hidden rounded-[22px] border border-[#e8e1db]">
			<PanelHead title="Recent Orders" sub="Live service activity" action="View all" onClick={onView} />
			{orders.length === 0 ? (
				<p className="px-5 py-8 text-center text-[9px] text-[#a8896f]">No orders for this branch yet.</p>
			) : (
				<div className="overflow-x-auto">
					<table className="w-full min-w-[650px]"><tbody>
						{orders.map((order) => (
							<tr key={order.id} className="border-b border-[#e8e1db] last:border-0">
								<td className="px-5 py-4"><b className="text-[10px] text-[#6b4a32]">{order.id}</b><p className="text-[7px] text-[#a8896f]">Table Guest</p></td>
								<td className="px-3 text-[8px]">{order.table}</td>
								<td className="px-3 text-[9px] font-semibold">Rs. {order.amount.toLocaleString()}</td>
								<td className="px-3"><StatusBadge status={order.status} /></td>
								<td className="px-5 text-right text-[8px] text-[#a8896f]">{order.time}</td>
							</tr>
						))}
					</tbody></table>
				</div>
			)}
		</section>
	);
}

export function Activity() {
	return (
		<section className="rounded-[22px] border border-[#e8e1db]">
			<PanelHead title="Activity" sub="Latest events" />
			<p className="px-5 py-8 text-center text-[9px] text-[#a8896f]">Activity feed is not available from the current API.</p>
		</section>
	);
}
