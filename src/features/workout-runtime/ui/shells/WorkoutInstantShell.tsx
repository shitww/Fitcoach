"use client";

import { type ReactNode } from "react";

interface WorkoutInstantShellProps {
  children: ReactNode;
}

/**
 * WorkoutInstantShell — SSR-renderable stable skeleton.
 *
 * Principles:
 * - No business hooks
 * - No store subscriptions
 * - No fetch
 * - No complex state
 * - Theme-aware: uses semantic tokens, no hardcoded dark colors
 *
 * It is only: stable骨架 + page space structure.
 * Guaranteed to render immediately without blank flashes.
 */
export default function WorkoutInstantShell({ children }: WorkoutInstantShellProps) {
  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden" style={{ zIndex: 1 }}>
      {/* Ambient background gradient — theme-aware via semantic tokens */}
      <div
        className="fixed inset-0 -z-10 rvl-ambient-neutral"
      />

      {/* Header skeleton */}
      <div className="shrink-0 px-5 pt-5 pb-3 safe-top">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl animate-pulse"
              style={{ background: "var(--rvl-surface-2)", border: "1px solid var(--rvl-border-subtle)" }}
            />
            <div className="space-y-1.5">
              <div
                className="h-4 w-24 rounded-md animate-pulse"
                style={{ background: "var(--rvl-surface-2)" }}
              />
              <div
                className="h-3 w-16 rounded-md animate-pulse"
                style={{ background: "var(--rvl-surface-1)" }}
              />
            </div>
          </div>
          <div
            className="h-8 w-16 rounded-lg animate-pulse"
            style={{ background: "var(--rvl-surface-2)" }}
          />
        </div>
      </div>

      {/* Content area — children hydrate here */}
      <div className="flex-1 overflow-y-auto no-scrollbar relative">
        {children}
      </div>

      {/* Bottom dock skeleton — glass surface, theme-aware */}
      <div
        className="shrink-0 px-5 pt-3 pb-5 safe-bottom runtime-dock"
        style={{
          background: "linear-gradient(to top, rgb(var(--background) / 0.95) 0%, rgb(var(--background) / 0.7) 60%, transparent 100%)",
        }}
      >
        <div
          className="h-14 w-full rounded-2xl animate-pulse"
          style={{ background: "var(--rvl-surface-2)", border: "1px solid var(--rvl-border-subtle)" }}
        />
      </div>
    </div>
  );
}
