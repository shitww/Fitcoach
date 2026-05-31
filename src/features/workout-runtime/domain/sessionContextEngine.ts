/**
 * Session Context Engine V4 - Phase HOTFIX-RUNTIME-API-SYNC
 *
 * Role: Contract-Based Projection Aggregator
 * - Returns ONLY SessionContextContract fields
 * - NO additional fields allowed
 * - NO helper methods in context
 * - UI must use primitive selectors only
 *
 * Architecture: Runtime Store → Projection Layer → Contract → UI
 *
 * @module sessionContextEngine
 * @version 7.5.1-hotfix
 */

import { useMemo } from "react";
import { useWorkoutSession } from "@/stores/workoutSession";
import { useWorkoutTimer } from "@/stores/workoutTimer";

// Projection Layer imports
import { useWorkoutProgressProjection } from "../projections/workout-progress";

// Contract import
import type {
  SessionContextContract,
  ExerciseContextItem,
} from "./SessionContextContract";

/**
 * Build unified session context from Projections
 * Phase 7.5: Returns ONLY Contract fields
 * INTERNAL USE ONLY - Not exported to UI
 */
function buildSessionContextInternal(): SessionContextContract {
  // ───────────────────────────────────────────────────────────────────────────
  // Get raw data from stores (ONLY HERE)
  // ───────────────────────────────────────────────────────────────────────────
  const exercises = useWorkoutSession.getState().exercises;
  const muscleGroup = useWorkoutSession.getState().activeMuscleGroup;
  const activeExercise = useWorkoutSession.getState().activeExerciseName;
  const trainingDuration = useWorkoutTimer.getState().trainingDuration;
  const machineState = useWorkoutTimer.getState().machineState;

  // ───────────────────────────────────────────────────────────────────────────
  // INVOKE PROJECTION LAYER - All calculations delegated
  // ───────────────────────────────────────────────────────────────────────────
  const progress = useWorkoutProgressProjection(
    exercises,
    trainingDuration,
    machineState
  );

  // Build exerciseContexts (Contract format)
  const exerciseContexts: ExerciseContextItem[] = exercises.map((ex, idx) => {
    const sets = ex.sets.length;
    const completedSets = ex.sets.filter((s) => s.completed).length;
    const volume = ex.sets.reduce(
      (sum, s) => sum + (s.weight || 0) * (s.reps || 0),
      0
    );
    return {
      name: ex.name,
      index: idx + 1,
      sets,
      completedSets,
      volume,
      isComplete: completedSets > 0 && completedSets >= sets,
      progressPct: sets > 0 ? Math.round((completedSets / sets) * 100) : 0,
    };
  });

  // ───────────────────────────────────────────────────────────────────────────
  // Return ONLY Contract fields
  // ───────────────────────────────────────────────────────────────────────────
  return {
    // Core State
    machineState,
    activeExercise,
    muscleGroup,

    // Exercise Counts
    exerciseCount: exercises.length,
    completedExerciseCount: progress.completedExercises,

    // Set & Volume Stats
    totalSets: progress.totalSets,
    totalVolume: progress.totalVolume,
    completedSets: progress.completedSets,

    // Time
    elapsedSeconds: progress.elapsedTime.seconds,

    // Exercise List
    exerciseContexts,

    // Raw Data
    exercises: exercises as { name: string; sets: unknown[] }[],
  };
}

/**
 * Hook version for React components
 * Phase HOTFIX: Contract-Compliant Only
 * 
 * ⚠️ CRITICAL: UI components MUST use this hook
 * - All data from SessionContextContract
 * - No additional fields
 * - No helper methods
 */
export function useSessionContext(): SessionContextContract {
  // ───────────────────────────────────────────────────────────────────────────
  // Subscribe to raw store data with PRIMITIVE SELECTORS ONLY
  // ───────────────────────────────────────────────────────────────────────────
  const exercises = useWorkoutSession((s) => s.exercises);
  const muscleGroup = useWorkoutSession((s) => s.activeMuscleGroup);
  const activeExercise = useWorkoutSession((s) => s.activeExerciseName);
  const trainingDuration = useWorkoutTimer((s) => s.trainingDuration);
  const machineState = useWorkoutTimer((s) => s.machineState);

  // ───────────────────────────────────────────────────────────────────────────
  // INVOKE PROJECTION LAYER
  // ───────────────────────────────────────────────────────────────────────────
  const progress = useMemo(
    () => useWorkoutProgressProjection(exercises, trainingDuration, machineState),
    [exercises, trainingDuration, machineState]
  );

  // Build exerciseContexts with stable memoization
  const exerciseContexts = useMemo<ExerciseContextItem[]>(
    () =>
      exercises.map((ex, idx) => {
        const sets = ex.sets.length;
        const completedSets = ex.sets.filter((s) => s.completed).length;
        const volume = ex.sets.reduce(
          (sum, s) => sum + (s.weight || 0) * (s.reps || 0),
          0
        );
        return {
          name: ex.name,
          index: idx + 1,
          sets,
          completedSets,
          volume,
          isComplete: completedSets > 0 && completedSets >= sets,
          progressPct: sets > 0 ? Math.round((completedSets / sets) * 100) : 0,
        };
      }),
    [exercises]
  );

  // ───────────────────────────────────────────────────────────────────────────
  // Return ONLY Contract fields (stable reference)
  // ───────────────────────────────────────────────────────────────────────────
  return useMemo<SessionContextContract>(
    () => ({
      // Core State
      machineState,
      activeExercise,
      muscleGroup,

      // Exercise Counts
      exerciseCount: exercises.length,
      completedExerciseCount: progress.completedExercises,

      // Set & Volume Stats
      totalSets: progress.totalSets,
      totalVolume: progress.totalVolume,
      completedSets: progress.completedSets,

      // Time
      elapsedSeconds: progress.elapsedTime.seconds,

      // Exercise List
      exerciseContexts,

      // Raw Data
      exercises: exercises as { name: string; sets: unknown[] }[],
    }),
    [
      machineState,
      activeExercise,
      muscleGroup,
      exercises,
      exerciseContexts,
      progress,
    ]
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Type re-export for compatibility
// ─────────────────────────────────────────────────────────────────────────────
export type { SessionContextContract };

// ─────────────────────────────────────────────────────────────────────────────
// Re-export SessionContextSelectors from Contract
// ─────────────────────────────────────────────────────────────────────────────
export { SessionContextSelectors } from "./SessionContextContract";
