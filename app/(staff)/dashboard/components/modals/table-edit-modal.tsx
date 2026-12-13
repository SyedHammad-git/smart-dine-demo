"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { LockKeyhole, X } from "lucide-react";
import type { Table, TableStatus } from "../../types";

export function TableEditModal({table,onClose,onSave}:{table:Table;onClose:()=>void;onSave:(settings:{name:string;seats:number;status:TableStatus})=>void}) {
  const [name,setName]=useState(`Table ${table.id.replace("T-","")}`);
  const [seats,setSeats]=useState(String(table.seats));
  const [status,setStatus]=useState<TableStatus>(table.status);
  return <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-[125] flex items-end justify-center bg-[#2B211B]/20 p-3 sm:items-center sm:p-5">
    <motion.form initial={{y:25,opacity:0}} animate={{y:0,opacity:1}} onSubmit={e=>{e.preventDefault();onSave({name:name.trim()||`Table ${table.id.replace("T-","")}`,seats:Math.max(1,Number(seats)||1),status})}} className="w-full max-w-[500px] rounded-[26px] border border-[#E8E1DB] bg-white p-5 shadow-[0_24px_70px_rgba(43,33,27,0.16)] sm:p-6">
      <div className="flex items-start justify-between"><div><p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#A8896F]">Table Configuration</p><h3 className="mt-1 font-display text-[27px] font-semibold">Modify {table.id}</h3><p className="mt-1 text-[8px] leading-5 text-[#766B63]">Set the display name, seating capacity and floor status for this table.</p></div><button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E1DB] text-[#6B4A32]"><X size={15}/></button></div>
      <div className="mt-6 space-y-4">
        <div><label className="mb-1.5 block text-[8px] font-bold uppercase tracking-[0.12em] text-[#766B63]">Table Name</label><input value={name} onChange={e=>setName(e.target.value)} className="h-11 w-full rounded-[12px] border border-[#E8E1DB] px-3 text-[10px] outline-none focus:border-[#6B4A32]" placeholder="e.g. Window Table 01"/></div>
        <div className="grid gap-4 sm:grid-cols-2"><div><label className="mb-1.5 block text-[8px] font-bold uppercase tracking-[0.12em] text-[#766B63]">Seats</label><input type="number" min="1" max="30" value={seats} onChange={e=>setSeats(e.target.value)} className="h-11 w-full rounded-[12px] border border-[#E8E1DB] px-3 text-[10px] outline-none focus:border-[#6B4A32]"/></div><div><label className="mb-1.5 block text-[8px] font-bold uppercase tracking-[0.12em] text-[#766B63]">Floor Status</label><select value={status} disabled={Boolean(table.orderLocked)} onChange={e=>setStatus(e.target.value as TableStatus)} className="h-11 w-full rounded-[12px] border border-[#E8E1DB] bg-white px-3 text-[10px] outline-none focus:border-[#6B4A32]"><option value="available">Available</option><option value="reserved">Reserved</option><option value="occupied">Occupied</option></select></div></div>
        {table.orderLocked && <div className="flex items-center gap-2 rounded-[12px] border border-[#6B4A32] px-3 py-3 text-[8px] font-semibold text-[#6B4A32]"><LockKeyhole size={13}/>Active order is locking this table until delivery.</div>}
        <div className="flex gap-3 pt-1"><button type="button" onClick={onClose} className="h-11 flex-1 rounded-full border border-[#E8E1DB] text-[8px] font-bold uppercase tracking-[0.1em]">Cancel</button><button type="submit" className="h-11 flex-1 rounded-full bg-[#6B4A32] text-[8px] font-bold uppercase tracking-[0.1em] text-white">Save Changes</button></div>
      </div>
    </motion.form>
  </motion.div>;
}
