/**
 * SessionContextContract - Phase 7.5 Stabilization
 *
 * ⚠️ CRITICAL: This is the ONLY stable contract between Runtime and UI
 * - UI can ONLY use fields defined in this interface
 * - No implicit fields allowed
 * - No derived computation in UI
 *
 * @module SessionContextContract
 * @version 7.5.0-stable
 */

import type { RuntimeState } from "@/stores/workoutTimer";

/**
 * Exercise Context within Session
 * Stable subset for UI consumption
 */
export interface ExerciseContextItem {
  name: string;
  index: number;
  sets: number;
  completedSets: number;
  volume: number;
  isComplete: boolean;
  progressPct: number;
}

/**
 * SessionContextContract - STABLE CONTRACT
 *
 * ✔ These fields are guaranteed stable
 * ✔ UI must ONLY use these fields
 * ✔ Any missing field must be added here first
 */
export interface SessionContextContract {
  // ───────────────────────────────────────────────────────────────────────────
  // Core State (from Runtime)
  // ───────────────────────────────────────────────────────────────────────────
  machineState: RuntimeState;
  activeExercise: string | null;
  muscleGroup: string | null;

  // ───────────────────────────────────────────────────────────────────────────
  // Exercise Counts
  // ───────────────────────────────────────────────────────────────────────────
  exerciseCount: number;
  completedExerciseCount: number;

  // ───────────────────────────────────────────────────────────────────────────
  // Set & Volume Stats
  // ───────────────────────────────────────────────────────────────────────────
  totalSets: number;
  totalVolume: number;
  completedSets: number;

  // ───────────────────────────────────────────────────────────────────────────
  // Time
  // ───────────────────────────────────────────────────────────────────────────
  elapsedSeconds: number;

  // ───────────────────────────────────────────────────────────────────────────
  // Exercise List (stable reference)
  // ───────────────────────────────────────────────────────────────────────────
  exerciseContexts: ExerciseContextItem[];

  // ───────────────────────────────────────────────────────────────────────────
  // Raw Data (for advanced components)
  // ───────────────────────────────────────────────────────────────────────────
  exercises: { name: string; sets: unknown[] }[];
}

/**
 * Primitive Selectors - Stable Selectors Only
 *
 * ✔ These selectors return primitives (no objects)
 * ✔ Safe for React dependency arrays
 * ✔ No identity instability
 */
export const SessionContextSelectors = {
  // Primitive selectors
  machineState: (s: SessionContextContract) => s.machineState,
  activeExercise: (s: SessionContextContract) => s.activeExercise,
  muscleGroup: (s: SessionContextContract) => s.muscleGroup,
  exerciseCount: (s: SessionContextContract) => s.exerciseCount,
  completedExerciseCount: (s: SessionContextContract) => s.completedExerciseCount,
  totalSets: (s: SessionContextContract) => s.totalSets,
  totalVolume: (s: SessionContextContract) => s.totalVolume,
  completedSets: (s: SessionContextContract) => s.completedSets,
  elapsedSeconds: (s: SessionContextContract) => s.elapsedSeconds,
  hasExercises: (s: SessionContextContract) => s.exerciseCount > 0,
  isActive: (s: SessionContextContract) => s.machineState === "ACTIVE",
  isResting: (s: SessionContextContract) => s.machineState === "RESTING",
  isPaused: (s: SessionContextContract) => s.machineState === "PAUSED",
  isIdle: (s: SessionContextContract) => s.machineState === "IDLE",
  isCompleted: (s: SessionContextContract) => s.machineState === "COMPLETED",
} as const;

/**
 * Type guard for SessionContextContract
 */
export function isSessionContextContract(
  value: unknown
): value is SessionContextContract {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.machineState === "string" &&
    typeof v.exerciseCount === "number" &&
    typeof v.totalSets === "number" &&
    typeof v.elapsedSeconds === "number" &&
    Array.isArray(v.exerciseContexts)
  );
}
