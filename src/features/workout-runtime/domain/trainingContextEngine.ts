/**
 * Training Context Engine
 *
 * Unified source of truth for training page context.
 * All components derive their data from this engine - no local reasoning allowed.
 *
 * SUCCESS CRITERIA:
 * - Single entry point for all training context
 * - All recommendations go through this engine
 * - No component-level state duplication
 */

import { searchRegistry, getDisplayName, RegistryEntry } from "./exerciseRegistry";
import { getExercisesForMuscleGroup, deriveMuscleGroupFromName } from "./muscleEngine";

// ── Types ───────────────────────────────────────────────────────────────────

export interface TrainingContext {
  /** Current active muscle group (Chinese) */
  currentMuscleGroup: string | null;

  /** Exercises currently in the session */
  currentExercises: string[];

  /** Continue with this exercise (if session interrupted) */
  continueWorkout?: {
    exerciseName: string;
    lastSet: { weight: number; reps: number };
    incompleteSets: number;
  };

  /** Exercises to recommend for this muscle group */
  recommendedExercises: ExerciseRecommendation[];

  /** Recent exercises for this muscle group (from history) */
  recentExercises: ExerciseRecommendation[];

  /** Suggested next exercise based on current session */
  suggestedNextExercise?: ExerciseRecommendation;

  /** Session completion percentage (0-100) */
  completionPct: number;

  /** Whether this is the first exercise for this muscle group */
  isFirstExercise: boolean;

  /** Quick start options when empty */
  quickStartOptions: QuickStartOption[];
}

export interface ExerciseRecommendation {
  id: string;
  displayName: string;
  muscleGroup: string;
  lastPerformed?: string;
  lastWeight?: number;
  lastReps?: number;
  frequency: number; // times trained in last 30 days
  reason: "recent" | "frequent" | "muscle_match" | "session_continue" | "default";
}

export interface QuickStartOption {
  type: "recent" | "suggested" | "search" | "create";
  label: string;
  exercise?: ExerciseRecommendation;
}

// ── Mock History (replace with real data from API/db) ───────────────────────

interface ExerciseHistoryRecord {
  name: string;
  date: string;
  weight: number;
  reps: number;
  muscleGroup: string;
}

// TODO: Replace with actual DB query
const MOCK_HISTORY: ExerciseHistoryRecord[] = [
  { name: "杠铃卧推", date: "2026-05-28", weight: 80, reps: 8, muscleGroup: "胸部" },
  { name: "哑铃飞鸟", date: "2026-05-28", weight: 20, reps: 12, muscleGroup: "胸部" },
  { name: "上斜哑铃卧推", date: "2026-05-25", weight: 25, reps: 10, muscleGroup: "胸部" },
  { name: "引体向上", date: "2026-05-27", weight: 0, reps: 10, muscleGroup: "背部" },
  { name: "杠铃划船", date: "2026-05-27", weight: 60, reps: 10, muscleGroup: "背部" },
  { name: "深蹲", date: "2026-05-26", weight: 100, reps: 8, muscleGroup: "腿部" },
  { name: "腿举", date: "2026-05-26", weight: 150, reps: 12, muscleGroup: "腿部" },
  { name: "肩推", date: "2026-05-24", weight: 40, reps: 10, muscleGroup: "肩部" },
  { name: "侧平举", date: "2026-05-24", weight: 10, reps: 15, muscleGroup: "肩部" },
  { name: "弯举", date: "2026-05-23", weight: 15, reps: 12, muscleGroup: "手臂" },
  { name: "三头下压", date: "2026-05-23", weight: 25, reps: 12, muscleGroup: "手臂" },
];

// ── Core Engine ───────────────────────────────────────────────────────────

/**
 * Build complete training context for the current state.
 * This is the ONLY function components should call for context.
 */
export function buildTrainingContext(
  currentMuscleGroup: string | null,
  currentExercises: string[],
  activeExerciseName: string | null
): TrainingContext {
  const isFirstExercise = currentExercises.length === 0;

  // Determine muscle group from context or current exercises
  const effectiveMuscleGroup = currentMuscleGroup ??
    (activeExerciseName ? deriveMuscleGroupFromName(activeExerciseName) : null);

  // Calculate completion percentage
  const completionPct = calculateCompletion(currentExercises);

  // Build recommendations
  const recommendedExercises = buildRecommendations(effectiveMuscleGroup, currentExercises);

  // Build recent exercises for this muscle
  const recentExercises = buildRecentExercises(effectiveMuscleGroup, currentExercises);

  // Determine continue workout
  const continueWorkout = activeExerciseName && currentExercises.includes(activeExerciseName)
    ? buildContinueWorkout(activeExerciseName)
    : undefined;

  // Suggest next exercise
  const suggestedNextExercise = isFirstExercise
    ? recommendedExercises[0]
    : recommendedExercises.find(r => !currentExercises.includes(r.displayName));

  // Quick start options (shown when empty)
  const quickStartOptions = buildQuickStartOptions(
    isFirstExercise,
    recentExercises,
    suggestedNextExercise
  );

  return {
    currentMuscleGroup: effectiveMuscleGroup,
    currentExercises,
    continueWorkout,
    recommendedExercises,
    recentExercises,
    suggestedNextExercise,
    completionPct,
    isFirstExercise,
    quickStartOptions,
  };
}

/**
 * Get recommendations for a muscle group.
 * Priority: Recent history > Frequency > Muscle match > System default
 */
export function getRecommendationsForMuscle(
  muscleGroup: string,
  excludeExercises: string[] = []
): ExerciseRecommendation[] {
  // 1. Get exercises that match this muscle group from registry
  const muscleMatches = getExercisesForMuscleGroup(muscleGroup);

  // 2. Get user's history for this muscle
  const history = MOCK_HISTORY.filter(h => h.muscleGroup === muscleGroup);

  // 3. Build frequency map
  const frequencyMap = new Map<string, number>();
  const lastRecordMap = new Map<string, ExerciseHistoryRecord>();

  for (const record of history) {
    frequencyMap.set(record.name, (frequencyMap.get(record.name) ?? 0) + 1);
    const existing = lastRecordMap.get(record.name);
    if (!existing || new Date(record.date) > new Date(existing.date)) {
      lastRecordMap.set(record.name, record);
    }
  }

  // 4. Score and sort
  const scored = muscleMatches
    .filter(m => !excludeExercises.includes(getDisplayName(m.id)))
    .map(entry => {
      const displayName = getDisplayName(entry.id);
      const frequency = frequencyMap.get(displayName) ?? 0;
      const lastRecord = lastRecordMap.get(displayName);

      let score = 0;
      let reason: ExerciseRecommendation["reason"] = "muscle_match";

      if (lastRecord) {
        const daysAgo = Math.floor((Date.now() - new Date(lastRecord.date).getTime()) / (1000 * 60 * 60 * 24));
        if (daysAgo < 7) {
          score += 30; // Trained this week
          reason = "recent";
        } else if (daysAgo < 14) {
          score += 20; // Trained last 2 weeks
          reason = "recent";
        }
      }

      score += frequency * 5; // +5 per training

      return {
        id: entry.id,
        displayName,
        muscleGroup,
        lastPerformed: lastRecord?.date,
        lastWeight: lastRecord?.weight,
        lastReps: lastRecord?.reps,
        frequency,
        reason,
        score,
      };
    });

  // 5. Sort by score descending
  scored.sort((a, b) => b.score - a.score);

  // 6. Return top 5
  return scored.slice(0, 5).map(({ score, ...rest }) => rest);
}

/**
 * Get recent exercises for a muscle group, filtered to not include current session exercises.
 */
export function getRecentExercisesForMuscle(
  muscleGroup: string | null,
  currentExercises: string[]
): ExerciseRecommendation[] {
  if (!muscleGroup) return [];

  const recommendations = getRecommendationsForMuscle(muscleGroup, currentExercises);

  // Only return those with actual history (recent or frequent)
  return recommendations.filter(r => r.frequency > 0);
}

/**
 * Search exercises with context-aware ranking.
 */
export function searchWithContext(
  query: string,
  muscleGroup: string | null
): ExerciseRecommendation[] {
  const results = searchRegistry(query);

  return results.map(entry => ({
    id: entry.id,
    displayName: entry.displayName,
    muscleGroup: entry.primaryMuscle,
    frequency: 0,
    reason: muscleGroup && entry.primaryMuscle === muscleGroup ? "muscle_match" : "default",
  }));
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function calculateCompletion(exercises: string[]): number {
  if (exercises.length === 0) return 0;
  // Simple heuristic: each exercise is ~10% of a typical session
  return Math.min(100, exercises.length * 15);
}

function buildRecommendations(
  muscleGroup: string | null,
  currentExercises: string[]
): ExerciseRecommendation[] {
  if (!muscleGroup) return [];
  return getRecommendationsForMuscle(muscleGroup, currentExercises);
}

function buildRecentExercises(
  muscleGroup: string | null,
  currentExercises: string[]
): ExerciseRecommendation[] {
  if (!muscleGroup) return [];
  return getRecentExercisesForMuscle(muscleGroup, currentExercises);
}

function buildContinueWorkout(exerciseName: string): TrainingContext["continueWorkout"] {
  const history = MOCK_HISTORY.find(h => h.name === exerciseName);
  if (!history) return undefined;

  return {
    exerciseName,
    lastSet: { weight: history.weight, reps: history.reps },
    incompleteSets: 0, // TODO: Calculate from current session
  };
}

function buildQuickStartOptions(
  isFirstExercise: boolean,
  recentExercises: ExerciseRecommendation[],
  suggestedNext?: ExerciseRecommendation
): QuickStartOption[] {
  const options: QuickStartOption[] = [];

  if (isFirstExercise) {
    // If there's a suggested exercise, offer it
    if (suggestedNext) {
      options.push({
        type: "suggested",
        label: `开始: ${suggestedNext.displayName}`,
        exercise: suggestedNext,
      });
    }

    // Offer recent exercises
    if (recentExercises.length > 0) {
      const recent = recentExercises[0];
      options.push({
        type: "recent",
        label: `继续: ${recent.displayName}`,
        exercise: recent,
      });
    }

    // Always offer search
    options.push({
      type: "search",
      label: "搜索动作...",
    });

    // Always offer create
    options.push({
      type: "create",
      label: "创建新动作...",
    });
  }

  return options;
}

// ── Hook for React Components ───────────────────────────────────────────────

import { useMemo } from "react";

/**
 * React hook for training context.
 * Components use this - never compute context locally.
 */
export function useTrainingContext(
  currentMuscleGroup: string | null,
  currentExercises: string[],
  activeExerciseName: string | null
): TrainingContext {
  return useMemo(
    () => buildTrainingContext(currentMuscleGroup, currentExercises, activeExerciseName),
    [currentMuscleGroup, currentExercises, activeExerciseName]
  );
}
