/**
 * State Types
 *
 * Types for the Runtime State Store implementation.
 * Defines the store interface and related types.
 */

import type { WorkoutRuntimeState } from "./domain";
import type { WorkoutCommand, CommandResult } from "./commands";

// =============================================================================
// Store Interface
// =============================================================================

/**
 * Interface for the Workout Runtime Store.
 * This is the public API that components will use.
 */
export interface WorkoutRuntimeStore {
  // ───────────────────────────────────────────────────────────────────────────
  // State (Readonly - components should use projections)
  // ───────────────────────────────────────────────────────────────────────────

  /** Current runtime state - direct access discouraged, use projections */
  readonly state: WorkoutRuntimeState;

  // ───────────────────────────────────────────────────────────────────────────
  // Commands (The ONLY way to modify state)
  // ───────────────────────────────────────────────────────────────────────────

  /** Dispatch a command to modify the runtime state */
  dispatch: (command: WorkoutCommand) => CommandResult;

  /** Dispatch multiple commands as a batch */
  dispatchBatch: (commands: WorkoutCommand[]) => CommandResult;

  // ───────────────────────────────────────────────────────────────────────────
  // Utilities
  // ───────────────────────────────────────────────────────────────────────────

  /** Get a snapshot of current state (for debugging/logging) */
  getSnapshot: () => WorkoutRuntimeState;

  /** Check if a command can be executed in current state */
  canExecute: (command: WorkoutCommand) => { valid: boolean; reason?: string };

  /** Export state for persistence (localStorage, etc.) */
  exportForPersistence: () => string;

  /** Import state from persistence */
  importFromPersistence: (data: string) => { success: boolean; error?: string };

  /** Reset to initial state */
  reset: () => void;
}

// =============================================================================
// Store Configuration
// =============================================================================

/**
 * Configuration options for the store.
 */
export interface StoreConfig {
  /** Enable command logging for debugging */
  enableCommandLogging?: boolean;

  /** Enable state change logging */
  enableStateLogging?: boolean;

  /** Maximum command history to keep */
  maxCommandHistory?: number;

  /** Persistence key for localStorage */
  persistenceKey?: string;

  /** Auto-save interval in milliseconds */
  autoSaveInterval?: number;
}

/**
 * Store initialization options.
 */
export interface StoreInitOptions {
  /** Initial state (for hydration) */
  initialState?: Partial<WorkoutRuntimeState>;

  /** Configuration options */
  config?: StoreConfig;
}

// =============================================================================
// State Persistence Types
// =============================================================================

/**
 * Persisted state structure.
 * Used for localStorage serialization.
 */
export interface PersistedState {
  version: number;
  timestamp: string;
  state: WorkoutRuntimeState;
  commandHistory?: string[];  // IDs of recent commands
}

/**
 * State migration function type.
 */
export type StateMigration = (
  persistedState: unknown,
  fromVersion: number
) => WorkoutRuntimeState;

// =============================================================================
// Command History Types (for undo/redo)
// =============================================================================

/**
 * Entry in command history.
 */
export interface CommandHistoryEntry {
  id: string;
  timestamp: string;
  command: WorkoutCommand;
  previousState: WorkoutRuntimeState;
  result: CommandResult;
}

/**
 * Command history state.
 */
export interface CommandHistory {
  entries: CommandHistoryEntry[];
  currentIndex: number;  // For undo/redo support
  canUndo: boolean;
  canRedo: boolean;
}

// =============================================================================
// Subscription Types
// =============================================================================

/**
 * State change listener.
 */
export type StateChangeListener = (
  newState: WorkoutRuntimeState,
  previousState: WorkoutRuntimeState
) => void;

/**
 * Command execution listener.
 */
export type CommandListener = (
  command: WorkoutCommand,
  result: CommandResult
) => void;

/**
 * Subscription unsubscribe function.
 */
export type Unsubscribe = () => void;

// =============================================================================
// Store Status Types
// =============================================================================

/**
 * Store health status.
 */
export type StoreStatus =
  | "initializing"
  | "ready"
  | "processing"
  | "error"
  | "destroyed";

/**
 * Store metadata.
 */
export interface StoreMetadata {
  status: StoreStatus;
  initializedAt: string;
  lastCommandAt?: string;
  commandCount: number;
  errorCount: number;
}
