/**
 * WorkoutProgressProjection
 *
 * Governance: Pure Function - Runtime State → Readonly ViewModel
 * No setState, no network, no localStorage, no mutation
 */

import type { SessionExercise } from "@/stores/workoutSession";
import type { RuntimeState } from "@/stores/workoutTimer";

export interface WorkoutProgressViewModel {
  readonly progressPercentage: number;
  readonly totalVolume: number;
  readonly completedSets: number;
  readonly totalSets: number;
  readonly completedExercises: number;
  readonly totalExercises: number;
  readonly elapsedTime: {
    readonly seconds: number;
    readonly formatted: string;
  };
  readonly sessionStage: "START" | "EARLY" | "MID" | "LATE" | "COMPLETE";
}

/**
 * Pure Function: Calculate workout progress from runtime state
 */
export function useWorkoutProgressProjection(
  exercises: SessionExercise[],
  elapsedSeconds: number,
  machineState: RuntimeState
): WorkoutProgressViewModel {
  // Total sets calculation
  const totalSets = exercises.reduce((sum, ex) => sum + ex.sets.length, 0);

  // Completed sets calculation
  const completedSets = exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed && !s.isWarmup).length,
    0
  );

  // Total volume calculation (weight * reps)
  const totalVolume = exercises.reduce((vol, ex) => {
    const exerciseVolume = ex.sets.reduce((setVol, set) => {
      if (!set.completed || set.isWarmup || set.isBodyweight) return setVol;
      return setVol + set.weight * set.reps;
    }, 0);
    return vol + exerciseVolume;
  }, 0);

  // Completed exercises (has at least one completed set)
  const completedExercises = exercises.filter((ex) =>
    ex.sets.some((s) => s.completed && !s.isWarmup)
  ).length;

  // Progress percentage
  const progressPercentage =
    totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0;

  // Session stage based on elapsed time
  const elapsedMins = Math.floor(elapsedSeconds / 60);
  let sessionStage: WorkoutProgressViewModel["sessionStage"];
  if (machineState === "COMPLETED") {
    sessionStage = "COMPLETE";
  } else if (elapsedMins < 10) {
    sessionStage = "START";
  } else if (elapsedMins < 30) {
    sessionStage = "EARLY";
  } else if (elapsedMins < 60) {
    sessionStage = "MID";
  } else {
    sessionStage = "LATE";
  }

  // Format elapsed time
  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;

  return {
    progressPercentage,
    totalVolume,
    completedSets,
    totalSets,
    completedExercises,
    totalExercises: exercises.length,
    elapsedTime: {
      seconds: elapsedSeconds,
      formatted: `${mins}:${String(secs).padStart(2, "0")}`,
    },
    sessionStage,
  };
}
