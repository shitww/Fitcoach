/**
 * Session Snapshot Engine — 会话快照引擎
 *
 * 保存：肌群、动作、组数、计时器、容量
 * 任何刷新：恢复一致状态
 */

import { useWorkoutSession } from "@/stores/workoutSession";
import { useWorkoutTimer } from "@/stores/workoutTimer";

export interface SessionSnapshot {
  muscleGroup: string | null;
  exercises: {
    name: string;
    sets: { weight: number; reps: number; completed: boolean }[];
  }[];
  timerState: {
    phase: string;
    startedAt: number | null;
    elapsedMs: number;
    restEndAt: number | null;
  };
  totalVolume: number;
  totalSets: number;
  timestamp: number;
}

/** Capture a full session snapshot for persistence or transfer. */
export function captureSnapshot(): SessionSnapshot {
  const session = useWorkoutSession.getState();
  const timer = useWorkoutTimer.getState();

  const totalVolume = session.exercises.reduce(
    (sum, ex) => sum + ex.totalVolume, 0
  );
  const totalSets = session.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed && !s.isWarmup).length, 0
  );

  return {
    muscleGroup: session.activeMuscleGroup,
    exercises: session.exercises.map((ex) => ({
      name: ex.name,
      sets: ex.sets.map((s) => ({
        weight: s.weight,
        reps: s.reps,
        completed: s.completed,
      })),
    })),
    timerState: {
      phase: timer.machineState,
      startedAt: timer.startedAt,
      elapsedMs: timer.elapsedMs,
      restEndAt: timer.restTimer.endAt,
    },
    totalVolume,
    totalSets,
    timestamp: Date.now(),
  };
}

/** Restore session from snapshot (used on page load / refresh recovery). */
export function restoreFromSnapshot(snapshot: Partial<SessionSnapshot>): void {
  if (!snapshot.exercises || snapshot.exercises.length === 0) return;

  const session = useWorkoutSession.getState();
  const timer = useWorkoutTimer.getState();

  // Restore session exercises
  session.restoreSnapshot({
    exercises: snapshot.exercises.map((ex) => ({
      id: `snap_${Math.random().toString(36).slice(2, 8)}`,
      name: ex.name,
      sets: ex.sets.map((s, i) => ({
        id: `snap_set_${i}`,
        weight: s.weight,
        reps: s.reps,
        rir: null,
        isBodyweight: s.weight === 0,
        isFailure: false,
        estimated1RM: s.weight * (1 + s.reps / 30),
        completed: s.completed,
        createdAt: Date.now(),
      })),
      restTime: 90,
      totalVolume: ex.sets.reduce((sum, s) => sum + (s.completed ? s.weight * s.reps : 0), 0),
    })),
    activeMuscleGroup: snapshot.muscleGroup ?? null,
  });

  // Restore timer state if provided
  if (snapshot.timerState) {
    const ts = snapshot.timerState;
    if (ts.phase === "ACTIVE" || ts.phase === "RESTING") {
      timer.resumeTraining?.();
      if (ts.restEndAt && ts.restEndAt > Date.now()) {
        const remainingSec = Math.ceil((ts.restEndAt - Date.now()) / 1000);
        if (remainingSec > 0) {
          timer.startRest(remainingSec);
        }
      }
    }
  }
}

/** Check if there is a recoverable session. */
export function hasRecoverableSession(): boolean {
  const session = useWorkoutSession.getState();
  return session.exercises.length > 0;
}

/** Get snapshot summary for display in recovery prompt. */
export function getSnapshotSummary(): {
  exerciseCount: number;
  totalSets: number;
  totalVolume: number;
  muscleGroup: string | null;
} {
  const session = useWorkoutSession.getState();
  const totalSets = session.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed && !s.isWarmup).length, 0
  );
  const totalVolume = session.exercises.reduce((sum, ex) => sum + ex.totalVolume, 0);
  return {
    exerciseCount: session.exercises.length,
    totalSets,
    totalVolume,
    muscleGroup: session.activeMuscleGroup,
  };
}
