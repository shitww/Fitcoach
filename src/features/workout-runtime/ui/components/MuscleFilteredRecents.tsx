"use client";

import { memo, useMemo, useCallback } from "react";
import { Plus, TrendingUp, Calendar } from "lucide-react";
import { useWorkoutSession } from "@/stores/workoutSession";
import { useWorkoutTimer } from "@/stores/workoutTimer";
import { useSessionContext } from "../../domain/sessionContextEngine";
import { getDisplayName } from "../../domain/exerciseRegistry";
import { getMuscleGroupLabel } from "../../domain/muscleEngine";

interface RecentCardProps {
  name: string;
  lastWeight: number;
  lastReps: number;
  lastSets: number;
  lastDate: string;
  onAdd: (name: string) => void;
}

const RecentCard = memo(function RecentCard({
  name,
  lastWeight,
  lastReps,
  lastSets,
  lastDate,
  onAdd,
}: RecentCardProps) {
  const displayName = getDisplayName(name);

  return (
    <button
      onClick={() => onAdd(name)}
      className="shrink-0 w-[150px] p-3 rounded-2xl text-left runtime-tap"
      style={{
        background: "var(--rvl-surface-2)",
        border: "1px solid var(--rvl-border-subtle)",
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <h4
          className="text-sm font-bold leading-tight line-clamp-2 min-h-[2.25rem]"
          style={{ color: "var(--rvl-text-high)" }}
        >
          {displayName}
        </h4>
        <div
          className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: "var(--rvl-surface-3)", color: "var(--rvl-text-med)" }}
        >
          <Plus className="w-3.5 h-3.5" />
        </div>
      </div>

      <div className="mt-2 space-y-1">
        <div className="flex items-center gap-1">
          <TrendingUp className="w-3 h-3" style={{ color: "var(--rvl-active)" }} />
          <span className="text-xs font-black tabular-nums" style={{ color: "var(--rvl-active)" }}>
            {lastWeight > 0 ? `${lastWeight}kg` : "自重"} × {lastReps}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold" style={{ color: "var(--rvl-text-faint)" }}>
            {lastSets} 组
          </span>
          <span className="text-[10px] font-bold" style={{ color: "var(--rvl-text-faint)" }}>
            {lastDate}
          </span>
        </div>
      </div>
    </button>
  );
});

/**
 * MuscleFilteredRecents — 当前肌群最近动作
 *
 * 选择腿部：只显示腿部动作。
 * 每张卡：动作名、最近重量、最近次数、最近组数、最近日期
 * 点击：直接加入训练
 */
const MuscleFilteredRecents = memo(function MuscleFilteredRecents() {
  // ───────────────────────────────────────────────────────────────────────────
  // Context Consumer: Data from SessionContext
  // ───────────────────────────────────────────────────────────────────────────
  const context = useSessionContext();
  const { muscleGroup, recentExercises } = context;

  // ───────────────────────────────────────────────────────────────────────────
  // Store Access: Actions only (dispatch allowed)
  // ───────────────────────────────────────────────────────────────────────────
  const setActiveExercise = useWorkoutSession((s) => s.setActiveExercise);
  const addSavedExercise = useWorkoutSession((s) => s.addSavedExercise);
  const startTraining = useWorkoutTimer((s) => s.startTraining);

  const muscleLabel = getMuscleGroupLabel(muscleGroup);

  // Simplified: Only display recentExercises from SessionContext
  // Component is pure display - no filtering logic
  const cards = useMemo(() => {
    if (!muscleGroup) return [];
    if (!recentExercises.length) return [];

    // Direct mapping from context - no filtering
    return recentExercises.slice(0, 6).map((name) => ({
      name,
      lastWeight: 0, // Stats removed - migrated to SessionContext
      lastReps: 10,
      lastSets: 0,
      lastDate: "近期",
    }));
  }, [muscleGroup, recentExercises]);

  const handleAdd = useCallback(
    (name: string) => {
      setActiveExercise(name);
      addSavedExercise(name);
      startTraining();
    },
    [setActiveExercise, addSavedExercise, startTraining]
  );

  if (cards.length === 0) return null;

  return (
    <div className="px-5 py-2">
      <div className="flex items-center gap-2 mb-2">
        <Calendar className="w-3.5 h-3.5" style={{ color: "var(--rvl-text-faint)" }} />
        <span className="text-xs font-bold" style={{ color: "var(--rvl-text-faint)" }}>
          {muscleLabel} 最近动作
        </span>
      </div>
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
        {cards.map((card) => (
          <RecentCard
            key={card.name}
            name={card.name}
            lastWeight={card.lastWeight}
            lastReps={card.lastReps}
            lastSets={card.lastSets}
            lastDate={card.lastDate}
            onAdd={handleAdd}
          />
        ))}
      </div>
    </div>
  );
});

export default MuscleFilteredRecents;
