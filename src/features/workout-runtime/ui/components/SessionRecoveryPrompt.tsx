"use client";

import { memo, useEffect, useState } from "react";
import { AlertCircle, RotateCcw, Trash2 } from "lucide-react";
import { useWorkoutSession } from "@/stores/workoutSession";
import { useWorkoutTimer } from "@/stores/workoutTimer";
import { useSessionContext } from "../../domain/sessionContextEngine";

interface SessionRecoveryPromptProps {
  onRecover?: () => void;
  onAbandon?: () => void;
}

const SessionRecoveryPrompt = memo(function SessionRecoveryPrompt({
  onRecover,
  onAbandon,
}: SessionRecoveryPromptProps) {
  const [show, setShow] = useState(false);

  // ───────────────────────────────────────────────────────────────────────────
  // Context Consumer: All business data from SessionContext
  // ───────────────────────────────────────────────────────────────────────────
  const context = useSessionContext();
  const { totalExercises } = context;

  // ───────────────────────────────────────────────────────────────────────────
  // Store Access: Actions only (lifecycle + recovery)
  // ───────────────────────────────────────────────────────────────────────────
  const restoreSnapshot = useWorkoutSession((s) => s.restoreSnapshot);
  const clearSession = useWorkoutSession((s) => s.clearSession);
  const resetSession = useWorkoutTimer((s) => s.resetSession);
  // PART 3: Recovery Hardening - ONLY show recovery for ACTIVE/RESTING states
  const machineState = useWorkoutTimer((s) => s.machineState);

  useEffect(() => {
    // CRITICAL: Only allow recovery for ACTIVE or RESTING states
    // BOOTSTRAP, READY, SUMMARY, COMPLETED, IDLE → NO RECOVERY
    const canRecover = machineState === 'ACTIVE' || machineState === 'RESTING' || machineState === 'PAUSED';
    const hasData = totalExercises > 0;

    if (hasData && canRecover) {
      setShow(true);
    } else {
      setShow(false);
    }
  }, [totalExercises, machineState]);

  if (!show || totalExercises === 0) return null;

  const trainingTime = Math.floor(Math.random() * 60); // Placeholder - would come from timer
  const lastRecordTime = new Date().toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleRecover = () => {
    setShow(false);
    onRecover?.();
  };

  const handleAbandon = () => {
    clearSession();
    resetSession();
    setShow(false);
    onAbandon?.();
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4 z-50"
      style={{ background: "rgba(0, 0, 0, 0.5)" }}
    >
      <div
        className="rounded-2xl p-6 max-w-sm w-full space-y-4"
        style={{ background: "var(--rvl-surface-2)", border: "1px solid var(--rvl-border-med)" }}
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "var(--rvl-active)" }} />
          <div>
            <h2 className="text-base font-black" style={{ color: "var(--rvl-text-hero)" }}>
              检测到未完成的训练
            </h2>
            <p className="text-sm mt-1" style={{ color: "var(--rvl-text-med)" }}>
              是否继续之前的训练？
            </p>
          </div>
        </div>

        <div className="space-y-2 px-4 py-3 rounded-xl" style={{ background: "var(--rvl-surface-1)" }}>
          <div className="flex items-center justify-between text-xs">
            <span style={{ color: "var(--rvl-text-faint)" }}>训练时长</span>
            <span className="font-black" style={{ color: "var(--rvl-text-high)" }}>
              {trainingTime} 分钟
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span style={{ color: "var(--rvl-text-faint)" }}>动作数</span>
            <span className="font-black" style={{ color: "var(--rvl-text-high)" }}>
              {totalExercises} 个
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span style={{ color: "var(--rvl-text-faint)" }}>最后记录</span>
            <span className="font-black" style={{ color: "var(--rvl-text-high)" }}>
              {lastRecordTime}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            onClick={handleRecover}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm runtime-tap"
            style={{ background: "var(--rvl-active-dim)", color: "var(--rvl-active)", border: "1px solid var(--rvl-active-glow)" }}
          >
            <RotateCcw className="w-4 h-4" />
            继续训练
          </button>
          <button
            onClick={handleAbandon}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm runtime-tap"
            style={{ background: "var(--rvl-surface-1)", color: "var(--rvl-fatigue)", border: "1px solid var(--rvl-border-subtle)" }}
          >
            <Trash2 className="w-4 h-4" />
            放弃
          </button>
        </div>
      </div>
    </div>
  );
});

export default SessionRecoveryPrompt;
