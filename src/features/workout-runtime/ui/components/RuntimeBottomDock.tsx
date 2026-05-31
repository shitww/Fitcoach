"use client";

import { memo, useCallback, useMemo } from "react";
import { Plus, Mic, StickyNote, CheckCircle, Activity } from "lucide-react";
import { useWorkoutCommands } from "../../commands";
import { useWorkoutTimer } from "@/stores/workoutTimer";
import { useWorkoutSession } from "@/stores/workoutSession";

/**
 * CenterClock — floating duration display in dock center.
 * Isolated sub-component to prevent parent re-renders.
 * LAYER 4 FIX: Direct store subscription (primitive selector)
 */
const CenterClock = memo(function CenterClock() {
  const trainingDuration = useWorkoutTimer((s) => s.trainingDuration);
  const seconds = trainingDuration;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const display = `${m}:${String(s).padStart(2, "0")}`;

  return (
    <div className="flex flex-col items-center justify-center min-w-[60px]">
      <div className="flex items-center gap-1">
        <Activity className="w-3 h-3" style={{ color: "var(--rvl-active)" }} />
        <span className="text-xs font-black tabular-nums" style={{ color: "var(--rvl-text-high)" }}>
          {display}
        </span>
      </div>
      <span className="text-[9px] font-bold" style={{ color: "var(--rvl-text-faint)" }}>
        训练时长
      </span>
    </div>
  );
});

interface DockButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  variant?: "default" | "primary" | "finish";
}

const DockButton = memo(function DockButton({ icon, label, onClick, variant = "default" }: DockButtonProps) {
  const isFinish = variant === "finish";
  const isPrimary = variant === "primary";

  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-1 runtime-tap min-w-[44px] min-h-[44px]"
      aria-label={label}
    >
      <div
        className="w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200"
        style={{
          background: isFinish
            ? "var(--rvl-complete-dim)"
            : isPrimary
              ? "var(--rvl-active-dim)"
              : "var(--rvl-surface-2)",
          color: isFinish
            ? "var(--rvl-complete)"
            : isPrimary
              ? "var(--rvl-active)"
              : "var(--rvl-text-med)",
          border: isFinish
            ? "1px solid var(--rvl-complete-glow)"
            : isPrimary
              ? "1px solid var(--rvl-active-glow)"
              : "1px solid var(--rvl-border-subtle)",
        }}
      >
        {icon}
      </div>
      <span
        className="text-[9px] font-bold tracking-wide"
        style={{ color: isFinish ? "var(--rvl-complete)" : isPrimary ? "var(--rvl-active)" : "var(--rvl-text-faint)" }}
      >
        {label}
      </span>
    </button>
  );
});

/**
 * FinishWorkoutButton — subdued finish CTA, no bright green.
 * LAYER 4 FIX: Direct store subscription with derived value
 */
const FinishWorkoutButton = memo(function FinishWorkoutButton({ onFinish }: { onFinish: () => void }) {
  const exercises = useWorkoutSession((s) => s.exercises);
  const completedSets = useMemo(() =>
    exercises.reduce((sum, e) => sum + e.sets.filter(s => s.completed).length, 0),
    [exercises]
  );
  const canFinish = completedSets > 0;

  return (
    <button
      onClick={onFinish}
      disabled={!canFinish}
      className="flex flex-col items-center justify-center gap-1 runtime-tap min-w-[44px] min-h-[44px]"
      aria-label="完成训练"
    >
      <div
        className="w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200"
        style={{
          background: canFinish ? "var(--rvl-complete-dim)" : "var(--rvl-surface-1)",
          color: canFinish ? "var(--rvl-complete)" : "var(--rvl-text-faint)",
          border: canFinish ? "1px solid var(--rvl-complete-glow)" : "1px solid var(--rvl-border-subtle)",
          opacity: canFinish ? 1 : 0.5,
        }}
      >
        <CheckCircle className="w-5 h-5" />
      </div>
      <span
        className="text-[9px] font-bold tracking-wide"
        style={{ color: canFinish ? "var(--rvl-complete)" : "var(--rvl-text-faint)" }}
      >
        完成
      </span>
    </button>
  );
});

/**
 * RuntimeBottomDock
 *
 * Glass-morphism floating dock at bottom.
 * Safe-area aware, iOS-native feel.
 *
 * Structure:
 * [ + 动作 ]     [ 语音 ]    [ 42:03 ]    [ 备注 ]    [ 完成 ]
 */
interface RuntimeBottomDockProps {
  onOpenCommandCenter?: () => void;
}

/**
 * RuntimeBottomDock
 * LAYER 4 FIX: Direct store subscription (primitive selector)
 */
const RuntimeBottomDock = memo(function RuntimeBottomDock({ onOpenCommandCenter }: RuntimeBottomDockProps) {
  const { dispatch } = useWorkoutCommands();
  const machineState = useWorkoutTimer((s) => s.machineState);

  const handleAddSet = useCallback(() => {
    const result = dispatch({
      type: "COMPLETE_SET",
      payload: {
        exerciseName: "", // Will use active exercise
        weight: "",
        reps: "",
      }
    });
    if (!result.ok) {
      // eslint-disable-next-line no-console
      console.log("[Runtime] Quick-add set failed:", result.error);
    }
  }, [dispatch]);

  const handleVoice = useCallback(() => {
    // AI extension: Voice Log placeholder
    // eslint-disable-next-line no-console
    console.log("[AI Extension] Voice log triggered");
  }, []);

  const handleNote = useCallback(() => {
    const note = prompt("训练备注:");
    if (note !== null) {
      // Note: setTrainingNotes not in Command Layer yet - skip for now
      // eslint-disable-next-line no-console
      console.log("[Note]", note);
    }
  }, []);

  const handleFinish = useCallback(() => {
    if (confirm("确定完成本次训练？")) {
      dispatch({ type: "FINISH_WORKOUT" });
    }
  }, [dispatch]);

  // Unified State Machine: Show dock for ACTIVE, RESTING, or PAUSED
  const isActive = machineState === "ACTIVE" || machineState === "RESTING" || machineState === "PAUSED";

  if (!isActive) return null;

  return (
    <div
      className="shrink-0 px-5 pt-3 pb-5 safe-bottom runtime-dock"
      style={{
        background:
          "linear-gradient(to top, rgb(var(--background) / 0.95) 0%, rgb(var(--background) / 0.7) 60%, transparent 100%)",
      }}
    >
      <div
        className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl"
        style={{
          background: "var(--surface-glass)",
          border: "1px solid var(--border-subtle)",
          backdropFilter: "blur(20px) saturate(1.3)",
          WebkitBackdropFilter: "blur(20px) saturate(1.3)",
        }}
      >
        <DockButton
          icon={<Plus className="w-5 h-5" />}
          label="添加"
          onClick={onOpenCommandCenter ?? handleAddSet}
          variant="primary"
        />
        <DockButton icon={<Mic className="w-5 h-5" />} label="语音" onClick={handleVoice} />

        {/* Center: training duration */}
        <div className="flex-1 flex justify-center">
          <CenterClock />
        </div>

        <DockButton icon={<StickyNote className="w-5 h-5" />} label="备注" onClick={handleNote} />
        <FinishWorkoutButton onFinish={handleFinish} />
      </div>
    </div>
  );
});

export default RuntimeBottomDock;
