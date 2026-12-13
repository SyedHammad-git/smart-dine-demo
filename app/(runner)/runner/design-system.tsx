/**
 * Smart Dine — Runner module design system.
 *
 * Shared color tokens, spacing helpers and small presentational building
 * blocks used across every Runner page (Home, Orders, Tables, Menu,
 * Profile) so the five pages stay visually identical. Nothing in this
 * file holds application state — it is presentation only.
 */

export const runnerColors = {
  brown: "#6B4A32",
  brownDark: "#4A3222",
  espresso: "#2B211B",
  beige: "#A8896F",
  muted: "#766B63",
  border: "#E8E1DB",
  bg: "#FCFBFA",
  white: "#FFFFFF",
} as const;

/** Soft warm card shadow used on every card across the Runner module. */
export const cardShadow = "shadow-[0_12px_40px_rgba(43,33,27,0.06)]";
export const cardShadowHover =
  "hover:shadow-[0_16px_44px_rgba(43,33,27,0.09)]";

/** Base classes for a standard Runner-module card. */
export const cardBase = `rounded-[18px] border border-[#E8E1DB] bg-white ${cardShadow} transition-shadow ${cardShadowHover}`;

export function formatElapsed(timestamp: number, now: number) {
  const totalSeconds = Math.max(0, Math.floor((now - timestamp) / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m`;
  }

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export type Urgency = "normal" | "attention" | "urgent";

export function getUrgency(timestamp: number, now: number): Urgency {
  const minutes = Math.floor(Math.max(0, now - timestamp) / 60000);

  if (minutes >= 10) return "urgent";
  if (minutes >= 5) return "attention";
  return "normal";
}
