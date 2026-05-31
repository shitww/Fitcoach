/**
 * NextExerciseProjection
 *
 * Governance: Pure Function - Runtime State → Readonly ViewModel
 * No setState, no network, no localStorage, no mutation
 */

import type { SessionExercise } from "@/stores/workoutSession";

export interface NextExerciseViewModel {
  readonly nextExercise: {
    readonly id: string | null;
    readonly name: string | null;
    readonly muscleGroup: string | null;
    readonly isReady: boolean;
  };
  readonly followingExercise: {
    readonly id: string | null;
    readonly name: string | null;
  };
  readonly transitionReady: boolean;
  readonly recommendedExercises: ReadonlyArray<{
    readonly id: string;
    readonly name: string;
    readonly reason: string;
  }>;
}

/**
 * Pure Function: Calculate next exercise context from runtime state
 */
export function useNextExerciseProjection(
  exercises: SessionExercise[],
  activeExerciseName: string | null,
  muscleGroup: string | null,
  _exerciseHistory?: unknown // Reserved for future hydration
): NextExerciseViewModel {
  // No exercises
  if (exercises.length === 0) {
    return {
      nextExercise: {
        id: null,
        name: null,
        muscleGroup: null,
        isReady: false,
      },
      followingExercise: {
        id: null,
        name: null,
      },
      transitionReady: false,
      recommendedExercises: [],
    };
  }

  // Find current position
  const currentIndex = activeExerciseName
    ? exercises.findIndex((ex) => ex.name === activeExerciseName)
    : -1;

  // Next exercise (first if no active, or next in sequence)
  let nextIndex: number;
  if (currentIndex === -1) {
    // No active exercise - suggest first
    nextIndex = 0;
  } else {
    // Suggest next after current
    nextIndex = currentIndex + 1;
  }

  const nextEx = nextIndex < exercises.length ? exercises[nextIndex] : null;
  const followingEx =
    nextIndex + 1 < exercises.length ? exercises[nextIndex + 1] : null;

  // Determine if transition is ready
  const currentExercise =
    currentIndex >= 0 ? exercises[currentIndex] : null;
  const transitionReady = currentExercise
    ? currentExercise.sets.some((s) => s.completed && !s.isWarmup)
    : true; // Ready if no current exercise

  // Basic recommendations (same muscle group, not in current list)
  const recommendedExercises: NextExerciseViewModel["recommendedExercises"] =
    [];

  return {
    nextExercise: {
      id: nextEx?.id ?? null,
      name: nextEx?.name ?? null,
      muscleGroup: muscleGroup,
      isReady: nextEx !== null,
    },
    followingExercise: {
      id: followingEx?.id ?? null,
      name: followingEx?.name ?? null,
    },
    transitionReady,
    recommendedExercises,
  };
}
