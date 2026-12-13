"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, RefreshCw, Volume2 } from "lucide-react";
import { KDSShell } from "../../../../components/kds/KDSShell";
import { ConnectionBadge } from "../../../../components/kds/ConnectionBadge";
import { useKDSSettings } from "../../../../hooks/useKDSSettings";
import { useConnectionState } from "../../../../hooks/useConnectionState";
import { formatClock } from "../../../../hooks/priority";
import type { DisplayDensity, QueueSort } from "../../../../hooks/types";

function SettingsCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#e8e1db] bg-white p-5 shadow-[0_10px_30px_rgba(43,33,27,0.05)]">
      <p className="text-[13px] font-semibold text-[#2b211b]">{title}</p>
      <p className="mt-1 text-[11px] leading-5 text-[#766b63]">{description}</p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`flex h-7 w-12 items-center rounded-full border transition ${
        checked ? "border-[#6b4a32] bg-[#6b4a32]" : "border-[#e8e1db] bg-[#fcfbfa]"
      }`}
    >
      <span
        className={`h-5 w-5 rounded-full bg-white shadow transition ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

const densityOptions: { value: DisplayDensity; label: string }[] = [
  { value: "comfortable", label: "Comfortable" },
  { value: "standard", label: "Standard" },
  { value: "compact", label: "Compact" },
];

const sortOptions: { value: QueueSort; label: string }[] = [
  { value: "oldest-first", label: "Oldest first" },
  { value: "newest-first", label: "Newest first" },
];

export default function KDSSettingsPage() {
  const { settings, update, saved } = useKDSSettings();
  const { state, lastUpdated, reconnect } = useConnectionState();

  return (
    <KDSShell active="settings">
      <div className="mx-auto max-w-[900px] px-5 py-6 lg:px-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="h-px w-6 bg-[#6b4a32]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#6b4a32]">
                Kitchen Configuration
              </span>
            </div>
            <h1 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#2b211b]">
              KDS Settings
            </h1>
            <p className="mt-1 max-w-lg text-[12px] leading-6 text-[#766b63]">
              Configure the kitchen display for your service environment.
            </p>
          </div>

          <AnimatePresence>
            {saved && (
              <motion.span
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-1 flex shrink-0 items-center gap-1.5 rounded-full border border-[#cfe0cf] bg-[#eef4ee] px-3 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-[#3f6b46]"
              >
                <Check size={11} strokeWidth={2} />
                Saved
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-4">
          <SettingsCard title="Sound" description="Alerts played on this kitchen display.">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[12px] text-[#2b211b]">
                  <Volume2 size={15} strokeWidth={1.7} className="text-[#6b4a32]" />
                  New order alert
                </div>
                <Toggle
                  checked={settings.orderAlertSound}
                  onChange={(v) => update("orderAlertSound", v)}
                  label="New order alert"
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[12px] text-[#2b211b]">
                  <Volume2 size={15} strokeWidth={1.7} className="text-[#6b4a32]" />
                  Ready-for-handoff alert
                </div>
                <Toggle
                  checked={settings.readySound}
                  onChange={(v) => update("readySound", v)}
                  label="Ready alert"
                />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.1em] text-[#a8896f]">
                  <span>Volume</span>
                  <span>{settings.volume}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.volume}
                  onChange={(event) => update("volume", Number(event.target.value))}
                  className="w-full accent-[#6b4a32]"
                />
              </div>
            </div>
          </SettingsCard>

          <SettingsCard
            title="Display Density"
            description="Controls spacing and ticket size on the live board."
          >
            <div className="flex overflow-hidden rounded-xl border border-[#e8e1db]">
              {densityOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => update("density", option.value)}
                  className={`flex-1 py-2.5 text-[10px] font-bold uppercase tracking-[0.1em] transition ${
                    settings.density === option.value
                      ? "bg-[#6b4a32] text-white"
                      : "text-[#766b63] hover:bg-[#fcfbfa]"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </SettingsCard>

          <SettingsCard
            title="Queue Behavior"
            description="How tickets are ordered within each status column."
          >
            <div className="flex overflow-hidden rounded-xl border border-[#e8e1db]">
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => update("queueSort", option.value)}
                  className={`flex-1 py-2.5 text-[10px] font-bold uppercase tracking-[0.1em] transition ${
                    settings.queueSort === option.value
                      ? "bg-[#6b4a32] text-white"
                      : "text-[#766b63] hover:bg-[#fcfbfa]"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[12px] text-[#2b211b]">
                Auto-advance to Preparing on accept
              </span>
              <Toggle
                checked={settings.autoAdvanceOnAccept}
                onChange={(v) => update("autoAdvanceOnAccept", v)}
                label="Auto-advance on accept"
              />
            </div>
          </SettingsCard>

          <SettingsCard
            title="Priority"
            description="Minutes an order can wait before it's flagged urgent."
          >
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={5}
                max={30}
                step={1}
                value={settings.priorityThresholdMinutes}
                onChange={(event) =>
                  update("priorityThresholdMinutes", Number(event.target.value))
                }
                className="w-full accent-[#6b4a32]"
              />
              <span className="w-14 shrink-0 rounded-lg border border-[#e8e1db] bg-[#fcfbfa] py-1.5 text-center font-mono text-[12px] font-semibold text-[#6b4a32]">
                {settings.priorityThresholdMinutes}m
              </span>
            </div>
          </SettingsCard>

          <SettingsCard
            title="Connection"
            description="Realtime status for this kitchen display."
          >
            <div className="flex items-center justify-between">
              <ConnectionBadge state={state} />
              <div className="flex items-center gap-3">
                <span className="text-[10px] uppercase tracking-[0.1em] text-[#a8896f]">
                  Last updated {formatClock(lastUpdated)}
                </span>
                <button
                  onClick={reconnect}
                  className="flex items-center gap-1.5 rounded-lg border border-[#e8e1db] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[#6b4a32] transition hover:border-[#6b4a32]"
                >
                  <RefreshCw size={12} strokeWidth={1.8} />
                  Reconnect
                </button>
              </div>
            </div>
          </SettingsCard>
        </div>
      </div>
    </KDSShell>
  );
}
