/**
 * Workout Runtime Core Module
 *
 * The next-generation training runtime architecture.
 *
 * Architecture: Command → Runtime → Projection → UI
 *
 * @module workout-runtime
 */

// =============================================================================
// Types (Ready - Phase 1 Complete)
// =============================================================================

export type {
  // Domain Types
  WorkoutRuntimeStatus,
  ExerciseRuntimeStatus,
  SetRuntime,
  ExerciseRuntime,
  WorkoutRuntimeState,
  VolumeMetrics,
  ExerciseProgress,
  SessionProgress,

  // Command Types
  WorkoutCommand,
  CommandResult,
  CommandHandler,
  StartSessionCommand,
  PauseSessionCommand,
  ResumeSessionCommand,
  CompleteSessionCommand,
  LogSetCommand,
  CompleteSetCommand,
  StartRestCommand,
  SkipRestCommand,
  AddExerciseCommand,
  ActivateExerciseCommand,

  // Projection Types
  CurrentSetProjection,
  CurrentExerciseProjection,
  RestProjection,
  WorkoutProgressProjection,
  NextExerciseProjection,
  ExerciseListItemProjection,
  ExerciseSetsProjection,

  // State Types
  WorkoutRuntimeStore,
  StoreConfig,
  StoreInitOptions,
} from "./types";

// =============================================================================
// Type Guards (Ready - Phase 1 Complete)
// =============================================================================

export {
  isSetRuntime,
  isExerciseRuntime,
  isWorkoutRuntimeState,
  isLogSetCommand,
  isCompleteSetCommand,
  isStartRestCommand,
  isStartSessionCommand,
} from "./types";

// =============================================================================
// Domain (Placeholder - Phase 2)
// =============================================================================

// export * from "./domain";  // TODO: Phase 2 - Implement domain logic

// =============================================================================
// Commands (Placeholder - Phase 2)
// =============================================================================

// export * from "./commands";  // TODO: Phase 2 - Implement command handlers

// =============================================================================
// State (Placeholder - Phase 3)
// =============================================================================

// export * from "./state";  // TODO: Phase 3 - Implement runtime store

// =============================================================================
// Projections (Placeholder - Phase 4)
// =============================================================================

// export * from "./projections";  // TODO: Phase 4 - Implement projections

// =============================================================================
// Selectors (Placeholder - Phase 4)
// =============================================================================

// export * from "./selectors";  // TODO: Phase 4 - Implement selectors

// =============================================================================
// Module Info
// =============================================================================

export const MODULE_VERSION = "1.0.0-phase1" as const;
export const MODULE_PHASE = "PHASE_1_TYPES_COMPLETE" as const;
