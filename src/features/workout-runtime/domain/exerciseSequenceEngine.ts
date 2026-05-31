/**
 * Exercise Sequence Engine
 *
 * Tracks and analyzes exercise sequences from training history.
 * Provides statistical "next exercise" predictions based on patterns.
 *
 * NOT a recommendation engine - just statistical pattern recognition.
 *
 * @module exerciseSequenceEngine
 */

const SEQUENCE_HISTORY_KEY = "fitcoach:sequence-history";
const PATTERN_CACHE_KEY = "fitcoach:pattern-cache";
const MAX_HISTORY_SESSIONS = 100; // Keep last 100 sessions for analysis

/** A sequence of exercises from one training session */
interface SessionSequence {
  exercises: string[];
  muscleGroup: string;
  timestamp: number;
}

/** A pattern: when exercise A appears, exercise B often follows */
interface SequencePattern {
  fromExercise: string;
  toExercise: string;
  frequency: number; // Times this transition occurred
  confidence: number; // 0-1, based on frequency
  lastOccurred: number; // Timestamp
}

/** Statistical next exercise result */
export interface LikelyNextExercise {
  name: string;
  frequency: number;
  confidence: number; // 0-1
  lastUsed: Date;
  // Context
  sameMuscleGroup: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Sequence Recording
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Record a training session's exercise sequence
 * Call this when finishing or saving a session
 */
export function recordSessionSequence(
  exercises: string[],
  muscleGroup: string
): void {
  if (typeof window === "undefined" || exercises.length < 2) return;

  try {
    const history: SessionSequence[] = JSON.parse(
      localStorage.getItem(SEQUENCE_HISTORY_KEY) || "[]"
    );

    // Add new session
    history.push({
      exercises: [...exercises], // Copy
      muscleGroup,
      timestamp: Date.now(),
    });

    // Trim to max
    if (history.length > MAX_HISTORY_SESSIONS) {
      history.shift();
    }

    localStorage.setItem(SEQUENCE_HISTORY_KEY, JSON.stringify(history));

    // Rebuild pattern cache
    rebuildPatternCache(history);
  } catch {
    // Fail silently
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Pattern Analysis
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Rebuild the pattern cache from history
 * This is computationally light enough to do on every record
 */
function rebuildPatternCache(history: SessionSequence[]): void {
  const patternMap = new Map<string, SequencePattern>();

  // Analyze each session
  history.forEach((session) => {
    // Look at consecutive pairs
    for (let i = 0; i < session.exercises.length - 1; i++) {
      const from = session.exercises[i];
      const to = session.exercises[i + 1];
      const key = `${from}→${to}`;

      const existing = patternMap.get(key);
      if (existing) {
        existing.frequency++;
        existing.lastOccurred = Math.max(
          existing.lastOccurred,
          session.timestamp
        );
      } else {
        patternMap.set(key, {
          fromExercise: from,
          toExercise: to,
          frequency: 1,
          confidence: 0, // Calculated later
          lastOccurred: session.timestamp,
        });
      }
    }
  });

  // Calculate confidence scores
  // Confidence = frequency / max frequency for this "from" exercise
  const fromExerciseFreq = new Map<string, number>();

  patternMap.forEach((pattern) => {
    const current = fromExerciseFreq.get(pattern.fromExercise) || 0;
    fromExerciseFreq.set(
      pattern.fromExercise,
      current + pattern.frequency
    );
  });

  patternMap.forEach((pattern) => {
    const totalFrom = fromExerciseFreq.get(pattern.fromExercise) || 1;
    pattern.confidence = pattern.frequency / totalFrom;
  });

  // Store cache
  const patterns = Array.from(patternMap.values());
  localStorage.setItem(PATTERN_CACHE_KEY, JSON.stringify(patterns));
}

// ─────────────────────────────────────────────────────────────────────────────
// Prediction API
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Get likely next exercises based on historical patterns
 * This is PURELY STATISTICAL - no AI, no recommendations
 *
 * @param currentExercise Current exercise name
 * @param muscleGroup Current muscle group (for filtering)
 * @param excludeExercises Exercises to exclude (already in session)
 * @returns Array of likely next exercises, sorted by confidence
 */
export function getLikelyNextExercises(
  currentExercise: string,
  muscleGroup: string,
  excludeExercises: string[] = []
): LikelyNextExercise[] {
  if (typeof window === "undefined") return [];

  try {
    const patterns: SequencePattern[] = JSON.parse(
      localStorage.getItem(PATTERN_CACHE_KEY) || "[]"
    );

    // Filter patterns starting from current exercise
    const relevant = patterns.filter(
      (p) =>
        p.fromExercise === currentExercise &&
        !excludeExercises.includes(p.toExercise)
    );

    // Sort by frequency (not just confidence - we want popular transitions)
    relevant.sort((a, b) => b.frequency - a.frequency);

    // Return top results
    return relevant.slice(0, 5).map((p) => ({
      name: p.toExercise,
      frequency: p.frequency,
      confidence: p.confidence,
      lastUsed: new Date(p.lastOccurred),
      sameMuscleGroup: true, // Simplified - would check exercise data
    }));
  } catch {
    return [];
  }
}

/**
 * Get exercise sequences from history for the same muscle group
 * Useful for "what do people typically do for chest?" type queries
 */
export function getCommonSequencesForMuscle(
  muscleGroup: string,
  limit: number = 3
): string[][] {
  if (typeof window === "undefined") return [];

  try {
    const history: SessionSequence[] = JSON.parse(
      localStorage.getItem(SEQUENCE_HISTORY_KEY) || "[]"
    );

    // Filter by muscle group, sort by recency
    const relevant = history
      .filter((h) => h.muscleGroup === muscleGroup)
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);

    return relevant.map((h) => h.exercises);
  } catch {
    return [];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Current Session Tracking
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Get the current session's exercise order
 */
export function getCurrentSessionSequence(): string[] {
  // Import dynamically to avoid circular deps
  const { useWorkoutSession } = require("@/stores/workoutSession");
  return useWorkoutSession.getState().exercises.map((e: {name: string}) => e.name);
}

/**
 * Check if a pattern exists: does exercise A often lead to exercise B?
 */
export function hasPattern(fromExercise: string, toExercise: string): boolean {
  if (typeof window === "undefined") return false;

  try {
    const patterns: SequencePattern[] = JSON.parse(
      localStorage.getItem(PATTERN_CACHE_KEY) || "[]"
    );

    const pattern = patterns.find(
      (p) => p.fromExercise === fromExercise && p.toExercise === toExercise
    );

    return (pattern?.frequency || 0) >= 2; // At least 2 occurrences
  } catch {
    return false;
  }
}

/**
 * Get all exercises that commonly follow a given exercise
 * Returns empty array if no data
 */
export function getCommonFollowers(exerciseName: string): string[] {
  if (typeof window === "undefined") return [];

  try {
    const patterns: SequencePattern[] = JSON.parse(
      localStorage.getItem(PATTERN_CACHE_KEY) || "[]"
    );

    return patterns
      .filter((p) => p.fromExercise === exerciseName && p.frequency >= 2)
      .sort((a, b) => b.frequency - a.frequency)
      .map((p) => p.toExercise);
  } catch {
    return [];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Statistics
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Get statistics about sequence data
 */
export function getSequenceStats(): {
  totalSessions: number;
  totalPatterns: number;
  mostCommonTransition: { from: string; to: string; count: number } | null;
} {
  if (typeof window === "undefined") {
    return { totalSessions: 0, totalPatterns: 0, mostCommonTransition: null };
  }

  try {
    const history: SessionSequence[] = JSON.parse(
      localStorage.getItem(SEQUENCE_HISTORY_KEY) || "[]"
    );
    const patterns: SequencePattern[] = JSON.parse(
      localStorage.getItem(PATTERN_CACHE_KEY) || "[]"
    );

    const mostCommon = patterns.sort((a, b) => b.frequency - a.frequency)[0];

    return {
      totalSessions: history.length,
      totalPatterns: patterns.length,
      mostCommonTransition: mostCommon
        ? {
            from: mostCommon.fromExercise,
            to: mostCommon.toExercise,
            count: mostCommon.frequency,
          }
        : null,
    };
  } catch {
    return { totalSessions: 0, totalPatterns: 0, mostCommonTransition: null };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Hook for React Components
// ─────────────────────────────────────────────────────────────────────────────

import { useMemo } from "react";

/**
 * Hook to get likely next exercises in a React component
 */
export function useLikelyNextExercises(
  currentExercise: string | null,
  muscleGroup: string | null,
  existingExercises: string[]
): LikelyNextExercise[] {
  return useMemo(() => {
    if (!currentExercise || !muscleGroup) return [];
    return getLikelyNextExercises(currentExercise, muscleGroup, existingExercises);
  }, [currentExercise, muscleGroup, existingExercises.join(",")]);
}
