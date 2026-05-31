/**
 * Next Action Panel
 *
 * Shows statistically likely next exercises based on:
 * 1. Historical sequence patterns
 * 2. Same muscle group exercises
 *
 * This is statistical data, NOT recommendations.
 *
 * @module NextActionPanel
 */

import { memo, useMemo } from "react";
import { useLikelyNextExercises } from "../../domain/exerciseSequenceEngine";
import { useSessionContext } from "../../domain/sessionContextEngine";

const NextActionPanel = memo(function NextActionPanel({
  onSelectExercise,
}: {
  onSelectExercise: (exerciseName: string) => void;
}) {
  // ───────────────────────────────────────────────────────────────────────────
  // 100% Context Consumer - NO direct store access
  // All data from SessionContext
  // ───────────────────────────────────────────────────────────────────────────
  const context = useSessionContext();

  // Get exercise names from context (pre-computed)
  const existingNames = useMemo(
    () => context.exercises.map((e) => e.name),
    [context.exercises]
  );

  // Get likely next exercises based on current exercise
  const likelyNext = useLikelyNextExercises(
    context.activeExercise,
    context.muscleGroup,
    existingNames
  );

  // Don't show if no suggestions
  if (likelyNext.length === 0) {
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
        className="text-xs font-medium mb-2"
        style={{ color: "var(--rvl-text-low)" }}
      >
        历史高频后续动作
      </div>

      {/* Statistical suggestions */}
      <div className="space-y-1.5">
        {likelyNext.map((exercise) => (
          <button
            key={exercise.name}
            onClick={() => onSelectExercise(exercise.name)}
            className="w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors hover:opacity-90"
            style={{
              background: "var(--rvl-surface-2)",
            }}
          >
            <span
              className="text-sm font-medium"
              style={{ color: "var(--rvl-text-high)" }}
            >
              {exercise.name}
            </span>
            <div className="flex items-center gap-2">
              {/* Frequency indicator */}
              <span
                className="text-xs px-1.5 py-0.5 rounded"
                style={{
                  background: "var(--rvl-surface-3)",
                  color: "var(--rvl-text-med)",
                }}
              >
                {exercise.frequency} 次
              </span>
              {/* Confidence bar */}
              <div
                className="w-8 h-1 rounded-full overflow-hidden"
                style={{ background: "var(--rvl-surface-3)" }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.round(exercise.confidence * 100)}%`,
                    background: "var(--rvl-accent)",
                  }}
                />
              </div>
            </div>
          </button>
        ))}

      </div>
    </div>
  );
});

export default NextActionPanel;
