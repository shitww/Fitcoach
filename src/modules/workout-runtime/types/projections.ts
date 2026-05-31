/**
 * Projection Types
 *
 * Projections are read-only, derived views of the Runtime State.
 * They transform raw state into UI-friendly formats.
 *
 * Architecture Rule: UI components consume Projections, never raw State directly.
 */

import type { SetRuntime, ExerciseRuntime, VolumeMetrics, ExerciseProgress } from "./domain";

// =============================================================================
// Current Set Projection
// =============================================================================

/**
 * Projection for the currently active set.
 * Used by: Set input form, Inline editor, Quick-log buttons
 */
export interface CurrentSetProjection {
  // Identification
  exerciseId: string;
  exerciseName: string;
  setId: string | null;
  setIndex: number;           // 0-based index within exercise

  // Set data
  weight: number | null;
  reps: number | null;
  rpe: number | null;
  rir: number | null;
  completed: boolean;

  // Context
  isFirstSet: boolean;
  isLastPlannedSet: boolean;  // true if this is the last of targetSets
  previousSet: Pick<SetRuntime, "weight" | "reps"> | null;

  // Suggestions
  suggestedWeight: number | null;  // Based on history/RPE targets
  suggestedReps: number | null;
  prWeight: number | null;         // Personal record for this exercise
  prReps: number | null;
}

// =============================================================================
// Current Exercise Projection
// =============================================================================

/**
 * Projection for the currently active exercise.
 * Used by: Exercise header, Exercise card, Progress indicator
 */
export interface CurrentExerciseProjection {
  // Identification
  exerciseId: string;        // Instance ID
  exerciseDefinitionId: string;  // DB ID
  name: string;

  // Status
  status: "pending" | "active" | "completed" | "skipped";
  order: number;             // Position in workout (0-based)

  // Sets
  totalSets: number;
  completedSets: number;
  pendingSets: number;
  targetSets?: number;

  // Volume
  volume: VolumeMetrics;

  // Progress
  progress: ExerciseProgress;

  // Rest configuration
  restSeconds: number;
  lastRestDuration?: number;  // How long user actually rested

  // History context
  lastSession?: {
    date: string;
    bestSet: { weight: number; reps: number };
    totalVolume: number;
  };

  // Related exercises (for superset suggestions)
  relatedExercises?: Array<{
    id: string;
    name: string;
    muscleGroup: string;
  }>;
}

// =============================================================================
// Rest Projection
// =============================================================================

/**
 * Projection for rest timer.
 * Used by: FloatingRestTimer, Rest overlay, Notification system
 */
export interface RestProjection {
  // Status
  isResting: boolean;

  // Timing
  remainingSeconds: number;
  totalSeconds: number;
  elapsedSeconds: number;
  progressPercentage: number;  // 0-100

  // Context
  nextExerciseName: string | null;
  nextExerciseId: string | null;
  nextSetNumber: number;

  // Urgency
  isLowTime: boolean;          // < 10 seconds
  isCriticalTime: boolean;   // < 5 seconds

  // Suggestions
  suggestedRestSeconds: number;  // Based on exercise/rest config
}

// =============================================================================
// Workout Progress Projection
// =============================================================================

/**
 * Projection for overall workout progress.
 * Used by: Progress bar, Summary screen, Achievement notifications
 */
export interface WorkoutProgressProjection {
  // Session info
  sessionId: string;
  isActive: boolean;
  isPaused: boolean;
  isCompleted: boolean;

  // Time
  elapsedSeconds: number;
  formattedElapsed: string;    // "MM:SS"
  startedAt: string | null;
  estimatedEndAt: string | null;

  // Exercise progress
  totalExercises: number;
  completedExercises: number;
  activeExerciseIndex: number;  // 0-based

  // Set progress
  totalSets: number;
  completedSets: number;
  failedSets: number;
  skippedSets: number;

  // Volume
  totalVolume: number;
  previousWorkoutVolume?: number;
  volumeComparison: number;     // Percentage vs previous

  // Summary stats (for completion screen)
  summary?: {
    durationSeconds: number;
    totalSets: number;
    completedSets: number;
    totalVolume: number;
    personalRecords: number;
    exercisesCompleted: number;
  };
}

// =============================================================================
// Next Exercise Projection
// =============================================================================

/**
 * Projection for upcoming exercise.
 * Used by: Next action panel, Exercise transition screen
 */
export interface NextExerciseProjection {
  // Next exercise
  hasNextExercise: boolean;
  nextExerciseId: string | null;
  nextExerciseName: string | null;
  nextExerciseMuscleGroup: string | null;

  // After that (for planning)
  followingExerciseId: string | null;
  followingExerciseName: string | null;

  // Suggestions (if no next exercise planned)
  suggestedExercises?: Array<{
    id: string;
    name: string;
    muscleGroup: string;
    reason: "muscle_balance" | "volume_completion" | "historical" | "superset";
  }>;

  // Transition info
  transitionReady: boolean;   // True if current exercise is complete
}

// =============================================================================
// Exercise List Projection (for management views)
// =============================================================================

/**
 * Lightweight projection for exercise list.
 * Used by: Management drawer, Reorder view
 */
export interface ExerciseListItemProjection {
  id: string;
  name: string;
  order: number;
  status: "pending" | "active" | "completed" | "skipped";
  setCount: { completed: number; total: number };
  volume: number;
  restSeconds: number;
}

// =============================================================================
// Set History Projection (for a specific exercise)
// =============================================================================

/**
 * Projection for viewing all sets of an exercise.
 * Used by: Exercise detail view, Set history
 */
export interface ExerciseSetsProjection {
  exerciseId: string;
  exerciseName: string;
  sets: Array<SetRuntime & {
    setNumber: number;         // 1-based for display
    volume: number;
    isPR: boolean;
    restBeforeSeconds?: number;
  }>;
}

// =============================================================================
// Union Type for all Projections
// =============================================================================

export type WorkoutProjection =
  | CurrentSetProjection
  | CurrentExerciseProjection
  | RestProjection
  | WorkoutProgressProjection
  | NextExerciseProjection
  | ExerciseListItemProjection
  | ExerciseSetsProjection;

// =============================================================================
// Projection Selector Types (for use with reselect/zustand)
// =============================================================================

/** Type for a projection selector function */
export type ProjectionSelector<T extends WorkoutProjection> = (
  state: { readonly [K: string]: unknown }
) => T;

/** Type for a parameterized projection selector */
export type ParameterizedProjectionSelector<T extends WorkoutProjection, P> = (
  state: { readonly [K: string]: unknown },
  params: P
) => T;
