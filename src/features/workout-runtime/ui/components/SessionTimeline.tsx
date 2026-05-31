/**
 * Session Timeline
 *
 * Visualizes the training session progression.
 * Pure context consumer - NO store access, NO self-computation.
 *
 * @module SessionTimeline
 */

import { memo } from "react";
import { useSessionContext } from "../../domain/sessionContextEngine";

const SessionTimeline = memo(function SessionTimeline() {
  // ───────────────────────────────────────────────────────────────────────────
  // ONLY use SessionContext - NO direct store access
  // All data pre-computed by SessionContext
  // ───────────────────────────────────────────────────────────────────────────
  const context = useSessionContext();
  const { exerciseContexts, activeExercise, totalExercises } = context;

  // Timeline is pure display - no computation
  const entries = exerciseContexts;

  if (entries.length === 0) {
    return null;
  }

  return (
    <div
      className="rounded-xl p-3"
      style={{
        background: "var(--rvl-surface-1)",
        border: "1px solid var(--rvl-border-subtle)",
      }}
    >
      {/* Header */}
      <div
        className="text-xs font-medium mb-3"
        style={{ color: "var(--rvl-text-low)" }}
      >
        训练进程 ({entries.length} 个动作)
      </div>

      {/* Timeline */}
      <div className="space-y-2">
        {entries.map((entry) => {
          const isActive = entry.name === activeExercise;
          // Use pre-computed isComplete from SessionContext
          const isCompleted = entry.isComplete;

          return (
            <div
              key={entry.name}
              className="flex items-center gap-3"
            >
              {/* Index / Status */}
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium"
                style={{
                  background: isActive
                    ? "var(--rvl-accent)"
                    : isCompleted
                    ? "var(--rvl-success, #22c55e)"
                    : "var(--rvl-surface-3)",
                  color: isActive || isCompleted ? "white" : "var(--rvl-text-med)",
                }}
              >
                {entry.index}
              </div>

              {/* Exercise name */}
              <div className="flex-1">
                <div
                  className="text-sm font-medium"
                  style={{
                    color: isActive
                      ? "var(--rvl-accent)"
                      : "var(--rvl-text-high)",
                  }}
                >
                  {entry.name}
                </div>
              </div>

              {/* Sets indicator */}
              <div
                className="text-xs"
                style={{ color: "var(--rvl-text-low)" }}
              >
                {entry.completedSets}/{entry.sets} 组
              </div>

              {/* Progress bar */}
              <div
                className="w-16 h-1.5 rounded-full overflow-hidden"
                style={{ background: "var(--rvl-surface-3)" }}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${entry.progressPct}%`,
                    background: isCompleted
                      ? "var(--rvl-success, #22c55e)"
                      : "var(--rvl-accent)",
                  }}
                />
              </div>

              {/* Volume (mini) */}
              {entry.volume > 0 && (
                <div
                  className="text-xs w-12 text-right"
                  style={{ color: "var(--rvl-text-low)" }}
                >
                  {Math.floor(entry.volume / 1000)}k
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default SessionTimeline;
