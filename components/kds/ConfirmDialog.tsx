"use client";

import { AnimatePresence, motion } from "framer-motion";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  tone = "default",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  tone?: "default" | "danger";
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 z-50 bg-[#2b211b]/35 backdrop-blur-[1px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            role="alertdialog"
            aria-modal="true"
            aria-label={title}
            className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-32px)] max-w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#e8e1db] bg-white p-5 shadow-[0_20px_60px_rgba(43,33,27,0.18)]"
          >
            <p className="font-display text-[18px] font-semibold text-[#2b211b]">
              {title}
            </p>
            <p className="mt-2 text-[12px] leading-5 text-[#766b63]">
              {description}
            </p>

            <div className="mt-5 flex gap-2">
              <button
                onClick={onCancel}
                className="h-11 flex-1 rounded-xl border border-[#e8e1db] bg-white text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b4a32] transition hover:border-[#6b4a32]"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className={`h-11 flex-1 rounded-xl text-[10px] font-bold uppercase tracking-[0.12em] text-white transition ${
                  tone === "danger"
                    ? "bg-[#a4472c] hover:bg-[#8a3a24]"
                    : "bg-[#6b4a32] hover:bg-[#4a3222]"
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
