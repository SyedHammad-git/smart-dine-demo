"use client";

import { useEffect, useState } from "react";
import type { KDSSettingsState } from "./types";

const defaultSettings: KDSSettingsState = {
  orderAlertSound: true,
  readySound: true,
  volume: 70,
  density: "standard",
  queueSort: "oldest-first",
  autoAdvanceOnAccept: false,
  priorityThresholdMinutes: 15,
};

/**
 * Stand-in for the existing KDS settings hook. Replace the seed state
 * and `persist` with the current settings API/store — the returned
 * shape (settings, update, saved) is what the Settings page depends on.
 */
export function useKDSSettings() {
  const [settings, setSettings] = useState<KDSSettingsState>(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!saved) return;
    const timeout = window.setTimeout(() => setSaved(false), 1800);
    return () => window.clearTimeout(timeout);
  }, [saved]);

  function update<K extends keyof KDSSettingsState>(
    key: K,
    value: KDSSettingsState[K],
  ) {
    setSettings((current) => ({ ...current, [key]: value }));
    setSaved(true);
  }

  return { settings, update, saved };
}
