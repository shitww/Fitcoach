/**
 * Workout Runtime Command Types
 *
 * Governance v1.1: All state mutations MUST go through Command Layer
 * UI Layer is forbidden from direct store mutations
 */

export type WorkoutCommand =
  | StartWorkoutCommand
  | CompleteSetCommand
  | StartRestCommand
  | EndRestCommand
  | NextExerciseCommand
  | PreviousExerciseCommand
  | AddExerciseCommand
  | RemoveExerciseCommand
  | DuplicateExerciseCommand
  | SetActiveExerciseCommand
  | SetActiveMuscleGroupCommand
  | UpdateSetCommand
  | DeleteSetCommand
  | ToggleSetCompleteCommand
  | StartTrainingCommand
  | PauseTrainingCommand
  | ResumeTrainingCommand
  | FinishWorkoutCommand
  | CancelWorkoutCommand
  | UpdateInputCommand
  | SetAutoRestCommand;

// ───────────────────────────────────────────────────────────────────────────
// Session Lifecycle Commands
// ───────────────────────────────────────────────────────────────────────────

export interface StartWorkoutCommand {
  type: "START_WORKOUT";
  payload: {
    muscleGroup?: string | null;
  };
}

export interface FinishWorkoutCommand {
  type: "FINISH_WORKOUT";
}

export interface CancelWorkoutCommand {
  type: "CANCEL_WORKOUT";
}

// ───────────────────────────────────────────────────────────────────────────
// Training Flow Commands
// ───────────────────────────────────────────────────────────────────────────

export interface StartTrainingCommand {
  type: "START_TRAINING";
}

export interface PauseTrainingCommand {
  type: "PAUSE_TRAINING";
}

export interface ResumeTrainingCommand {
  type: "RESUME_TRAINING";
}

// ───────────────────────────────────────────────────────────────────────────
// Set Commands
// ───────────────────────────────────────────────────────────────────────────

export interface CompleteSetCommand {
  type: "COMPLETE_SET";
  payload: {
    exerciseName: string;
    weight: string;
    reps: string;
    rir?: string;
    autoRest?: boolean;
    restDuration?: number;
  };
}

export interface UpdateSetCommand {
  type: "UPDATE_SET";
  payload: {
    exerciseName: string;
    setIndex: number;
    weight?: string;
    reps?: string;
    rir?: string;
  };
}

export interface DeleteSetCommand {
  type: "DELETE_SET";
  payload: {
    exerciseName: string;
    setIndex: number;
  };
}

export interface ToggleSetCompleteCommand {
  type: "TOGGLE_SET_COMPLETE";
  payload: {
    exerciseName: string;
    setIndex: number;
  };
}

// ───────────────────────────────────────────────────────────────────────────
// Rest Commands
// ───────────────────────────────────────────────────────────────────────────

export interface StartRestCommand {
  type: "START_REST";
  payload: {
    duration: number;
  };
}

export interface EndRestCommand {
  type: "END_REST";
}

export interface SetAutoRestCommand {
  type: "SET_AUTO_REST";
  payload: {
    enabled: boolean;
  };
}

// ───────────────────────────────────────────────────────────────────────────
// Exercise Navigation Commands
// ───────────────────────────────────────────────────────────────────────────

export interface NextExerciseCommand {
  type: "NEXT_EXERCISE";
}

export interface PreviousExerciseCommand {
  type: "PREVIOUS_EXERCISE";
}

export interface SetActiveExerciseCommand {
  type: "SET_ACTIVE_EXERCISE";
  payload: {
    exerciseName: string;
  };
}

// ───────────────────────────────────────────────────────────────────────────
// Exercise Management Commands
// ───────────────────────────────────────────────────────────────────────────

export interface AddExerciseCommand {
  type: "ADD_EXERCISE";
  payload: {
    exerciseName: string;
    muscleGroup?: string;
  };
}

export interface RemoveExerciseCommand {
  type: "REMOVE_EXERCISE";
  payload: {
    exerciseName: string;
  };
}

export interface DuplicateExerciseCommand {
  type: "DUPLICATE_EXERCISE";
  payload: {
    exerciseName: string;
  };
}

// ───────────────────────────────────────────────────────────────────────────
// Configuration Commands
// ───────────────────────────────────────────────────────────────────────────

export interface SetActiveMuscleGroupCommand {
  type: "SET_ACTIVE_MUSCLE_GROUP";
  payload: {
    muscleGroup: string | null;
  };
}

export interface UpdateInputCommand {
  type: "UPDATE_INPUT";
  payload: {
    field: "weight" | "reps" | "rir" | "restTime";
    value: string;
  };
}

// ───────────────────────────────────────────────────────────────────────────
// Command Result Type
// ───────────────────────────────────────────────────────────────────────────

export interface CommandResult {
  ok: boolean;
  error?: string;
}

// ───────────────────────────────────────────────────────────────────────────
// Command Dispatcher Type
// ───────────────────────────────────────────────────────────────────────────

export type CommandDispatcher = (command: WorkoutCommand) => CommandResult;
