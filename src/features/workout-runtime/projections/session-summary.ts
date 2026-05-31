/**
 * SessionSummaryProjection
 *
 * Governance: Pure Function - Runtime State → Readonly ViewModel
 * No setState, no network, no localStorage, no mutation
 */

import type { SessionExercise, SessionSet } from "@/stores/workoutSession";

export interface SessionSummaryViewModel {
  readonly totalVolume: number;
  readonly totalSets: number;
  readonly completedSets: number;
  readonly duration: {
    readonly seconds: number;
    readonly formatted: string;
  };
  readonly prCount: number;
  readonly exerciseCount: number;
  readonly completedExerciseCount: number;
  readonly shareData: {
    readonly title: string;
    readonly description: string;
    readonly achievements: ReadonlyArray<string>;
  };
  readonly completionSummary: {
    readonly bestSetPerExercise: ReadonlyArray<{
      readonly exerciseName: string;
      readonly weight: number;
      readonly reps: number;
      readonly volume: number;
    }>;
    readonly muscleGroupsTrained: ReadonlyArray<string>;
    readonly intensityScore: number;
  };
}

/**
 * Pure Function: Calculate session summary from runtime state
 */
export function useSessionSummaryProjection(
  exercises: SessionExercise[],
  elapsedSeconds: number,
  _personalRecords?: unknown // Reserved for future hydration from Persistence
): SessionSummaryViewModel {
  // Total sets
  const totalSets = exercises.reduce((sum, ex) => sum + ex.sets.length, 0);

  // Completed sets (non-warmup)
  const completedSets = exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed && !s.isWarmup).length,
    0
  );

  // Total volume
  const totalVolume = exercises.reduce((vol, ex) => {
    const exerciseVolume = ex.sets.reduce((setVol, set) => {
      if (!set.completed || set.isWarmup || set.isBodyweight) return setVol;
      return setVol + set.weight * set.reps;
    }, 0);
    return vol + exerciseVolume;
  }, 0);

  // Format duration
  const durationMins = Math.floor(elapsedSeconds / 60);
  const durationSecs = elapsedSeconds % 60;

  // Exercise counts
  const exerciseCount = exercises.length;
  const completedExerciseCount = exercises.filter((ex) =>
    ex.sets.some((s) => s.completed && !s.isWarmup)
  ).length;

  // Find best set per exercise
  const bestSetPerExercise = exercises
    .map((ex) => {
      const workSets = ex.sets.filter((s) => s.completed && !s.isWarmup);
      if (workSets.length === 0) return null;

      // Best set = max volume (weight * reps)
      const best = workSets.reduce((best, set) => {
        const volume = set.weight * set.reps;
        const bestVolume = best.weight * best.reps;
        return volume > bestVolume ? set : best;
      }, workSets[0]);

      return {
        exerciseName: ex.name,
        weight: best.weight,
        reps: best.reps,
        volume: best.weight * best.reps,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  // Intensity score (sets per minute, capped at 10)
  const durationMinutes = elapsedSeconds / 60;
  const intensityScore =
    durationMinutes > 0
      ? Math.min(10, parseFloat((completedSets / durationMinutes).toFixed(1)))
      : 0;

  // Share data
  const shareData = {
    title: `训练完成！${completedSets} 组 · ${totalVolume}kg`,
    description: `完成了 ${exerciseCount} 个动作，总容量 ${totalVolume}kg`,
    achievements: [
      ...(completedSets >= 20 ? ["高容量训练"] : []),
      ...(totalVolume >= 10000 ? ["10吨挑战"] : []),
      ...(durationMins >= 60 ? ["耐力王者"] : []),
    ],
  };

  return {
    totalVolume,
    totalSets,
    completedSets,
    duration: {
      seconds: elapsedSeconds,
      formatted: `${durationMins}:${String(durationSecs).padStart(2, "0")}`,
    },
    prCount: 0, // Hydrated from Persistence Layer
    exerciseCount,
    completedExerciseCount,
    shareData,
    completionSummary: {
      bestSetPerExercise,
      muscleGroupsTrained: [], // Hydrated from Persistence Layer
      intensityScore,
    },
  };
}
