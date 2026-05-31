/**
 * Command Types
 *
 * Commands represent user intentions.
 * They are the ONLY way to modify the WorkoutRuntimeState.
 *
 * Architecture Rule: UI components dispatch Commands.
 * Commands are processed by Command Handlers.
 * Command Handlers modify the Runtime State.
 */

// =============================================================================
// Session Commands
// =============================================================================

/** Start a new workout session */
export interface StartSessionCommand {
  type: "START_SESSION";
  payload: {
    sessionId?: string;  // Optional: if not provided, will be generated
    notes?: string;
  };
}

/** Pause the current session */
export interface PauseSessionCommand {
  type: "PAUSE_SESSION";
  payload: {
    reason?: string;
  };
}

/** Resume a paused session */
export interface ResumeSessionCommand {
  type: "RESUME_SESSION";
  payload: Record<string, never>;
}

/** Complete the session */
export interface CompleteSessionCommand {
  type: "COMPLETE_SESSION";
  payload: {
    notes?: string;
  };
}

/** Abandon/cancel the session */
export interface AbandonSessionCommand {
  type: "ABANDON_SESSION";
  payload: {
    reason?: string;
  };
}

// =============================================================================
// Exercise Commands
// =============================================================================

/** Add an exercise to the workout */
export interface AddExerciseCommand {
  type: "ADD_EXERCISE";
  payload: {
    exerciseId: string;
    name: string;
    targetSets?: number;
    restSeconds?: number;
    position?: "end" | number;  // "end" or specific index
  };
}

/** Remove an exercise from the workout */
export interface RemoveExerciseCommand {
  type: "REMOVE_EXERCISE";
  payload: {
    exerciseInstanceId: string;
  };
}

/** Reorder exercises */
export interface ReorderExercisesCommand {
  type: "REORDER_EXERCISES";
  payload: {
    exerciseInstanceIds: string[];  // New order of IDs
  };
}

/** Activate/Select an exercise for performance */
export interface ActivateExerciseCommand {
  type: "ACTIVATE_EXERCISE";
  payload: {
    exerciseInstanceId: string;
  };
}

/** Skip an exercise */
export interface SkipExerciseCommand {
  type: "SKIP_EXERCISE";
  payload: {
    exerciseInstanceId: string;
    reason?: string;
  };
}

// =============================================================================
// Set Commands
// =============================================================================

/** Log a completed set */
export interface LogSetCommand {
  type: "LOG_SET";
  payload: {
    exerciseInstanceId: string;
    setIndex?: number;  // If not provided, will use activeSetIndex
    weight: number | null;
    reps: number;
    rpe?: number;
    rir?: number;
    notes?: string;
  };
}

/** Update an existing set (e.g., correct a mistake) */
export interface UpdateSetCommand {
  type: "UPDATE_SET";
  payload: {
    exerciseInstanceId: string;
    setId: string;
    weight?: number | null;
    reps?: number;
    rpe?: number;
    rir?: number;
    completed?: boolean;
    notes?: string;
  };
}

/** Remove a set */
export interface RemoveSetCommand {
  type: "REMOVE_SET";
  payload: {
    exerciseInstanceId: string;
    setId: string;
  };
}

/** Mark current set as complete and advance to next */
export interface CompleteSetCommand {
  type: "COMPLETE_SET";
  payload: {
    exerciseInstanceId?: string;  // Optional: defaults to active
    setId?: string;               // Optional: defaults to active
    autoRest?: boolean;           // Whether to auto-start rest
  };
}

/** Mark set as failed */
export interface FailSetCommand {
  type: "FAIL_SET";
  payload: {
    exerciseInstanceId?: string;
    setId?: string;
    reason?: string;
  };
}

// =============================================================================
// Rest Timer Commands
// =============================================================================

/** Start the rest timer */
export interface StartRestCommand {
  type: "START_REST";
  payload: {
    seconds: number;
    autoStart?: boolean;
  };
}

/** Skip the current rest */
export interface SkipRestCommand {
  type: "SKIP_REST";
  payload: Record<string, never>;
}

/** Extend rest time */
export interface ExtendRestCommand {
  type: "EXTEND_REST";
  payload: {
    additionalSeconds: number;
  };
}

// =============================================================================
// Union Type: All Commands
// =============================================================================

export type WorkoutCommand =
  // Session
  | StartSessionCommand
  | PauseSessionCommand
  | ResumeSessionCommand
  | CompleteSessionCommand
  | AbandonSessionCommand
  // Exercise
  | AddExerciseCommand
  | RemoveExerciseCommand
  | ReorderExercisesCommand
  | ActivateExerciseCommand
  | SkipExerciseCommand
  // Set
  | LogSetCommand
  | UpdateSetCommand
  | RemoveSetCommand
  | CompleteSetCommand
  | FailSetCommand
  // Rest
  | StartRestCommand
  | SkipRestCommand
  | ExtendRestCommand;

// =============================================================================
// Command Type Guards
// =============================================================================

export function isStartSessionCommand(cmd: WorkoutCommand): cmd is StartSessionCommand {
  return cmd.type === "START_SESSION";
}

export function isLogSetCommand(cmd: WorkoutCommand): cmd is LogSetCommand {
  return cmd.type === "LOG_SET";
}

export function isCompleteSetCommand(cmd: WorkoutCommand): cmd is CompleteSetCommand {
  return cmd.type === "COMPLETE_SET";
}

export function isStartRestCommand(cmd: WorkoutCommand): cmd is StartRestCommand {
  return cmd.type === "START_REST";
}

export function isActivateExerciseCommand(cmd: WorkoutCommand): cmd is ActivateExerciseCommand {
  return cmd.type === "ACTIVATE_EXERCISE";
}

// =============================================================================
// Command Result Types
// =============================================================================

/** Result of command execution */
export interface CommandResult<T = unknown> {
  success: boolean;
  error?: string;
  data?: T;
  events?: string[];  // IDs of generated domain events
}

/** Command handler function type */
export type CommandHandler<T extends WorkoutCommand> = (
  command: T,
  state: { readonly [K: string]: unknown }  // Readonly state snapshot
) => CommandResult<unknown>;
