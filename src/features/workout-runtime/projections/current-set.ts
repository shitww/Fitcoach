/**
 * CurrentSetProjection
 *
 * Governance: Pure Function - Runtime State → Readonly ViewModel
 * No setState, no network, no localStorage, no mutation
 */

import type { SessionExercise, SessionSet } from "@/stores/workoutSession";

export interface CurrentSetViewModel {
  readonly currentSet: {
    readonly setIndex: number;
    readonly setNumber: number;
    readonly weight: number;
    readonly reps: number;
    readonly isCompleted: boolean;
    readonly isWarmup: boolean;
  } | null;
  readonly previousSet: {
    readonly weight: number;
    readonly reps: number;
  } | null;
  readonly prStatus: {
    readonly isPR: boolean;
    readonly prType: "weight" | "reps" | "volume" | null;
  };
  readonly suggestedWeight: number | null;
  readonly suggestedReps: number | null;
  readonly targetRange: {
    readonly minWeight: number;
    readonly maxWeight: number;
    readonly minReps: number;
    readonly maxReps: number;
  } | null;
}

/**
 * Pure Function: Calculate current set context from runtime state
 */
export function useCurrentSetProjection(
  exercises: SessionExercise[],
  activeExerciseName: string | null,
  currentInputs: {
    weight: string;
    reps: string;
    rir: string;
    isBodyweight: boolean;
  }
): CurrentSetViewModel {
  // No active exercise
  if (!activeExerciseName) {
    return {
      currentSet: null,
      previousSet: null,
      prStatus: { isPR: false, prType: null },
      suggestedWeight: null,
      suggestedReps: null,
      targetRange: null,
    };
  }

  const exercise = exercises.find((ex) => ex.name === activeExerciseName);

  if (!exercise) {
    return {
      currentSet: null,
      previousSet: null,
      prStatus: { isPR: false, prType: null },
      suggestedWeight: null,
      suggestedReps: null,
      targetRange: null,
    };
  }

  // Find first incomplete non-warmup set
  const workSets = exercise.sets.filter((s) => !s.isWarmup);
  const currentSetIndex = workSets.findIndex((s) => !s.completed);
  const currentSet =
    currentSetIndex >= 0 ? workSets[currentSetIndex] : null;

  // Previous set (for reference)
  const previousSet =
    currentSetIndex > 0
      ? {
          weight: workSets[currentSetIndex - 1].weight,
          reps: workSets[currentSetIndex - 1].reps,
        }
      : exercise.sets.filter((s) => s.completed && !s.isWarmup).length > 0
        ? (() => {
            const lastCompleted = exercise.sets
              .filter((s) => s.completed && !s.isWarmup)
              .pop();
            return lastCompleted
              ? {
                  weight: lastCompleted.weight,
                  reps: lastCompleted.reps,
                }
              : null;
          })()
        : null;

  // PR detection placeholder (requires historical data from Persistence)
  const prStatus = {
    isPR: false,
    prType: null as "weight" | "reps" | "volume" | null,
  };

  // Suggestions based on previous set
  const suggestedWeight = previousSet ? previousSet.weight : null;
  const suggestedReps = previousSet ? previousSet.reps : null;

  // Target range (simplified - can be enhanced with historical data)
  const targetRange = previousSet
    ? {
        minWeight: Math.round(previousSet.weight * 0.9),
        maxWeight: Math.round(previousSet.weight * 1.1),
        minReps: Math.max(previousSet.reps - 2, 1),
        maxReps: previousSet.reps + 2,
      }
    : null;

  return {
    currentSet: currentSet
      ? {
          setIndex: currentSetIndex,
          setNumber: currentSetIndex + 1,
          weight: parseFloat(currentInputs.weight) || 0,
          reps: parseInt(currentInputs.reps) || 0,
          isCompleted: currentSet.completed,
          isWarmup: currentSet.isWarmup ?? false,
        }
      : null,
    previousSet,
    prStatus,
    suggestedWeight,
    suggestedReps,
    targetRange,
  };
}
