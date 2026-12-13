"use client";

import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";

export function DeleteTableModal({
  open,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[160] flex items-center justify-center bg-[#2B211B]/20 px-4"
    >
      <motion.div
        initial={{ y: 12, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        className="w-full max-w-[380px] rounded-[22px] border border-[#E8E1DB] bg-white p-6 shadow-[0_24px_70px_rgba(43,33,27,0.16)]"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E1DB] text-[#6B4A32]">
          <Trash2 size={16}/>
        </div>
        <p className="mt-4 text-[9px] font-bold uppercase tracking-[0.18em] text-[#A8896F]">Delete table</p>
        <h3 className="mt-1 font-display text-[23px] font-semibold text-[#2B211B]">Remove this table?</h3>
        <p className="mt-2 text-[11px] leading-5 text-[#766B63]">This table will be removed from the current dashboard and its controls.</p>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={onCancel} className="h-10 flex-1 rounded-full border border-[#E8E1DB] text-[9px] font-bold uppercase tracking-[0.08em] text-[#6B4A32]">Keep Table</button>
          <button type="button" onClick={onConfirm} className="h-10 flex-1 rounded-full bg-[#6B4A32] text-[9px] font-bold uppercase tracking-[0.08em] text-white">Confirm Delete</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
