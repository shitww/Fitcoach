/**
 * Domain Model Types
 *
 * Core business entities for the Workout Runtime.
 * These types represent the fundamental data structures of the training system.
 */

// =============================================================================
// Enums / Union Types
// =============================================================================

/** Runtime status - single source of truth for training state */
export type WorkoutRuntimeStatus =
  | "idle"      // Initial state, no session
  | "active"    // Training in progress
  | "resting"   // Rest timer running
  | "paused"    // Training paused
  | "completed"; // Session done

/** Exercise status within a workout */
export type ExerciseRuntimeStatus =
  | "pending"   // Added but no sets completed
  | "active"    // Currently being performed
  | "completed" // All sets completed
  | "skipped";  // Skipped by user

/** Set completion status */
export type SetCompletionStatus =
  | "pending"   // Not yet attempted
  | "completed" // Successfully completed
  | "failed";   // Failed attempt (e.g., spotter needed)

// =============================================================================
// Core Domain Models
// =============================================================================

/**
 * SetRuntime - A single set within an exercise
 *
 * @property id - Unique identifier for the set
 * @property index - Order within the exercise (0-based)
 * @property weight - Weight in kg (null for bodyweight)
 * @property reps - Number of repetitions performed
 * @property rpe - Rate of Perceived Exertion (0-10, null if not recorded)
 * @property rir - Reps In Reserve (0-10, null if not recorded)
 * @property completed - Whether the set is complete
 * @property completedAt - ISO timestamp when set was completed
 * @property notes - Optional notes for this set
 */
export interface SetRuntime {
  id: string;
  index: number;
  weight: number | null;
  reps: number | null;
  rpe: number | null;
  rir: number | null;
  completed: boolean;
  completedAt: string | null;
  notes?: string;
}

/**
 * ExerciseRuntime - An exercise within a workout session
 *
 * @property id - Unique identifier for this exercise instance
 * @property exerciseId - Reference to the exercise definition (DB ID)
 * @property name - Display name of the exercise
 * @property order - Position within the workout (0-based)
 * @property status - Current status of the exercise
 * @property sets - Array of sets for this exercise
 * @property targetSets - Planned number of sets (optional)
 * @property restSeconds - Default rest time between sets (seconds)
 * @property notes - Exercise-level notes
 */
export interface ExerciseRuntime {
  id: string;
  exerciseId: string;
  name: string;
  order: number;
  status: ExerciseRuntimeStatus;
  sets: SetRuntime[];
  targetSets?: number;
  restSeconds: number;
  notes?: string;
}

/**
 * WorkoutRuntimeState - The single source of truth for training state
 *
 * CRITICAL: This is the ONLY state structure that should hold training data.
 * No component, no other store should duplicate this information.
 *
 * @property sessionId - Unique identifier for this workout session
 * @property status - Current runtime status
 * @property startedAt - ISO timestamp when workout started (null if not started)
 * @property endedAt - ISO timestamp when workout ended (null if not ended)
 * @property elapsedSeconds - Total elapsed training time (excluding rest)
 * @property activeExerciseId - ID of currently active exercise (null if none)
 * @property activeSetIndex - Index of current set within active exercise (0-based)
 * @property restTimerSeconds - Remaining rest time in seconds (0 when not resting)
 * @property restTimerTotal - Total duration of current rest period (0 when not resting)
 * @property exercises - Array of exercises in this workout
 */
export interface WorkoutRuntimeState {
  // Session identity
  sessionId: string;

  // Runtime status - single source of truth
  status: WorkoutRuntimeStatus;

  // Timestamps
  startedAt: string | null;
  endedAt: string | null;

  // Timing (seconds)
  elapsedSeconds: number;

  // Current position
  activeExerciseId: string | null;
  activeSetIndex: number;

  // Rest timer
  restTimerSeconds: number;
  restTimerTotal: number;

  // Exercise data
  exercises: ExerciseRuntime[];

  // Metadata
  notes?: string;
}

// =============================================================================
// Value Objects
// =============================================================================

/**
 * Volume calculation for an exercise or session
 */
export interface VolumeMetrics {
  total: number;           // Total volume (weight * reps)
  completed: number;       // Volume from completed sets only
  target?: number;         // Target volume (if applicable)
}

/**
 * Progress metrics for an exercise
 */
export interface ExerciseProgress {
  totalSets: number;
  completedSets: number;
  pendingSets: number;
  percentage: number;      // 0-100
}

/**
 * Session-level progress metrics
 */
export interface SessionProgress {
  totalExercises: number;
  completedExercises: number;
  totalSets: number;
  completedSets: number;
  elapsedSeconds: number;
  estimatedRemainingSeconds: number;
}

// =============================================================================
// Domain Events (for event sourcing / logging)
// =============================================================================

export type DomainEventType =
  | "SESSION_STARTED"
  | "SESSION_PAUSED"
  | "SESSION_RESUMED"
  | "SESSION_COMPLETED"
  | "EXERCISE_ADDED"
  | "EXERCISE_REMOVED"
  | "EXERCISE_REORDERED"
  | "EXERCISE_ACTIVATED"
  | "SET_LOGGED"
  | "SET_UPDATED"
  | "SET_REMOVED"
  | "REST_STARTED"
  | "REST_COMPLETED"
  | "REST_SKIPPED";

export interface DomainEvent {
  id: string;
  type: DomainEventType;
  timestamp: string;
  sessionId: string;
  payload: unknown;
}

// =============================================================================
// Type Guards
// =============================================================================

export function isSetRuntime(obj: unknown): obj is SetRuntime {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "id" in obj &&
    "index" in obj &&
    "completed" in obj
  );
}

export function isExerciseRuntime(obj: unknown): obj is ExerciseRuntime {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "id" in obj &&
    "exerciseId" in obj &&
    "sets" in obj &&
    Array.isArray((obj as ExerciseRuntime).sets)
  );
}

export function isWorkoutRuntimeState(obj: unknown): obj is WorkoutRuntimeState {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "sessionId" in obj &&
    "status" in obj &&
    "exercises" in obj &&
    Array.isArray((obj as WorkoutRuntimeState).exercises)
  );
}
