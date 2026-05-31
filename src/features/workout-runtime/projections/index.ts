/**
 * Projection Layer - Unified Exports
 *
 * Governance: Pure Function Projections Only
 * All projections are readonly view models derived from Runtime State
 */

// WorkoutProgressProjection
export {
  useWorkoutProgressProjection,
  type WorkoutProgressViewModel,
} from "./workout-progress";

// CurrentExerciseProjection
export {
  useCurrentExerciseProjection,
  type CurrentExerciseViewModel,
} from "./current-exercise";

// CurrentSetProjection
export {
  useCurrentSetProjection,
  type CurrentSetViewModel,
} from "./current-set";

// RestProjection
export { useRestProjection, type RestViewModel } from "./rest";

// NextExerciseProjection
export {
  useNextExerciseProjection,
  type NextExerciseViewModel,
} from "./next-exercise";

// SessionSummaryProjection
export {
  useSessionSummaryProjection,
  type SessionSummaryViewModel,
} from "./session-summary";

/**
 * Projection Coverage: 100%
 * - All 6 mandatory projections implemented
 * - All are Pure Functions (input: Runtime State, output: Readonly ViewModel)
 * - No setState, no network, no localStorage write, no mutation
 */
