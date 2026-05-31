"use client";

import { memo } from "react";
import { Clock, Dumbbell, Trophy, TrendingUp, CheckCircle, Home } from "lucide-react";
import { useRouter } from "next/navigation";
import { useWorkoutSession } from "@/stores/workoutSession";
import { useWorkoutTimer } from "@/stores/workoutTimer";
import { useSessionContext } from "../../domain/sessionContextEngine";

interface WorkoutSummaryScreenProps {
  visible: boolean;
  onClose?: () => void;
}

const WorkoutSummaryScreen = memo(function WorkoutSummaryScreen({
  visible,
  onClose,
}: WorkoutSummaryScreenProps) {
  const router = useRouter();

  // ───────────────────────────────────────────────────────────────────────────
  // Context Consumer: All statistics from SessionContext
  // ───────────────────────────────────────────────────────────────────────────
  const context = useSessionContext();
  const {
    totalExercises,
    completedExerciseCount,
    totalSets,
    totalVolume,
    elapsedMinutes,
  } = context;

  // ───────────────────────────────────────────────────────────────────────────
  // Store Access: Actions only
  // ───────────────────────────────────────────────────────────────────────────
  const prResult = useWorkoutSession((s) => s.prResult);
  const resetSession = useWorkoutTimer((s) => s.resetSession);

  if (!visible) return null;

  const handleReturnHome = () => {
    resetSession(); // CRITICAL FIX: Reset session state to prevent popup on next visit
    router.push("/");
    onClose?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0, 0, 0, 0.6)" }}
    >
      <div
        className="rounded-3xl p-8 max-w-sm w-full space-y-6"
        style={{
          background: "var(--rvl-surface-2)",
          border: "1px solid var(--rvl-border-med)",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
        }}
      >
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="text-5xl mb-3">🎉</div>
          <h1 className="text-2xl font-black" style={{ color: "var(--rvl-text-hero)" }}>
            训练完成！
          </h1>
          <p className="text-sm" style={{ color: "var(--rvl-text-med)" }}>
            很好的训练。继续保持！
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Duration */}
          <div
            className="rounded-2xl p-4 space-y-1"
            style={{ background: "var(--rvl-surface-1)" }}
          >
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" style={{ color: "var(--rvl-active)" }} />
              <span className="text-[10px] font-bold" style={{ color: "var(--rvl-text-faint)" }}>
                训练时长
              </span>
            </div>
            <div className="text-lg font-black" style={{ color: "var(--rvl-text-hero)" }}>
              {elapsedMinutes} 分钟
            </div>
          </div>

          {/* Exercises */}
          <div
            className="rounded-2xl p-4 space-y-1"
            style={{ background: "var(--rvl-surface-1)" }}
          >
            <div className="flex items-center gap-1.5">
              <Dumbbell className="w-4 h-4" style={{ color: "var(--rvl-active)" }} />
              <span className="text-[10px] font-bold" style={{ color: "var(--rvl-text-faint)" }}>
                动作数
              </span>
            </div>
            <div className="text-lg font-black" style={{ color: "var(--rvl-text-hero)" }}>
              {completedExerciseCount} 个
            </div>
          </div>

          {/* Sets */}
          <div
            className="rounded-2xl p-4 space-y-1"
            style={{ background: "var(--rvl-surface-1)" }}
          >
            <div className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4" style={{ color: "var(--rvl-complete)" }} />
              <span className="text-[10px] font-bold" style={{ color: "var(--rvl-text-faint)" }}>
                总组数
              </span>
            </div>
            <div className="text-lg font-black" style={{ color: "var(--rvl-text-hero)" }}>
              {totalSets} 组
            </div>
          </div>

          {/* Volume */}
          <div
            className="rounded-2xl p-4 space-y-1"
            style={{ background: "var(--rvl-surface-1)" }}
          >
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" style={{ color: "var(--rvl-active)" }} />
              <span className="text-[10px] font-bold" style={{ color: "var(--rvl-text-faint)" }}>
                总容量
              </span>
            </div>
            <div className="text-lg font-black" style={{ color: "var(--rvl-text-hero)" }}>
              {totalVolume.toLocaleString()} kg
            </div>
          </div>
        </div>

        {/* PR Badge */}
        {prResult && (
          <div
            className="rounded-2xl p-4 flex items-center gap-3"
            style={{ background: "var(--rvl-complete-dim)", border: "1px solid var(--rvl-complete-glow)" }}
          >
            <Trophy className="w-5 h-5 shrink-0" style={{ color: "var(--rvl-complete)" }} />
            <div>
              <div className="text-xs font-bold" style={{ color: "var(--rvl-text-faint)" }}>
                新 PR
              </div>
              <div className="text-sm font-black" style={{ color: "var(--rvl-complete)" }}>
                {prResult.display}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={handleReturnHome}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl font-bold text-sm runtime-tap"
            style={{
              background: "var(--rvl-active-dim)",
              color: "var(--rvl-active)",
              border: "1px solid var(--rvl-active-glow)",
            }}
          >
            <Home className="w-4 h-4" />
            返回首页
          </button>
        </div>

        {/* Footer */}
        <div className="text-center text-[10px]" style={{ color: "var(--rvl-text-faint)" }}>
          训练记录已自动保存
        </div>
      </div>
    </div>
  );
});

export default WorkoutSummaryScreen;
