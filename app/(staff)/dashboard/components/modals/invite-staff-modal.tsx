"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Loader2, Mail, UserPlus, X } from "lucide-react";
import { inviteStaffAction, type StaffRole } from "../../actions";

const STAFF_ROLES: StaffRole[] = ["MANAGER", "WAITER", "KITCHEN", "CASHIER"];

export function InviteStaffModal({
  onClose,
  onInvited,
}: {
  onClose: () => void;
  onInvited: (email: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("WAITER");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const result = await inviteStaffAction({ email, role });

    if (result.success) {
      onInvited(email.trim());
    } else {
      setError(result.error);
      setSubmitting(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] flex items-end justify-center overflow-y-auto bg-[#2b211b]/20 p-3 sm:items-center sm:p-5"
    >
      <motion.form
        onSubmit={handleSubmit}
        initial={{ y: 25, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="my-auto w-full max-w-[480px] rounded-[24px] border border-[#e8e1db] bg-white p-5 shadow-[0_24px_70px_rgba(43,33,27,0.16)] sm:p-6"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-[#a8896f]">Team</p>
            <h3 className="mt-1 font-display text-[24px] font-semibold text-[#2B211B]">Invite Team Member</h3>
            <p className="mt-1 max-w-[340px] text-[8px] leading-5 text-[#766b63]">
              They’ll receive an email invite. Accepting it takes them straight to their role’s
              workspace — no separate setup needed.
            </p>
          </div>
          <button type="button" onClick={onClose} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e8e1db] text-[#6b4a32]">
            <X size={15} />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="invite-email" className="mb-1.5 block text-[8px] font-bold uppercase tracking-[0.12em] text-[#766b63]">
              Email Address
            </label>
            <div className="relative">
              <Mail size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8896F]" />
              <input
                id="invite-email"
                type="email"
                required
                disabled={submitting}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="teammate@example.com"
                className="h-11 w-full rounded-[12px] border border-[#e8e1db] pl-10 pr-3 text-[10px] outline-none focus:border-[#6b4a32] disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label htmlFor="invite-role" className="mb-1.5 block text-[8px] font-bold uppercase tracking-[0.12em] text-[#766b63]">
              Role
            </label>
            <select
              id="invite-role"
              disabled={submitting}
              value={role}
              onChange={(event) => setRole(event.target.value as StaffRole)}
              className="h-11 w-full rounded-[12px] border border-[#e8e1db] bg-white px-3 text-[10px] outline-none focus:border-[#6b4a32] disabled:opacity-60"
            >
              {STAFF_ROLES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-[12px] border border-red-200 bg-red-50 px-3 py-2.5 text-[8px] leading-4 text-red-700">
              <AlertCircle size={12} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} disabled={submitting} className="h-11 flex-1 rounded-full border border-[#e8e1db] text-[8px] font-bold uppercase tracking-[0.1em] disabled:opacity-60">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#6b4a32] text-[8px] font-bold uppercase tracking-[0.1em] text-white disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 size={13} className="animate-spin" />Sending…
                </>
              ) : (
                <>
                  <UserPlus size={13} />Send Invite
                </>
              )}
            </button>
          </div>
        </div>
      </motion.form>
    </motion.div>
  );
}
