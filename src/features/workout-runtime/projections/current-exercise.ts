/**
 * CurrentExerciseProjection
 *
 * Governance: Pure Function - Runtime State → Readonly ViewModel
 * No setState, no network, no localStorage, no mutation
 */

import type { SessionExercise, SessionSet } from "@/stores/workoutSession";

export interface CurrentExerciseViewModel {
  readonly exerciseId: string | null;
  readonly exerciseName: string | null;
  readonly exerciseStatus: "pending" | "active" | "completed" | "skipped";
  readonly exerciseVolume: number;
  readonly exerciseProgress: {
    readonly completedSets: number;
    readonly totalSets: number;
    readonly percentage: number;
  };
  readonly exerciseContext: {
    readonly order: number;
    readonly isFirst: boolean;
    readonly isLast: boolean;
  } | null;
  readonly lastSessionData: {
    readonly date: string;
    readonly bestSet: { weight: number; reps: number } | null;
    readonly totalVolume: number;
  } | null;
}

/**
 * Pure Function: Calculate current exercise context from runtime state
 */
export function useCurrentExerciseProjection(
  exercises: SessionExercise[],
  activeExerciseName: string | null,
  _lastSessionData?: unknown // Reserved for future hydration from Persistence Layer
): CurrentExerciseViewModel {
  // No active exercise
  if (!activeExerciseName) {
    return {
      exerciseId: null,
      exerciseName: null,
      exerciseStatus: "pending",
      exerciseVolume: 0,
      exerciseProgress: { completedSets: 0, totalSets: 0, percentage: 0 },
      exerciseContext: null,
      lastSessionData: null,
    };
  }

  // Find current exercise
  const currentIndex = exercises.findIndex(
    (ex) => ex.name === activeExerciseName
  );
  const currentExercise =
    currentIndex >= 0 ? exercises[currentIndex] : null;

  if (!currentExercise) {
    return {
      exerciseId: null,
      exerciseName: activeExerciseName,
      exerciseStatus: "pending",
      exerciseVolume: 0,
      exerciseProgress: { completedSets: 0, totalSets: 0, percentage: 0 },
      exerciseContext: null,
      lastSessionData: null,
    };
  }

  // Calculate exercise volume
  const exerciseVolume = currentExercise.sets.reduce((vol, set) => {
    if (!set.completed || set.isWarmup || set.isBodyweight) return vol;
    return vol + set.weight * set.reps;
  }, 0);

  // Calculate progress
  const completedSets = currentExercise.sets.filter(
    (s) => s.completed && !s.isWarmup
  ).length;
  const totalSets = currentExercise.sets.filter((s) => !s.isWarmup).length;
  const percentage =
    totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0;

  // Determine status
  let exerciseStatus: CurrentExerciseViewModel["exerciseStatus"];
  if (completedSets === 0) {
    exerciseStatus = "active";
  } else if (completedSets >= totalSets && totalSets > 0) {
    exerciseStatus = "completed";
  } else {
    exerciseStatus = "active";
  }

  return {
    exerciseId: currentExercise.id,
    exerciseName: currentExercise.name,
    exerciseStatus,
    exerciseVolume,
    exerciseProgress: {
      completedSets,
      totalSets,
      percentage,
    },
    exerciseContext: {
      order: currentIndex + 1,
      isFirst: currentIndex === 0,
      isLast: currentIndex === exercises.length - 1,
    },
    lastSessionData: null, // Hydrated from Persistence Layer
  };
}
