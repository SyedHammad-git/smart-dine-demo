"use client";

import { useEffect, useState } from "react";
import type { ConnectionState } from "./types";

/**
 * Stand-in for the existing realtime connection hook. Replace the
 * internals with whatever this KDS already uses to track its
 * WebSocket/polling status — the return shape (state, lastUpdated,
 * reconnect) is what the header and settings page depend on.
 */
export function useConnectionState() {
  const [state] = useState<ConnectionState>("connected");
  const [lastUpdated, setLastUpdated] = useState(0);

  useEffect(() => {
    if (state !== "connected") return;
    const initialUpdate = window.setTimeout(() => setLastUpdated(Date.now()), 0);
    const timer = window.setInterval(() => setLastUpdated(Date.now()), 15000);
    return () => {
      window.clearTimeout(initialUpdate);
      window.clearInterval(timer);
    };
  }, [state]);

  function reconnect() {
    setLastUpdated(Date.now());
  }

  return { state, lastUpdated, reconnect };
}
