import { Wifi, WifiOff } from "lucide-react";
import type { ConnectionState } from "../../hooks/types";

const toneByState: Record<
  ConnectionState,
  { dot: string; text: string; label: string }
> = {
  connected: {
    dot: "bg-[#3f6b46]",
    text: "text-[#2b211b]",
    label: "Kitchen Online",
  },
  reconnecting: {
    dot: "bg-[#a86a20]",
    text: "text-[#a86a20]",
    label: "Reconnecting",
  },
  offline: {
    dot: "bg-[#a4472c]",
    text: "text-[#a4472c]",
    label: "Offline",
  },
};

export function ConnectionBadge({
  state,
  compact = false,
}: {
  state: ConnectionState;
  compact?: boolean;
}) {
  const tone = toneByState[state];

  return (
    <div className="flex items-center gap-1.5">
      {state === "offline" ? (
        <WifiOff size={13} strokeWidth={1.8} className={tone.text} />
      ) : (
        <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
      )}
      <span className={`text-[11px] font-semibold ${tone.text}`}>
        {tone.label}
      </span>
      {!compact && state === "connected" && (
        <Wifi size={12} strokeWidth={1.8} className="text-[#3f6b46]" />
      )}
    </div>
  );
}
