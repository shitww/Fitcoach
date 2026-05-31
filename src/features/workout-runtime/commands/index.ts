/**
 * FitCoach Runtime Core - Command Layer
 *
 * Governance v1.1: All state mutations MUST go through Command Layer
 *
 * Usage:
 * ```typescript
 * import { dispatchWorkoutCommand, useWorkoutCommands } from "@/features/workout-runtime/commands";
 *
 * // Option 1: Direct dispatch (outside React)
 * dispatchWorkoutCommand({
 *   type: "COMPLETE_SET",
 *   payload: { exerciseName: "Bench Press", weight: "80", reps: "8" }
 * });
 *
 * // Option 2: Hook dispatch (inside React)
 * function Component() {
 *   const { dispatch } = useWorkoutCommands();
 *   dispatch({ type: "START_REST", payload: { duration: 90 } });
 * }
 * ```
 */

export { dispatchWorkoutCommand, useWorkoutCommands } from "./dispatcher";
export type {
  WorkoutCommand,
  CommandResult,
  CommandDispatcher,
  // Session Lifecycle
  StartWorkoutCommand,
  FinishWorkoutCommand,
  CancelWorkoutCommand,
  // Training Flow
  StartTrainingCommand,
  PauseTrainingCommand,
  ResumeTrainingCommand,
  // Set Commands
  CompleteSetCommand,
  UpdateSetCommand,
  DeleteSetCommand,
  ToggleSetCompleteCommand,
  // Rest Commands
  StartRestCommand,
  EndRestCommand,
  SetAutoRestCommand,
  // Navigation
  NextExerciseCommand,
  PreviousExerciseCommand,
  SetActiveExerciseCommand,
  // Exercise Management
  AddExerciseCommand,
  RemoveExerciseCommand,
  DuplicateExerciseCommand,
  // Configuration
  SetActiveMuscleGroupCommand,
  UpdateInputCommand,
} from "./types";
