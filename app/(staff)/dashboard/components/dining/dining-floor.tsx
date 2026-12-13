"use client";

import { motion } from "framer-motion";
import { Grid2X2, Pencil, Plus, QrCode } from "lucide-react";
import type { Table, TableStatus } from "../../types";
import type { FloorCounts } from "../../types";
import { FloorLegend } from "../shared/ui";

export function Dining({
  tables,
  counts,
  cycle,
  onQr,
  onAddTable,
  blockedTables,
  toggleBlock,
  onEdit,
}: {
  tables: Table[];
  counts: FloorCounts;
  cycle: (id: string) => void;
  onQr: (id: string) => void;
  onAddTable: () => void;
  blockedTables: string[];
  toggleBlock: (id: string) => void;
  onEdit?: (id: string) => void;
}) {
  const statusMeta: Record<TableStatus, { label: string; dot: string }> = {
    available: { label: "Available", dot: "bg-[#6B4A32]" },
    occupied: { label: "Occupied", dot: "bg-[#6B4A32]" },
    reserved: { label: "Reserved", dot: "bg-[#A8896F]" },
  };

  const groups = [
    { key: "available", title: "Available", tables: tables.filter((t) => t.status === "available" && !t.orderLocked && !blockedTables.includes(t.id)) },
    { key: "active", title: "Active Orders", tables: tables.filter((t) => t.orderLocked) },
    { key: "reserved", title: "Reserved", tables: tables.filter((t) => t.status === "reserved" && !t.orderLocked && !blockedTables.includes(t.id)) },
    { key: "blocked", title: "Blocked", tables: tables.filter((t) => blockedTables.includes(t.id)) },
  ];

  return (
    <section className="mt-6 overflow-hidden rounded-[24px] border border-[#E8E1DB] bg-white shadow-[0_12px_40px_rgba(43,33,27,0.045)]">
      <div className="border-b border-[#E8E1DB] px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[#6B4A32]/20 text-[#6B4A32]"><Grid2X2 size={16}/></div>
            <div>
              <h3 className="font-display text-[22px] font-semibold leading-none text-[#2B211B]">Dining Floor</h3>
              <p className="mt-1.5 text-[8px] font-bold uppercase tracking-[0.14em] text-[#A8896F]">Clear floor board · grouped by live table state</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <FloorLegend label="Free" value={counts.available}/>
            <FloorLegend label="Busy" value={counts.occupied}/>
            <FloorLegend label="Reserved" value={counts.reserved}/>
            <button type="button" onClick={() => onAddTable()} className="flex h-10 items-center gap-2 rounded-full bg-[#6B4A32] px-4 text-[8px] font-bold uppercase tracking-[0.1em] text-white transition hover:bg-[#4A3222]"><Plus size={13}/>Add Table + QR</button>
          </div>
        </div>
      </div>

      <div className="space-y-6 p-4 sm:p-5">
        {groups.map((group) => {
          if (!group.tables.length) return null;
          return (
            <div key={group.key}>
              <div className="mb-2.5 flex items-center gap-2.5">
                <span className={`h-1.5 w-1.5 rounded-full ${group.key === "active" ? "bg-[#6B4A32]" : group.key === "blocked" ? "bg-[#6B4A32]" : group.key === "reserved" ? "bg-[#A8896F]" : "bg-[#6B4A32]"}`} />
                <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#6B4A32]">{group.title}</span>
                <span className="text-[7px] text-[#A8896F]">{group.tables.length}</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                {group.tables.map((table) => {
                  const blocked = blockedTables.includes(table.id);
                  const locked = Boolean(table.orderLocked);
                  const meta = statusMeta[table.status];
                  const displayNumber = table.id.replace("T-", "");
                  const label = table.name || `Table ${displayNumber}`;
                  return (
                    <motion.article key={table.id} layout whileHover={{ y: -1 }} className={`relative overflow-hidden rounded-[15px] border bg-white p-3.5 transition ${blocked ? "border-[#6B4A32]/60" : locked ? "border-[#6B4A32] shadow-[0_7px_24px_rgba(107,74,50,0.07)]" : "border-[#E8E1DB] hover:border-[#6B4A32]/35"}`}>
                      <div className="flex items-start justify-between gap-2">
                        <button type="button" onClick={() => cycle(table.id)} disabled={locked} className="min-w-0 text-left disabled:cursor-not-allowed" title={locked ? "Active order — table status is locked" : `Change ${label} status`}>
                          <div className="flex items-center gap-2"><span className="font-display text-[22px] font-semibold leading-none text-[#2B211B]">{displayNumber}</span><span className={`h-2 w-2 rounded-full ${blocked ? "bg-[#6B4A32]" : locked ? "bg-[#6B4A32]" : meta.dot}`} /></div>
                          <p className="mt-1 truncate text-[7px] font-bold uppercase tracking-[0.12em] text-[#A8896F]">{label}</p>
                        </button>
                        <div className="flex shrink-0 items-center gap-1">
                          {onEdit && <button type="button" onClick={() => onEdit(table.id)} className="flex h-7 w-7 items-center justify-center rounded-[8px] border border-[#E8E1DB] text-[#6B4A32]" aria-label={`Edit ${label}`}><Pencil size={11}/></button>}
                          <button type="button" onClick={() => onQr(table.id)} className="flex h-7 w-7 items-center justify-center rounded-[8px] border border-[#E8E1DB] text-[#6B4A32] transition hover:border-[#6B4A32] hover:bg-[#6B4A32] hover:text-white" aria-label={`Open QR for ${label}`}><QrCode size={11}/></button>
                        </div>
                      </div>

                      <div className="mt-3 border-t border-[#F0ECE8] pt-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`truncate text-[7px] font-bold uppercase tracking-[0.09em] ${blocked ? "text-[#6B4A32]" : locked ? "text-[#6B4A32]" : meta.dot.replace("bg-", "text-")}`}>{blocked ? "Blocked" : locked ? "Order Active" : meta.label}</span>
                          <span className="shrink-0 text-[7px] text-[#A8896F]">{table.seats} seats</span>
                        </div>
                        {locked && <div className="mt-2 rounded-[8px] border border-[#6B4A32]/15 px-2 py-1.5 text-[7px] font-semibold text-[#6B4A32]">{table.orderState === "pending" ? "Awaiting approval" : table.orderState === "ready" ? "Ready for handoff" : table.orderState === "delivered" ? "Delivered" : "Order being prepared"}</div>}
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="text-[6px] uppercase tracking-[0.08em] text-[#A8896F]">{table.order ?? "No active order"}</span>
                          <button type="button" onClick={() => toggleBlock(table.id)} className={`text-[6px] font-bold uppercase tracking-[0.08em] ${blocked ? "text-[#6B4A32]" : "text-[#766B63]"}`}>{blocked ? "Unblock" : "Block"}</button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-[#E8E1DB] px-5 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[7px] font-bold uppercase tracking-[0.1em] text-[#A8896F]"><span>{tables.length} total tables</span><span>One active order per table</span><span>QR ready for every table</span></div>
      </div>
    </section>
  );
}
