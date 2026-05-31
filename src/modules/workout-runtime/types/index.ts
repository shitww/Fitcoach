/**
 * Workout Runtime Types - Public API
 *
 * This file exports all types for the Workout Runtime module.
 * Consumers should import from this file, not from individual type files.
 */

// =============================================================================
// Domain Types
// =============================================================================

export type {
  // Enums
  WorkoutRuntimeStatus,
  ExerciseRuntimeStatus,
  SetCompletionStatus,

  // Core Models
  SetRuntime,
  ExerciseRuntime,
  WorkoutRuntimeState,

  // Value Objects
  VolumeMetrics,
  ExerciseProgress,
  SessionProgress,

  // Events
  DomainEventType,
  DomainEvent,
} from "./domain";

export {
  // Type Guards
  isSetRuntime,
  isExerciseRuntime,
  isWorkoutRuntimeState,
} from "./domain";

// =============================================================================
// Command Types
// =============================================================================

export type {
  // Session Commands
  StartSessionCommand,
  PauseSessionCommand,
  ResumeSessionCommand,
  CompleteSessionCommand,
  AbandonSessionCommand,

  // Exercise Commands
  AddExerciseCommand,
  RemoveExerciseCommand,
  ReorderExercisesCommand,
  ActivateExerciseCommand,
  SkipExerciseCommand,

  // Set Commands
  LogSetCommand,
  UpdateSetCommand,
  RemoveSetCommand,
  CompleteSetCommand,
  FailSetCommand,

  // Rest Commands
  StartRestCommand,
  SkipRestCommand,
  ExtendRestCommand,

  // Unions and Results
  WorkoutCommand,
  CommandResult,
  CommandHandler,
} from "./commands";

export {
  // Type Guards
  isStartSessionCommand,
  isLogSetCommand,
  isCompleteSetCommand,
  isStartRestCommand,
  isActivateExerciseCommand,
} from "./commands";

// =============================================================================
// Projection Types
// =============================================================================

export type {
  CurrentSetProjection,
  CurrentExerciseProjection,
  RestProjection,
  WorkoutProgressProjection,
  NextExerciseProjection,
  ExerciseListItemProjection,
  ExerciseSetsProjection,
  WorkoutProjection,
  ProjectionSelector,
  ParameterizedProjectionSelector,
} from "./projections";

// =============================================================================
// State Types
// =============================================================================

export type {
  WorkoutRuntimeStore,
  StoreConfig,
  StoreInitOptions,
  PersistedState,
  StateMigration,
  CommandHistoryEntry,
  CommandHistory,
  StateChangeListener,
  CommandListener,
  Unsubscribe,
  StoreStatus,
  StoreMetadata,
} from "./state";

// =============================================================================
// Re-export all as namespaces for convenience
// =============================================================================

export type * as Domain from "./domain";
export type * as Commands from "./commands";
export type * as Projections from "./projections";
export type * as State from "./state";
