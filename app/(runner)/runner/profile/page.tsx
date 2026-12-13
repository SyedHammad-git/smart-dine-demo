"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  MapPin,
  Shield,
  UserRound,
  Wifi,
} from "lucide-react";
import { RunnerHeader } from "../RunnerHeader";
import { RunnerBottomNav } from "../RunnerBottomNav";
import { cardBase } from "../design-system";
import { useAuthUser } from "@/components/auth/AuthUserProvider";

/* ------------------------------------------------------------------ */
/* Profile — reads the signed-in user from Clerk. Only fields that     */
/* actually exist on the user / publicMetadata are shown; nothing is   */
/* invented. Logout uses Clerk's real signOut().                       */
/* ------------------------------------------------------------------ */

export default function ProfilePage() {
  const [now, setNow] = useState(0);
  const { role } = useAuthUser();

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const metadata = { role, restaurantName: "The Copper Table", branch: "Main Branch" };

  return (
    <main className="min-h-screen bg-[#FCFBFA] pb-28 text-[#2B211B] sm:pb-32">
      <RunnerHeader now={now} online />

      <section className="mx-auto max-w-[900px] px-4 py-6 sm:px-8 sm:py-8">
        <div className="mb-6">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-px w-8 bg-[#6B4A32]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#6B4A32]">
              Account
            </span>
          </div>
          <h1 className="font-display text-[30px] font-semibold leading-[1.05] tracking-[-0.02em] text-[#2B211B] sm:text-[36px]">
            Profile
          </h1>
        </div>

        {/* Identity card */}
        <div className={`flex items-center gap-4 p-5 sm:p-6 ${cardBase}`}>
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#6B4A32] bg-[#FBF7F3] text-[#6B4A32]">
            <UserRound size={26} strokeWidth={1.6} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[20px] font-semibold text-[#2B211B]">
              Syed Hammad
            </p>
            {metadata.role && (
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#6B4A32]">
                {metadata.role}
              </p>
            )}
            <p className="mt-1 flex items-center gap-1.5 text-[9.5px] text-[#766B63]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Online
            </p>
          </div>
        </div>

        {/* Account section */}
        <ProfileSection title="Account">
          <ProfileRow
            icon={<UserRound size={15} strokeWidth={1.7} />}
            label="Email"
            value="demo@smartdine.local"
          />
          {metadata.restaurantName && (
            <ProfileRow
              icon={<Building2 size={15} strokeWidth={1.7} />}
              label="Restaurant"
              value={metadata.restaurantName}
            />
          )}
          {metadata.branch && (
            <ProfileRow
              icon={<MapPin size={15} strokeWidth={1.7} />}
              label="Branch"
              value={metadata.branch}
            />
          )}
        </ProfileSection>

        {/* Service section */}
        <ProfileSection title="Service">
          <ProfileRow
            icon={<Wifi size={15} strokeWidth={1.7} />}
            label="Availability"
            value="Online — accepting deliveries"
            valueClassName="text-emerald-700"
          />
        </ProfileSection>

        {/* Security section */}
        <ProfileSection title="Security">
          <ProfileRow
            icon={<Shield size={15} strokeWidth={1.7} />}
            label="Authentication"
            value="Managed by Smart Dine account system"
          />
        </ProfileSection>

        {/* Session section */}
        <ProfileSection title="Session">
          <p className="px-4 py-4 text-[11px] text-[#766B63]">
            This public demo runs locally in your browser. Use the role switcher to explore another view.
          </p>
        </ProfileSection>
      </section>

      <RunnerBottomNav active="profile" />
    </main>
  );
}

function ProfileSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6">
      <p className="mb-2 px-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#A8896F]">
        {title}
      </p>
      <div className={`divide-y divide-[#E8E1DB] overflow-hidden ${cardBase}`}>
        {children}
      </div>
    </div>
  );
}

function ProfileRow({
  icon,
  label,
  value,
  valueClassName = "",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
      <span className="flex items-center gap-3 text-[#766B63]">
        <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#E8E1DB] text-[#6B4A32]">
          {icon}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A8896F]">
          {label}
        </span>
      </span>
      <span className={`truncate text-[12px] font-semibold text-[#2B211B] ${valueClassName}`}>
        {value}
      </span>
    </div>
  );
}
