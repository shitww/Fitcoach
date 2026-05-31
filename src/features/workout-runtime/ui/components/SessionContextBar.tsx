"use client";

import { memo } from "react";
import { ArrowLeft, Activity, Clock, Dumbbell, Layers, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useWorkoutTimer, selectTrainingSeconds, selectWorkoutPhase } from "@/stores/workoutTimer";
import { useWorkoutSession, selectTotalVolume, selectCompletedSetCount } from "@/stores/workoutSession";
import { useShallow } from "zustand/shallow";
import { getMuscleGroupLabel } from "../../domain/muscleEngine";

/**
 * SessionContextBar — 固定顶部会话上下文栏
 *
 * 显示：当前肌群、动作数、总组数、训练时间、总容量
 * 始终可见。
 */
const SessionContextBar = memo(function SessionContextBar() {
  const router = useRouter();
  const phase = useWorkoutTimer(selectWorkoutPhase);
  const seconds = useWorkoutTimer(selectTrainingSeconds);
  const totalVolume = useWorkoutSession(selectTotalVolume);
  const completedSets = useWorkoutSession(selectCompletedSetCount);
  const { exercises, activeMuscleGroup } = useWorkoutSession(
    useShallow((s) => ({
      exercises: s.exercises,
      activeMuscleGroup: s.activeMuscleGroup,
    }))
  );

  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const timeDisplay = `${m}:${String(s).padStart(2, "0")}`;

  const muscleLabel = getMuscleGroupLabel(activeMuscleGroup);
  const exerciseCount = exercises.filter((e) =>
    e.sets.some((st) => st.completed && !st.isWarmup)
  ).length;

  const isActive = phase === "exercise" || phase === "rest";

  return (
    <header
      className="shrink-0 px-4 pt-4 pb-2 safe-top sticky top-0 z-20"
      style={{
        background: "linear-gradient(to bottom, rgb(var(--background)) 0%, rgb(var(--background) / 0.95) 80%, transparent 100%)",
      }}
    >
      {/* Top row: back + muscle group + timer */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => router.back()}
            className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center runtime-tap"
            style={{ background: "var(--rvl-surface-2)", border: "1px solid var(--rvl-border-subtle)" }}
            aria-label="返回"
          >
            <ArrowLeft className="w-4 h-4" style={{ color: "var(--rvl-text-med)" }} />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className="text-sm font-black truncate"
                style={{ color: "var(--rvl-text-hero)" }}
              >
                {muscleLabel}
              </span>
              {isActive && (
                <span
                  className="w-1.5 h-1.5 rounded-full animate-pulse"
                  style={{ background: "var(--rvl-active)" }}
                />
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-sm font-black tabular-nums shrink-0" style={{ color: "var(--rvl-active)" }}>
          <Activity className="w-3.5 h-3.5" />
          <span>{timeDisplay}</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="mt-2 flex items-center gap-3">
        <StatPill
          icon={<Dumbbell className="w-3 h-3" />}
          label={`${exerciseCount} 动作`}
          color="var(--rvl-text-high)"
        />
        <StatPill
          icon={<Layers className="w-3 h-3" />}
          label={`${completedSets} 组`}
          color="var(--rvl-text-high)"
        />
        <StatPill
          icon={<TrendingUp className="w-3 h-3" />}
          label={`${totalVolume >= 1000 ? `${(totalVolume / 1000).toFixed(1)}k` : totalVolume}kg`}
          color="var(--rvl-active)"
        />
      </div>
    </header>
  );
});

function StatPill({
  icon,
  label,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  color: string;
}) {
  return (
    <div
      className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold"
      style={{
        background: "var(--rvl-surface-2)",
        border: "1px solid var(--rvl-border-subtle)",
        color,
      }}
    >
      {icon}
      <span>{label}</span>
    </div>
  );
}

export default SessionContextBar;
