import type { Priority, OrderStatus } from "../hooks/types";

export function getPriority(createdAt: number, now: number, threshold = 15): Priority {
  const elapsedMinutes = (now - createdAt) / 60000;
  if (elapsedMinutes >= threshold) return "urgent";
  if (elapsedMinutes >= threshold / 2) return "attention";
  return "normal";
}

export function formatElapsed(timestamp: number, now: number): string {
  const seconds = Math.max(0, Math.floor((now - timestamp) / 1000));
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function formatClock(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDuration(start: number, end: number): string {
  const mins = Math.floor((end - start) / 60000);
  return `${mins}m`;
}

export const statusBadgeStyles: Record<OrderStatus, string> = {
  new: "border-[#e8e1db] bg-[#fcfbfa] text-[#6b4a32]",
  preparing: "border-[#e7cfa8] bg-[#fbf1de] text-[#8a5a20]",
  ready: "border-[#cfe0cf] bg-[#eef4ee] text-[#3f6b46]",
};