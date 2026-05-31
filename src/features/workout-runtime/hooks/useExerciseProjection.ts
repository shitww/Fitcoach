"use client";

/**
 * DEPRECATED: Use direct store selectors instead
 * This file is kept for backward compatibility during migration.
 */

import { useWorkoutSession } from "@/stores/workoutSession";
import type { SessionSet } from "@/stores/workoutSession";

export interface ExerciseProjection {
  name: string;
  sets: SessionSet[];
  totalVolume: number;
  completedSets: number;
  currentSetNumber: number;
  isActive: boolean;
}

/**
 * @deprecated Use direct store selectors instead
 */
export function useExerciseProjection(exerciseName: string): ExerciseProjection {
  // LAYER 4 FIX: Direct store subscription instead of SessionContext
  const exercises = useWorkoutSession((s) => s.exercises);
  const activeExerciseName = useWorkoutSession((s) => s.activeExerciseName);

  const exercise = exercises.find((e: {name: string}) => e.name === exerciseName);
  const sets = exercise?.sets ?? [];
  const completedSets = sets.filter((s: SessionSet) => s.completed).length;
  const totalVolume = sets.reduce((sum: number, s: SessionSet) => sum + (s.weight * s.reps), 0);

  return {
    name: exerciseName,
    sets,
    totalVolume,
    completedSets,
    currentSetNumber: completedSets + 1,
    isActive: activeExerciseName === exerciseName,
  };
}

/**
 * @deprecated Use useWorkoutSession((s) => s.activeExerciseName) instead
 */
export function useActiveExerciseProjection(): ExerciseProjection {
  const activeName = useWorkoutSession((s) => s.activeExerciseName);
  return useExerciseProjection(activeName);
}

/**
 * @deprecated Use useWorkoutSession((s) => s.exercises) instead
 */
export function useAllExercisesProjection() {
  return useWorkoutSession((s) => s.exercises);
}

/**
 * @deprecated Use direct store access instead
 */
export function useSetProjection(exerciseName: string, setIndex: number): SessionSet | undefined {
  const exercises = useWorkoutSession((s) => s.exercises);
  const exercise = exercises.find((e: {name: string}) => e.name === exerciseName);
  return exercise?.sets[setIndex];
}
