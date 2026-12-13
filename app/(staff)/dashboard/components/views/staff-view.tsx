"use client";

import { useState } from "react";
import { AlertCircle, Check, Copy, Inbox, Loader2, Pencil, UserPlus, UserRound } from "lucide-react";
import { useCreateStaffMutation, useGetStaffQuery, useUpdateStaffMutation, type StaffMemberDto } from "../../../../../store/apiSlice";
import { useRestaurantBranch } from "../../../../../hooks/useRestaurantBranch";
import { PanelHead, SectionTitle } from "../shared/ui";
import { inviteStaffAction } from "../../actions";

type StaffDraft = { name: string; email: string; role: StaffMemberDto["role"] };
const emptyDraft: StaffDraft = { name: "", email: "", role: "WAITER" };

export function StaffView() {
  const { branchId, role } = useRestaurantBranch();
  const staffQuery = useGetStaffQuery(branchId ?? "", { skip: !branchId });
  const [createStaff] = useCreateStaffMutation();
  const [updateStaff] = useUpdateStaffMutation();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<StaffDraft>(emptyDraft);
  const [error, setError] = useState("");
  const [inviteLink, setInviteLink] = useState<{ email: string; url: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const members = staffQuery.data?.staff ?? [];

  function openAdd() {
    setEditingId(null);
    setDraft(emptyDraft);
    setError("");
    setModalOpen(true);
  }

  function openEdit(member: StaffMemberDto) {
    setEditingId(member.id);
    setDraft({ name: member.name, email: member.email, role: member.role });
    setError("");
    setModalOpen(true);
  }

  async function saveMember(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!branchId) return setError("Branch information is not available.");
    try {
      if (editingId) {
        await updateStaff({ branchId, staffId: editingId, data: draft }).unwrap();
      } else {
        const invitation = await inviteStaffAction({ email: draft.email, role: draft.role });
        if (!invitation.success) {
          setError(invitation.error);
          return;
        }
        setInviteLink({ email: draft.email, url: invitation.data.inviteUrl });
        await createStaff({ branchId, data: draft }).unwrap();
      }
      setModalOpen(false);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save team member.");
    }
  }

  async function toggleActive(member: StaffMemberDto) {
    if (!branchId) return;
    try {
      await updateStaff({
        branchId,
        staffId: member.id,
        data: { status: member.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" },
      }).unwrap();
    } catch {
      setError(`Unable to update ${member.name}.`);
    }
  }

  async function copyInviteLink() {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink.url);
      setCopied(true);
    } catch {
      setError("Unable to copy the invite link. Select and copy it manually.");
    }
  }

  return (
    <>
      <SectionTitle
        eyebrow="People · Branch Team"
        title="Staff Management."
        description="Manage persisted team members, roles and access status for this branch."
        action={<button type="button" onClick={openAdd} className="flex h-11 items-center gap-2 rounded-full bg-[#6B4A32] px-5 text-[8px] font-bold uppercase tracking-[0.12em] text-white"><UserPlus size={14} />Add team member</button>}
      />
      {inviteLink && (
        <div className="mb-4 rounded-[14px] border border-[#6B4A32]/20 bg-[#FBF7F3] p-4">
          <p className="text-[9px] font-semibold text-[#6B4A32]">Invite link for {inviteLink.email}. No email was sent.</p>
          <div className="mt-2 flex gap-2">
            <input aria-label="Staff invite link" readOnly value={inviteLink.url} className="h-10 min-w-0 flex-1 rounded-[10px] border border-[#E8E1DB] bg-white px-3 text-[9px] text-[#2B211B]" />
            <button type="button" onClick={() => void copyInviteLink()} className="flex h-10 shrink-0 items-center gap-2 rounded-[10px] bg-[#6B4A32] px-3 text-[8px] font-bold uppercase text-white">{copied ? <Check size={13} /> : <Copy size={13} />}{copied ? "Copied" : "Copy"}</button>
          </div>
        </div>
      )}
      <section className="overflow-hidden rounded-[22px] border border-[#e8e1db] bg-white">
        <PanelHead title="Team Members" sub={staffQuery.isLoading ? "Loading…" : `${members.length} people on this branch`} />
        {staffQuery.isLoading ? (
          <div className="flex items-center justify-center gap-3 py-16"><Loader2 size={18} className="animate-spin text-[#6B4A32]" /><span className="text-[9px] text-[#766b63]">Loading team…</span></div>
        ) : staffQuery.isError ? (
          <div className="flex items-center justify-center gap-2 py-16 text-[9px] text-red-700"><AlertCircle size={16} />Unable to load team members.</div>
        ) : members.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center"><Inbox size={20} className="text-[#6B4A32]" /><p className="text-[9px] font-semibold">No items found</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px]">
              <thead><tr className="border-b border-[#eee8e3]">{["Name", "Email", "Role", "Status", ""].map((label, index) => <th key={`${label}-${index}`} className="px-5 py-3 text-left text-[7px] font-bold uppercase tracking-[0.14em] text-[#a8896f]">{label}</th>)}</tr></thead>
              <tbody>{members.map((member) => <tr key={member.id} className="border-b border-[#eee8e3] last:border-0">
                <td className="px-5 py-4"><div className="flex items-center gap-3"><UserRound size={15} className="text-[#6B4A32]" /><span className="text-[10px] font-semibold">{member.name}</span></div></td>
                <td className="px-3 text-[9px] text-[#766b63]">{member.email}</td>
                <td className="px-3 text-[9px]">{member.role}</td>
                <td className="px-5"><button type="button" onClick={() => void toggleActive(member)} className="text-[8px] font-bold uppercase text-[#6b4a32]">{member.status === "ACTIVE" ? "Active" : "Inactive"}</button></td>
                <td className="px-5"><button type="button" onClick={() => openEdit(member)} aria-label={`Edit ${member.name}`} className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e8e1db] text-[#6b4a32]"><Pencil size={13} /></button></td>
              </tr>)}</tbody>
            </table>
          </div>
        )}
        {error && !modalOpen && <p role="alert" className="border-t border-[#eee8e3] px-5 py-3 text-[9px] text-red-700">{error}</p>}
      </section>
      {modalOpen && <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/30 p-4"><form onSubmit={saveMember} className="w-full max-w-md space-y-4 rounded-[18px] bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between"><h3 className="font-display text-xl font-semibold">{editingId ? "Edit team member" : "Add team member"}</h3><button type="button" onClick={() => setModalOpen(false)} aria-label="Close" className="text-[#766b63]">×</button></div>
        <label className="block text-[8px] font-bold uppercase text-[#766b63]">Name<input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className="mt-1 h-11 w-full rounded-[12px] border border-[#e8e1db] px-3 text-[10px]" /></label>
        <label className="block text-[8px] font-bold uppercase text-[#766b63]">Email<input required type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} className="mt-1 h-11 w-full rounded-[12px] border border-[#e8e1db] px-3 text-[10px]" /></label>
        <label className="block text-[8px] font-bold uppercase text-[#766b63]">Role<select value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value as StaffDraft["role"] })} className="mt-1 h-11 w-full rounded-[12px] border border-[#e8e1db] bg-white px-3 text-[10px]">{(role === "OWNER" ? ["MANAGER", "WAITER", "KITCHEN", "CASHIER"] : ["WAITER", "KITCHEN", "CASHIER"]).map((staffRole) => <option key={staffRole} value={staffRole}>{staffRole}</option>)}</select></label>
        {error && <p role="alert" className="text-[9px] text-red-700">{error}</p>}
        <div className="flex justify-end gap-2"><button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-[#e8e1db] px-4 py-2 text-[9px]">Cancel</button><button type="submit" className="rounded-full bg-[#6b4a32] px-4 py-2 text-[9px] font-bold text-white">Save</button></div>
      </form></div>}
    </>
  );
}
