"use client";

import { ChevronRight, Plus, QrCode } from "lucide-react";
import type { Table } from "../../types";
import { SectionTitle } from "../shared/ui";

export function QrManagementView({
  tables,
  onGenerate,
  onOpen,
}: {
  tables: Table[];
  onGenerate: () => void;
  onOpen: (id: string) => void;
}) {
  return (
    <>
      <SectionTitle eyebrow="Tables · QR" title="QR Management." description="Create, preview, print and share a dedicated ordering QR for every table." action={<button type="button" onClick={() => onGenerate()} className="flex h-11 items-center gap-2 rounded-full bg-[#6B4A32] px-5 text-[8px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#4A3222]"><Plus size={14}/>New Table + QR</button>} />
      <section className="overflow-hidden rounded-[24px] border border-[#E8E1DB] bg-white shadow-[0_12px_40px_rgba(43,33,27,0.045)]">
        <div className="flex flex-col gap-3 border-b border-[#E8E1DB] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div><h3 className="font-display text-[20px] font-semibold text-[#2B211B]">Print-ready table cards</h3><p className="mt-1 text-[8px] uppercase tracking-[0.12em] text-[#A8896F]">Restaurant / Hotel · Main Branch · {tables.length} QR codes</p></div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E8E1DB] px-3 py-2 text-[7px] font-bold uppercase tracking-[0.1em] text-[#6B4A32]"><span className="h-1.5 w-1.5 rounded-full bg-[#6B4A32]"/>Ready for print</span>
        </div>
        {tables.length === 0 ? (
          <div className="p-8 text-center sm:p-12">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#E8E1DB] text-[#6B4A32]"><QrCode size={18}/></div>
            <h4 className="mt-4 font-display text-[20px] font-semibold text-[#2B211B]">No tables yet</h4>
            <p className="mx-auto mt-2 max-w-[420px] text-[9px] leading-5 text-[#766B63]">Create your first table to generate its dedicated Smart Dine ordering QR.</p>
            <button type="button" onClick={onGenerate} className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[#6B4A32] px-5 text-[8px] font-bold uppercase tracking-[0.1em] text-white hover:bg-[#4A3222]"><Plus size={13}/>Create First Table</button>
          </div>
        ) : (
        <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:p-5">
          {tables.map((table) => (  
            <button key={table.id} type="button" onClick={() => onOpen(table.id)} className="group rounded-[18px] border border-[#E8E1DB] bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-[#6B4A32] hover:shadow-[0_12px_30px_rgba(43,33,27,0.06)]">
              <div className="flex items-center justify-between"><div className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#E8E1DB] text-[#6B4A32]"><QrCode size={15}/></div><ChevronRight size={14} className="text-[#A8896F] transition group-hover:translate-x-0.5 group-hover:text-[#6B4A32]"/></div>
              <p className="mt-5 text-[7px] font-bold uppercase tracking-[0.17em] text-[#A8896F]">Smart Dine</p>
              <h4 className="mt-1 font-display text-[20px] font-semibold text-[#2B211B]">Table {table.id.replace("T-", "")}</h4>
              <p className="mt-1 text-[8px] text-[#766B63]">{table.seats} seats · Guest ordering QR</p>
              <div className="mt-4 border-t border-[#F0ECE8] pt-3 text-[7px] font-bold uppercase tracking-[0.1em] text-[#6B4A32]">Open QR card</div>
            </button>
          ))}
        </div>
        )}
      </section>
    </>
  );
}
