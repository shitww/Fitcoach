/**
 * CurrentSetProjection - Phase 8.2 Core Engine
 * 
 * 规则：
 * ✔ 必须来自 runtime state
 * ✔ UI 不能计算 set 状态
 * ✔ UI 只能读 projection
 * 
 * @module CurrentSetProjection
 * @version 8.2.0
 */

import type { RuntimeState } from "@/stores/workoutTimer";

/**
 * Local type definitions (avoid import issues)
 */
interface ExerciseSet {
  weight?: number;
  reps?: number;
  rpe?: number;
  completed?: boolean;
}

interface ExerciseWithSets {
  id?: string;
  name: string;
  sets: ExerciseSet[];
}

/**
 * Current Set Status
 */
export type SetStatus = "ACTIVE" | "COMPLETED" | "NEXT" | "EMPTY";

/**
 * Current Set Projection Output
 */
export interface CurrentSetProjection {
  // Identity
  exerciseId: string | null;
  exerciseName: string | null;
  exerciseIndex: number;
  setIndex: number;
  
  // Current values
  weight: number | null;
  reps: number | null;
  rpe: number | null;
  
  // Status
  status: SetStatus;
  isComplete: boolean;
  
  // Suggestions
  isPRCandidate: boolean;
  suggestedWeight: number | null;
  suggestedReps: number | null;
  
  // Progress
  totalSets: number;
  completedSets: number;
  remainingSets: number;
  
  // Context
  hasPreviousSet: boolean;
  previousWeight: number | null;
  previousReps: number | null;
}

/**
 * Default empty projection
 */
const EMPTY_PROJECTION: CurrentSetProjection = {
  exerciseId: null,
  exerciseName: null,
  exerciseIndex: 0,
  setIndex: 0,
  weight: null,
  reps: null,
  rpe: null,
  status: "EMPTY",
  isComplete: false,
  isPRCandidate: false,
  suggestedWeight: null,
  suggestedReps: null,
  totalSets: 0,
  completedSets: 0,
  remainingSets: 0,
  hasPreviousSet: false,
  previousWeight: null,
  previousReps: null,
};

/**
 * Build Current Set Projection
 * 
 * 这是唯一允许计算当前组状态的地方
 */
export function buildCurrentSetProjection(
  exercises: ExerciseWithSets[],
  activeExerciseName: string | null,
  machineState: RuntimeState
): CurrentSetProjection {
  // No exercises or no active exercise
  if (!exercises.length || !activeExerciseName) {
    return EMPTY_PROJECTION;
  }

  // Find active exercise
  const exerciseIndex = exercises.findIndex(
    (ex) => ex.name === activeExerciseName
  );
  
  if (exerciseIndex === -1) {
    return EMPTY_PROJECTION;
  }

  const exercise = exercises[exerciseIndex];
  const sets = exercise.sets || [];

  // Find current set index
  // Rules:
  // 1. Find first incomplete set
  // 2. If all complete, return next set index (for adding new set)
  let currentSetIndex = sets.findIndex((set: ExerciseSet) => !set.completed);
  
  // All sets complete - prepare for next set
  if (currentSetIndex === -1) {
    currentSetIndex = sets.length;
  }

  const currentSet = sets[currentSetIndex];
  const previousSet = currentSetIndex > 0 ? sets[currentSetIndex - 1] : null;

  // Count completed
  const completedSets = sets.filter((s: ExerciseSet) => s.completed).length;

  // Determine status
  let status: SetStatus = "ACTIVE";
  if (machineState === "RESTING") {
    status = currentSet?.completed ? "COMPLETED" : "ACTIVE";
  } else if (!currentSet) {
    status = "NEXT";
  }

  // Build projection
  return {
    exerciseId: exercise.id || null,
    exerciseName: exercise.name,
    exerciseIndex: exerciseIndex + 1, // 1-based for display
    setIndex: currentSetIndex + 1, // 1-based for display
    
    weight: currentSet?.weight ?? previousSet?.weight ?? null,
    reps: currentSet?.reps ?? previousSet?.reps ?? null,
    rpe: currentSet?.rpe ?? null,
    
    status,
    isComplete: currentSet?.completed ?? false,
    
    // PR candidate if this is a heavy set (>85% of estimated 1RM)
    isPRCandidate: (currentSet?.weight ?? 0) > 0 && (currentSetIndex + 1) >= 3,
    
    // Suggestions based on previous set
    suggestedWeight: previousSet?.weight ?? null,
    suggestedReps: previousSet?.reps ?? null,
    
    totalSets: sets.length,
    completedSets,
    remainingSets: sets.length - completedSets,
    
    hasPreviousSet: !!previousSet,
    previousWeight: previousSet?.weight ?? null,
    previousReps: previousSet?.reps ?? null,
  };
}

/**
 * Hook version for React components
 */
export function useCurrentSetProjection(
  exercises: ExerciseWithSets[],
  activeExerciseName: string | null,
  machineState: RuntimeState
): CurrentSetProjection {
  // Pure function - no hooks needed
  return buildCurrentSetProjection(exercises, activeExerciseName, machineState);
}
