"use client";

import { Suspense, lazy, useState, useCallback, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useWorkoutCommands } from "../../commands";
import { useSessionContext } from "../../domain/sessionContextEngine";
import WorkoutInstantShell from "./WorkoutInstantShell";
import RuntimeBottomDock from "../components/RuntimeBottomDock";
import FloatingRestTimer from "../components/FloatingRestTimer";
import WorkoutBootstrapSheet from "../components/WorkoutBootstrapSheet";
import ExerciseCommandCenter from "../components/ExerciseCommandCenter";
import SessionRecoveryPrompt from "../components/SessionRecoveryPrompt";
import WorkoutSummaryScreen from "../components/WorkoutSummaryScreen";

// NEW: Training Context Intelligence Components
import SessionInformationCenter from "../components/SessionInformationCenter";
import NextActionPanel from "../components/NextActionPanel";
import TrainingCompanionV2 from "../components/TrainingCompanionV2";
import SessionTimeline from "../components/SessionTimeline";

// Phase 8.2: Screen Router for state-based routing
import { ScreenRouter } from "../components/ScreenRouter";

// Lazy-loaded components
const ExerciseRuntimeCard = lazy(() => import("../components/ExerciseRuntimeCard"));
const MuscleFilteredRecents = lazy(() => import("../components/MuscleFilteredRecents"));

function RuntimeSkeleton() {
  return (
    <div className="px-5 py-4 space-y-4 animate-pulse">
      <div className="h-10 w-full rounded-xl" style={{ background: "var(--rvl-surface-2)" }} />
      <div className="h-24 w-full rounded-2xl" style={{ background: "var(--rvl-surface-1)" }} />
      <div className="h-[60vh] w-full rounded-2xl" style={{ background: "var(--rvl-surface-1)" }} />
    </div>
  );
}

function SectionSkeleton({ height = 80 }: { height?: number }) {
  return (
    <div className="px-5 py-2 animate-pulse">
      <div className="rounded-2xl" style={{ height, background: "var(--rvl-surface-1)" }} />
    </div>
  );
}

/**
 * WorkoutRuntimeShell — Training Context Engine Shell
 *
 * FIXED FLOW:
 * 1. User arrives → BootstrapSheet (select muscle)
 * 2. Select muscle → startTraining() + open CommandCenter
 * 3. Select exercise → Card appears immediately (even before first set)
 * 4. Log set → Card updates with data
 * 5. Continue training...
 */
export default function WorkoutRuntimeShell() {
  // ───────────────────────────────────────────────────────────────────────────
  // SessionContext: All business context data
  // ───────────────────────────────────────────────────────────────────────────
  const context = useSessionContext();
  const {
    exercises,
    activeExercise,
    muscleGroup,
    exerciseCount,
    completedExerciseCount,
  } = context;

  // ───────────────────────────────────────────────────────────────────────────
  // Command Layer: All mutations through dispatch
  // ───────────────────────────────────────────────────────────────────────────
  const { dispatch } = useWorkoutCommands();
  const [showRestTimer, setShowRestTimer] = useState(true);
  const [commandCenterOpen, setCommandCenterOpen] = useState(false);
  const [hasStartedFromBootstrap, setHasStartedFromBootstrap] = useState(false);
  const searchParams = useSearchParams();

  const handleToggleRestTimer = useCallback(() => {
    setShowRestTimer((p) => !p);
  }, []);

  // All state from SessionContext (Governance v1.1 compliant)
  const { machineState } = context;
  const isResting = machineState === "RESTING";
  const hasExercises = exerciseCount > 0;
  const hasActiveExercise = !!activeExercise;
  const hasCompletedExercises = completedExerciseCount > 0;
  // Active states: ACTIVE, RESTING, PAUSED, SUMMARY (can interact with session)
  const isSessionActive = machineState === "ACTIVE" || machineState === "RESTING" || machineState === "PAUSED" || machineState === "SUMMARY";

  // Auto-start session when arriving with URL intent
  useEffect(() => {
    const hasIntent =
      searchParams.has("mg") ||
      searchParams.has("mode") ||
      searchParams.has("cardioType");

    // Only auto-start from IDLE, BOOTSTRAP, or COMPLETED states
    const canAutoStart = machineState === "IDLE" || machineState === "BOOTSTRAP" || machineState === "READY" || machineState === "COMPLETED";
    if (hasIntent && canAutoStart) {
      dispatch({ type: "START_TRAINING" });
    }
  }, [searchParams, machineState, dispatch]);

  // CRITICAL FIX: Handle muscle group selection → start training + open command center
  const handleMuscleGroupSelected = useCallback((group: string | null) => {
    if (group) {
      dispatch({ type: "SET_ACTIVE_MUSCLE_GROUP", payload: { muscleGroup: group } });
    }
    dispatch({ type: "START_TRAINING" }); // ← FIX: Immediately start session
    setCommandCenterOpen(true); // ← FIX: Immediately open action entry
    setHasStartedFromBootstrap(true);
  }, [dispatch]);

  return (
    <WorkoutInstantShell>
      <SessionRecoveryPrompt />
      <div className="flex flex-col min-h-full">
        {/* 1. Session Information Center — unified context display */}
        <div className="px-4 pt-2">
          <SessionInformationCenter />
        </div>

        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto no-scrollbar">
          {/* Bootstrap Sheet when truly idle (no muscle, no session) */}
          {!isSessionActive && !hasExercises && !hasActiveExercise && !hasStartedFromBootstrap && (
            <div className="pb-2">
              <Suspense fallback={<SectionSkeleton height={220} />}>
                <WorkoutBootstrapSheet
                  recents={[]}
                  onStart={handleMuscleGroupSelected}
                />
              </Suspense>
            </div>
          )}

          {/* FIXED: Show context area when session active OR has muscle group */}
          {(isSessionActive || muscleGroup) && (
            <>
              {/* 2. First Action Experience — when empty, show quick entry */}
              {!hasActiveExercise && !hasExercises && (
                <Suspense fallback={<SectionSkeleton height={200} />}>
                  <EmptyWithContext
                    muscleGroup={muscleGroup}
                    onOpenCommandCenter={() => setCommandCenterOpen(true)}
                  />
                </Suspense>
              )}

              {/* 3. Muscle Filtered Recents — current muscle group only */}
              <div className="shrink-0">
                <Suspense fallback={<SectionSkeleton height={100} />}>
                  <MuscleFilteredRecents />
                </Suspense>
              </div>

              {/* 5. Next Action Panel — statistical suggestions */}
              {hasActiveExercise && (
                <div className="shrink-0 px-5">
                  <NextActionPanel
                    onSelectExercise={(name) => {
                      dispatch({ type: "SET_ACTIVE_EXERCISE", payload: { exerciseName: name } });
                    }}
                  />
                </div>
              )}

              {/* 6. Training Companion V2 — context-aware messages */}
              <div className="shrink-0 px-5">
                <TrainingCompanionV2 />
              </div>

              {/* 7. Session Timeline — training progression */}
              {hasExercises && (
                <div className="shrink-0 px-5">
                  <SessionTimeline />
                </div>
              )}
            </>
          )}

          {/* Phase 8.2: Screen Router - State-based screen rendering (REPLACES old card stack) */}
          <div className="flex-1 min-h-0 overflow-hidden">
            <ScreenRouter state={machineState} />
          </div>
        </div>

        {/* 6. Floating Rest Timer (overlay, non-blocking) */}
        {isResting && showRestTimer && (
          <FloatingRestTimer onMinimize={handleToggleRestTimer} />
        )}

        {/* 7. Floating Runtime Dock */}
        <RuntimeBottomDock onOpenCommandCenter={() => setCommandCenterOpen(true)} />
      </div>

      {/* Exercise Command Center overlay */}
      <ExerciseCommandCenter
        open={commandCenterOpen}
        onClose={() => setCommandCenterOpen(false)}
      />

      {/* Workout Summary Screen - PART 4: Only shows when machineState === SUMMARY */}
      <WorkoutSummaryScreen visible={machineState === 'SUMMARY'} />
    </WorkoutInstantShell>
  );
}

/**
 * Empty state with context - shown when session active but no exercise selected yet.
 * Provides clear next actions instead of blank screen.
 */
function EmptyWithContext({ muscleGroup, onOpenCommandCenter }: { muscleGroup: string | null; onOpenCommandCenter: () => void }) {
  return (
    <div className="px-5 py-6 space-y-4">
      <div className="p-4 rounded-2xl" style={{ background: "var(--rvl-surface-1)", border: "1px solid var(--rvl-border-subtle)" }}>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm font-bold" style={{ color: "var(--rvl-text-high)" }}>
            {muscleGroup ? `${muscleGroup}训练` : "准备训练"}
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: "var(--rvl-active-dim)", color: "var(--rvl-active)" }}>
            选择第一个动作
          </span>
        </div>
        <p className="text-xs mb-3" style={{ color: "var(--rvl-text-faint)" }}>
          选择你今天要训练的第一个动作，开始记录
        </p>
        <button
          onClick={onOpenCommandCenter}
          className="w-full py-3 rounded-xl text-sm font-black runtime-tap"
          style={{ background: "var(--rvl-active-dim)", color: "var(--rvl-active)", border: "1px solid var(--rvl-active-glow)" }}
        >
          + 选择动作
        </button>
      </div>
    </div>
  );
}

function EmptyRuntimeState({ onOpenCommandCenter }: { onOpenCommandCenter: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center px-5">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
        style={{
          background: "var(--rvl-surface-2)",
          border: "1px solid var(--rvl-border-subtle)",
        }}
      >
        <span className="text-2xl">💪</span>
      </div>
      <p className="text-sm font-bold" style={{ color: "var(--rvl-text-high)" }}>
        开始你的训练
      </p>
      <p className="text-xs mt-1 mb-4" style={{ color: "var(--rvl-text-faint)" }}>
        点击下方按钮添加第一个动作
      </p>
      <button
        onClick={onOpenCommandCenter}
        className="px-6 py-2.5 rounded-xl text-sm font-black runtime-tap"
        style={{ background: "var(--rvl-active-dim)", color: "var(--rvl-active)", border: "1px solid var(--rvl-active-glow)" }}
      >
        + 添加动作
      </button>
    </div>
  );
}

function AddNextExerciseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 runtime-tap"
      style={{
        background: "var(--rvl-surface-1)",
        border: "2px dashed var(--rvl-border-subtle)",
        color: "var(--rvl-text-med)",
      }}
    >
      <span className="text-lg">+</span>
      <span className="text-sm font-bold">添加下一个动作</span>
    </button>
  );
}
