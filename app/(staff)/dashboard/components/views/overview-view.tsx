"use client";

import {
  BarChart3,
  ChevronRight,
  ClipboardList,
  Clock3,
  Plus,
  ShoppingBag,
  TrendingUp,
  Users,
  Utensils,
} from "lucide-react";
import { Dining } from "../dining/dining-floor";
import { InfoCard, MetricCard, QuickAction } from "../shared/ui";
import { Activity, RecentOrders, type RecentOrderRow } from "../shared/panels";
import type { Table } from "../../types";

type OverviewProps = {
  occupancy: number;
  tableCounts: { occupied: number; available: number; reserved: number };
  tables: Table[];
  orders: RecentOrderRow[];
  stats: { todayRevenue: number; todayOrders: number; preparingOrders: number };
  cycleTable: (id: string) => void;
  onAdd: () => void;
  onSelect: (section: string) => void;
  onQr: (id: string) => void;
  onAddTable: () => void;
  blockedTables: string[];
  toggleBlock: (id: string) => void;
};

export function OverviewView({ occupancy, tableCounts, tables, orders, stats, cycleTable, onAdd, onSelect, onQr, onAddTable, blockedTables, toggleBlock }: OverviewProps) {
  return <>
    <div className="mb-7 flex flex-col justify-between gap-5 xl:flex-row xl:items-end"><div><div className="mb-2 flex items-center gap-2"><span className="h-px w-7 bg-[#6B4A32]"/><span className="text-[8px] font-bold uppercase tracking-[0.25em] text-[#6b4a32]">Today · Main Branch</span></div><h2 className="font-display text-[32px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[40px]">Good afternoon.</h2><p className="mt-2 max-w-[540px] text-[10px] leading-6 text-[#766b63] sm:text-[11px]">A concise view of orders, revenue, kitchen flow and your dining floor — all in one place.</p></div><button type="button" onClick={onAdd} className="flex h-11 items-center gap-2 self-start rounded-full border border-[#6b4a32] px-5 text-[8px] font-bold uppercase tracking-[0.16em] text-[#6b4a32] hover:bg-[#6b4a32] hover:text-white xl:self-auto"><Plus size={14}/>Add Menu Item<ChevronRight size={12}/></button></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><MetricCard icon={<ShoppingBag size={17}/>} label="Today's Revenue" value={`Rs. ${stats.todayRevenue.toLocaleString()}`} change="Live" detail="From today's recorded orders" featured/><MetricCard icon={<ClipboardList size={17}/>} label="Today's Orders" value={String(stats.todayOrders)} change="Live" detail="Recorded today"/><MetricCard icon={<Clock3 size={17}/>} label="Avg. Prep Time" value="0 min" change="No data" detail="Preparation duration is not tracked"/><MetricCard icon={<TrendingUp size={17}/>} label="Table Turnover" value="0.0×" change="No data" detail="Turnover is not tracked"/></div>
    <div className="mt-4 grid gap-3 md:grid-cols-3"><InfoCard title="Service status" value={tables.length || orders.length ? "Active" : "No activity"} detail="Based on current branch data"/><InfoCard title="Table occupancy" value={`${occupancy}%`} detail={`${tableCounts.occupied}/${tables.length} occupied`} progress={occupancy}/><InfoCard title="Kitchen flow" value={String(stats.preparingOrders)} detail="orders preparing"/></div>
    <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,0.7fr)]"><RecentOrders orders={orders} onView={() => onSelect("Orders")}/><Activity/></div>
    <Dining tables={tables} counts={tableCounts} cycle={cycleTable} onQr={onQr} onAddTable={onAddTable} blockedTables={blockedTables} toggleBlock={toggleBlock}/>
    <div className="mt-5 grid gap-3 md:grid-cols-3"><QuickAction icon={<Utensils size={16}/>} title="Manage Menu" description="Items, prices & availability" onClick={() => onSelect("Menu")}/><QuickAction icon={<Users size={16}/>} title="Manage Staff" description="Roles & service permissions" onClick={() => onSelect("Staff")}/><QuickAction icon={<BarChart3 size={16}/>} title="View Analytics" description="Revenue & dining insights" onClick={() => onSelect("Analytics")}/></div>
  </>;
}
