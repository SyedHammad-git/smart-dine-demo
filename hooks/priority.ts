import type { Priority, OrderStatus } from "./types";

export const statusBadgeStyles: Record<OrderStatus, string> = {
  new: "border-[#e8e1db] bg-[#fcfbfa] text-[#6b4a32]",
  preparing: "border-[#e7cfa8] bg-[#fbf1de] text-[#8a5a20]",
  ready: "border-[#cfe0cf] bg-[#eef4ee] text-[#3f6b46]",
};

export function getElapsedMinutes(createdAt: number, now: number) {
  return Math.floor(Math.max(0, now - createdAt) / 60000);
}

export function formatElapsed(createdAt: number, now: number) {
  const totalSeconds = Math.max(0, Math.floor((now - createdAt) / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  }

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function formatDuration(startedAt: number, endedAt: number) {
  const totalMinutes = Math.max(
    0,
    Math.round((endedAt - startedAt) / 60000),
  );

  if (totalMinutes >= 60) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h ${minutes}m`;
  }

  return `${totalMinutes}m`;
}

export function formatClock(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getPriority(
  createdAt: number,
  now: number,
  thresholdMinutes = 15,
): Priority {
  const minutes = getElapsedMinutes(createdAt, now);
  const attentionAt = Math.max(1, thresholdMinutes - 7);

  if (minutes >= thresholdMinutes) return "urgent";
  if (minutes >= attentionAt) return "attention";
  return "normal";
}
