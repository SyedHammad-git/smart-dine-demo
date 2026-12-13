"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Save, Store, UserRound } from "lucide-react";
import { SectionTitle } from "../shared/ui";

export function SettingsView() {
  const [firstName, setFirstName] = useState("Syed");
  const [lastName, setLastName] = useState("Hammad");
  const [restaurantName, setRestaurantName] = useState("The Copper Table");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);

    try {
      window.localStorage.setItem("smart-dine-demo-profile", JSON.stringify({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        restaurantName: restaurantName.trim(),
      }));
      setSaved(true);
      window.setTimeout(() => setSaved(false), 3000);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save the demo profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <SectionTitle
        eyebrow="Configuration · Restaurant"
        title="Settings."
        description="Update your personal details and restaurant profile."
      />

      <form onSubmit={handleSave} className="max-w-[640px] space-y-5">
        <section className="rounded-[22px] border border-[#e8e1db] bg-white p-5 sm:p-6">
          <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#a8896f]">Your profile</p>
          <h3 className="mt-1 font-display text-[19px] font-semibold text-[#2B211B]">Personal details</h3>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="settings-first-name" className="mb-1.5 block text-[8px] font-bold uppercase tracking-[0.12em] text-[#766b63]">
                First Name
              </label>
              <input
                id="settings-first-name"
                value={firstName}
                disabled={saving}
                onChange={(event) => setFirstName(event.target.value)}
                className="h-11 w-full rounded-[12px] border border-[#e8e1db] px-3 text-[10px] outline-none focus:border-[#6b4a32] disabled:opacity-60"
              />
            </div>
            <div>
              <label htmlFor="settings-last-name" className="mb-1.5 block text-[8px] font-bold uppercase tracking-[0.12em] text-[#766b63]">
                Last Name
              </label>
              <input
                id="settings-last-name"
                value={lastName}
                disabled={saving}
                onChange={(event) => setLastName(event.target.value)}
                className="h-11 w-full rounded-[12px] border border-[#e8e1db] px-3 text-[10px] outline-none focus:border-[#6b4a32] disabled:opacity-60"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-[12px] border border-[#eee8e3] bg-[#FBF9F6] px-3.5 py-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E8E1DB] bg-white text-[#6B4A32]">
              <UserRound size={14} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[9px] font-semibold text-[#2B211B]">
                demo@smartdine.local
              </p>
              <p className="mt-0.5 text-[7px] uppercase tracking-[0.1em] text-[#A8896F]">Sign-in email</p>
            </div>
          </div>
        </section>

        <section className="rounded-[22px] border border-[#e8e1db] bg-white p-5 sm:p-6">
          <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#a8896f]">Restaurant</p>
          <h3 className="mt-1 font-display text-[19px] font-semibold text-[#2B211B]">Restaurant profile</h3>

          <div className="mt-5">
            <label htmlFor="settings-restaurant-name" className="mb-1.5 block text-[8px] font-bold uppercase tracking-[0.12em] text-[#766b63]">
              Restaurant Name
            </label>
            <div className="relative">
              <Store size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8896F]" />
              <input
                id="settings-restaurant-name"
                value={restaurantName}
                disabled={saving}
                onChange={(event) => setRestaurantName(event.target.value)}
                placeholder="e.g. The Grill House"
                className="h-11 w-full rounded-[12px] border border-[#e8e1db] pl-10 pr-3 text-[10px] outline-none focus:border-[#6b4a32] disabled:opacity-60"
              />
            </div>
          </div>
        </section>

        {error && (
          <div className="flex items-start gap-2 rounded-[12px] border border-red-200 bg-red-50 px-3.5 py-3 text-[9px] leading-4 text-red-700">
            <AlertCircle size={13} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {saved && (
          <div className="flex items-center gap-2 rounded-[12px] border border-[#6B4A32]/20 bg-[#FBF7F3] px-3.5 py-3 text-[9px] font-semibold text-[#6B4A32]">
            <CheckCircle2 size={14} className="shrink-0" />
            Your changes have been saved.
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#6B4A32] text-[9px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#4A3222] disabled:opacity-70 sm:w-auto sm:px-8"
        >
          {saving ? (
            <>
              <Loader2 size={14} className="animate-spin" />Saving…
            </>
          ) : (
            <>
              <Save size={14} />Save Changes
            </>
          )}
        </button>
      </form>
    </>
  );
}
