"use client";

import { useMemo } from "react";
import { useSessionContext } from "../domain/sessionContextEngine";

export type RestPhase = "idle" | "normal" | "warning" | "overtime";

export interface RestTimerProjection {
  secondsRemaining: number;
  phase: RestPhase;
  formatted: string;
  progress: number; // 0..1
}

function fmt(secs: number): string {
  const m = Math.floor(Math.max(0, secs) / 60);
  const s = Math.max(0, secs) % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * DEPRECATED: Use useSessionContext() directly
 * This hook is now a thin wrapper for backward compatibility
 */
export function useRestTimerProjection(durationTotal: number = 90): RestTimerProjection {
  const { rest } = useSessionContext();
  const secondsRemaining = rest.remainingTime.seconds;
  // Rest is active if there are remaining seconds
  const isRestActive = secondsRemaining > 0;

  return useMemo(() => {
    const secs = Math.max(0, secondsRemaining);
    let phase: RestPhase = "idle";
    if (isRestActive) {
      if (secs <= 0) phase = "overtime";
      else if (secs <= 10) phase = "warning";
      else phase = "normal";
    }

    const total = durationTotal > 0 ? durationTotal : 90;
    const progress = isRestActive ? Math.min(1, secs / total) : 1;

    return {
      secondsRemaining: secs,
      phase,
      formatted: fmt(secs),
      progress,
    };
  }, [secondsRemaining, isRestActive, durationTotal]);
}
