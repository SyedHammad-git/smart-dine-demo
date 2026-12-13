"use client";

import { SectionTitle } from "../shared/ui";
import { RecentOrders } from "../shared/panels";

export function OrdersView({onSelect}:{onSelect:(s:string)=>void}){return <><SectionTitle eyebrow="Service · Live" title="Orders." description="Review incoming orders and their current operational status."/><RecentOrders onView={()=>onSelect("Tables")}/></>}
