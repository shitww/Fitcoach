/**
 * RestProjection
 *
 * Governance: Pure Function - Runtime State → Readonly ViewModel
 * No setState, no network, no localStorage, no mutation
 */

import type { SessionExercise } from "@/stores/workoutSession";
import type { RestTimer } from "@/stores/workoutTimer";

export interface RestViewModel {
  readonly remainingTime: {
    readonly seconds: number;
    readonly formatted: string;
  };
  readonly restProgress: {
    readonly percentage: number;
    readonly isLowTime: boolean;
    readonly isCriticalTime: boolean;
  };
  readonly nextSet: {
    readonly setNumber: number;
    readonly suggestedWeight: number | null;
    readonly suggestedReps: number | null;
  } | null;
  readonly nextExercise: {
    readonly id: string | null;
    readonly name: string | null;
    readonly isTransition: boolean;
  };
}

/**
 * Pure Function: Calculate rest context from runtime state
 */
export function useRestProjection(
  restTimer: RestTimer,
  exercises: SessionExercise[],
  activeExerciseName: string | null,
  now: number
): RestViewModel {
  // Calculate remaining seconds
  const remainingSeconds =
    restTimer.phase === "running" && restTimer.endAt
      ? Math.max(0, Math.ceil((restTimer.endAt - now) / 1000))
      : 0;

  // Format remaining time
  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const formatted = `${mins}:${String(secs).padStart(2, "0")}`;

  // Calculate progress percentage
  const percentage =
    restTimer.phase === "running" && restTimer.duration > 0
      ? Math.round(
          ((restTimer.duration - remainingSeconds) / restTimer.duration) *
            100
        )
      : 0;

  // Low time warnings
  const isLowTime = remainingSeconds <= 10 && remainingSeconds > 0;
  const isCriticalTime = remainingSeconds <= 5 && remainingSeconds > 0;

  // Next set information
  let nextSet: RestViewModel["nextSet"] = null;
  if (activeExerciseName) {
    const exercise = exercises.find((ex) => ex.name === activeExerciseName);
    if (exercise) {
      const completedSets = exercise.sets.filter(
        (s) => s.completed && !s.isWarmup
      ).length;
      const lastSet = exercise.sets
        .filter((s) => s.completed && !s.isWarmup)
        .pop();

      nextSet = {
        setNumber: completedSets + 1,
        suggestedWeight: lastSet ? lastSet.weight : null,
        suggestedReps: lastSet ? lastSet.reps : null,
      };
    }
  }

  // Next exercise information
  let nextExercise: RestViewModel["nextExercise"] = {
    id: null,
    name: null,
    isTransition: false,
  };

  if (activeExerciseName && exercises.length > 0) {
    const currentIndex = exercises.findIndex(
      (ex) => ex.name === activeExerciseName
    );
    const nextEx = exercises[currentIndex + 1];

    if (nextEx) {
      nextExercise = {
        id: nextEx.id,
        name: nextEx.name,
        isTransition: true,
      };
    }
  }

  return {
    remainingTime: {
      seconds: remainingSeconds,
      formatted,
    },
    restProgress: {
      percentage,
      isLowTime,
      isCriticalTime,
    },
    nextSet,
    nextExercise,
  };
}
