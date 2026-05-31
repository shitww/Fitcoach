/**
 * Workout Runtime Command Dispatcher
 *
 * Governance v1.1: ALL state mutations MUST go through this layer
 * This is the ONLY allowed entry point for state changes
 */

"use client";

import { useWorkoutSession, type SessionExercise } from "@/stores/workoutSession";
import { useWorkoutTimer } from "@/stores/workoutTimer";
import type {
  WorkoutCommand,
  CommandResult,
  StartWorkoutCommand,
  CompleteSetCommand,
  StartRestCommand,
  EndRestCommand,
  NextExerciseCommand,
  PreviousExerciseCommand,
  AddExerciseCommand,
  RemoveExerciseCommand,
  DuplicateExerciseCommand,
  SetActiveExerciseCommand,
  SetActiveMuscleGroupCommand,
  UpdateSetCommand,
  DeleteSetCommand,
  ToggleSetCompleteCommand,
  StartTrainingCommand,
  PauseTrainingCommand,
  ResumeTrainingCommand,
  FinishWorkoutCommand,
  CancelWorkoutCommand,
  UpdateInputCommand,
  SetAutoRestCommand,
} from "./types";

// ───────────────────────────────────────────────────────────────────────────
// Internal Command Handlers
// ───────────────────────────────────────────────────────────────────────────

function handleStartWorkout(command: StartWorkoutCommand): CommandResult {
  const { muscleGroup } = command.payload;
  const session = useWorkoutSession.getState();
  const timer = useWorkoutTimer.getState();

  try {
    if (muscleGroup) {
      session.setActiveMuscleGroup(muscleGroup);
    }
    timer.startTraining();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handleCompleteSet(command: CompleteSetCommand): CommandResult {
  const { exerciseName, weight, reps, rir, autoRest, restDuration } = command.payload;
  const session = useWorkoutSession.getState();
  const timer = useWorkoutTimer.getState();

  try {
    // Set active exercise first
    session.setActiveExercise(exerciseName);

    // Update inputs
    session.updateInput("weight", weight);
    session.updateInput("reps", reps);
    if (rir) {
      session.updateInput("rir", rir);
    }

    // Log the set
    const result = session.logSet();

    if (result.ok && autoRest) {
      timer.startRest(restDuration ?? 90);
      timer.incrementSets();
    }

    return result;
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handleStartRest(command: StartRestCommand): CommandResult {
  const { duration } = command.payload;
  const timer = useWorkoutTimer.getState();

  try {
    timer.startRest(duration);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handleEndRest(): CommandResult {
  const timer = useWorkoutTimer.getState();

  try {
    timer.skipRest();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handleNextExercise(): CommandResult {
  // Navigation commands are handled by UI layer with SessionContext
  return { ok: true };
}

function handlePreviousExercise(): CommandResult {
  // Navigation commands are handled by UI layer with SessionContext
  return { ok: true };
}

function handleAddExercise(command: AddExerciseCommand): CommandResult {
  const { exerciseName, muscleGroup } = command.payload;
  const session = useWorkoutSession.getState();

  try {
    // Use setState to add exercise directly
    const currentExercises = session.exercises;
    const newExercise: SessionExercise = {
      id: crypto.randomUUID(),
      name: exerciseName,
      muscleGroup: muscleGroup || session.activeMuscleGroup || "其他",
      sets: [],
      restTime: 90,
      totalVolume: 0,
    };
    useWorkoutSession.setState({
      exercises: [...currentExercises, newExercise],
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handleRemoveExercise(command: RemoveExerciseCommand): CommandResult {
  const { exerciseName } = command.payload;
  const session = useWorkoutSession.getState();

  try {
    session.removeExercise(exerciseName);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handleDuplicateExercise(command: DuplicateExerciseCommand): CommandResult {
  const { exerciseName } = command.payload;
  const session = useWorkoutSession.getState();

  try {
    session.duplicateExercise(exerciseName);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handleSetActiveExercise(command: SetActiveExerciseCommand): CommandResult {
  const { exerciseName } = command.payload;
  const session = useWorkoutSession.getState();

  try {
    session.setActiveExercise(exerciseName);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handleSetActiveMuscleGroup(command: SetActiveMuscleGroupCommand): CommandResult {
  const { muscleGroup } = command.payload;
  const session = useWorkoutSession.getState();

  try {
    session.setActiveMuscleGroup(muscleGroup);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handleUpdateSet(command: UpdateSetCommand): CommandResult {
  // Note: This would need to be implemented in the store
  // For now, return success as the UI handles this locally
  return { ok: true };
}

function handleDeleteSet(command: DeleteSetCommand): CommandResult {
  // Note: This would need to be implemented in the store
  return { ok: true };
}

function handleToggleSetComplete(command: ToggleSetCompleteCommand): CommandResult {
  // Note: This is handled by the UI with local state + logSet
  return { ok: true };
}

function handleStartTraining(): CommandResult {
  const timer = useWorkoutTimer.getState();

  try {
    timer.startTraining();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handlePauseTraining(): CommandResult {
  const timer = useWorkoutTimer.getState();

  try {
    timer.pauseTraining();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handleResumeTraining(): CommandResult {
  const timer = useWorkoutTimer.getState();

  try {
    timer.resumeTraining();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handleFinishWorkout(): CommandResult {
  const timer = useWorkoutTimer.getState();

  try {
    timer.stopTraining();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handleCancelWorkout(): CommandResult {
  const session = useWorkoutSession.getState();
  const timer = useWorkoutTimer.getState();

  try {
    // Reset session
    session.setActiveMuscleGroup(null);
    session.setActiveExercise("");
    // Reset timer
    timer.resetSession();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handleUpdateInput(command: UpdateInputCommand): CommandResult {
  const { field, value } = command.payload;
  const session = useWorkoutSession.getState();

  try {
    session.updateInput(field, value);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
}

function handleSetAutoRest(command: SetAutoRestCommand): CommandResult {
  // Store this in session state or local state
  // For now, handled by UI component
  return { ok: true };
}

// ───────────────────────────────────────────────────────────────────────────
// Main Command Dispatcher
// ───────────────────────────────────────────────────────────────────────────

/**
 * Dispatch a workout command
 *
 * This is the ONLY allowed way to mutate workout state from UI layer.
 * All UI components MUST use this function instead of direct store access.
 *
 * @example
 * ```typescript
 * const result = dispatchWorkoutCommand({
 *   type: "COMPLETE_SET",
 *   payload: {
 *     exerciseName: "Bench Press",
 *     weight: "80",
 *     reps: "8",
 *     autoRest: true,
 *     restDuration: 90
 *   }
 * });
 *
 * if (!result.ok) {
 *   console.error("Failed to complete set:", result.error);
 * }
 * ```
 */
export function dispatchWorkoutCommand(command: WorkoutCommand): CommandResult {
  switch (command.type) {
    case "START_WORKOUT":
      return handleStartWorkout(command);
    case "COMPLETE_SET":
      return handleCompleteSet(command);
    case "START_REST":
      return handleStartRest(command);
    case "END_REST":
      return handleEndRest();
    case "NEXT_EXERCISE":
      return handleNextExercise();
    case "PREVIOUS_EXERCISE":
      return handlePreviousExercise();
    case "ADD_EXERCISE":
      return handleAddExercise(command);
    case "REMOVE_EXERCISE":
      return handleRemoveExercise(command);
    case "DUPLICATE_EXERCISE":
      return handleDuplicateExercise(command);
    case "SET_ACTIVE_EXERCISE":
      return handleSetActiveExercise(command);
    case "SET_ACTIVE_MUSCLE_GROUP":
      return handleSetActiveMuscleGroup(command);
    case "UPDATE_SET":
      return handleUpdateSet(command);
    case "DELETE_SET":
      return handleDeleteSet(command);
    case "TOGGLE_SET_COMPLETE":
      return handleToggleSetComplete(command);
    case "START_TRAINING":
      return handleStartTraining();
    case "PAUSE_TRAINING":
      return handlePauseTraining();
    case "RESUME_TRAINING":
      return handleResumeTraining();
    case "FINISH_WORKOUT":
      return handleFinishWorkout();
    case "CANCEL_WORKOUT":
      return handleCancelWorkout();
    case "UPDATE_INPUT":
      return handleUpdateInput(command);
    case "SET_AUTO_REST":
      return handleSetAutoRest(command);
    default:
      return { ok: false, error: `Unknown command type: ${(command as WorkoutCommand).type}` };
  }
}

// ───────────────────────────────────────────────────────────────────────────
// React Hook for Commands
// ───────────────────────────────────────────────────────────────────────────

import { useCallback } from "react";

/**
 * React hook for dispatching workout commands
 *
 * @example
 * ```typescript
 * function ExerciseCard() {
 *   const { dispatch } = useWorkoutCommands();
 *
 *   const handleComplete = () => {
 *     dispatch({
 *       type: "COMPLETE_SET",
 *       payload: { exerciseName: "Bench", weight: "80", reps: "8" }
 *     });
 *   };
 * }
 * ```
 */
export function useWorkoutCommands() {
  const dispatch = useCallback((command: WorkoutCommand) => {
    return dispatchWorkoutCommand(command);
  }, []);

  return { dispatch };
}
