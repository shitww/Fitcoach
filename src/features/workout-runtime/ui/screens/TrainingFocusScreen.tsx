/**
 * TrainingFocusScreen - Phase 8.2 Core Screen
 * 
 * 核心原则：
 * ✔ 单屏只做一件事：记录当前组
 * ✔ 所有信息围绕"当前 set"
 * ✔ 不允许跨 exercise 信息干扰
 * 
 * 禁止：
 * ❌ 不展示数据分析
 * ❌ 不展示趋势
 * ❌ 不展示历史
 * ❌ 不展示卡片列表
 *
 * @module TrainingFocusScreen
 * @version 8.2.0
 */

"use client";

import { memo, useMemo } from "react";
import { useSessionContext } from "../../domain/sessionContextEngine";
import { useWorkoutCommands } from "../../commands/dispatcher";
import { buildCurrentSetProjection } from "../../projections/CurrentSetProjection";

// Sub-components
import { ExerciseHero } from "../components/current-set/ExerciseHero";
import { CurrentSetTerminal } from "../components/current-set/CurrentSetTerminal";

const TrainingFocusScreen = memo(function TrainingFocusScreen() {
  // ───────────────────────────────────────────────────────────────────────────
  // Data Layer: Only SessionContext
  // ───────────────────────────────────────────────────────────────────────────
  const context = useSessionContext();
  const { dispatch } = useWorkoutCommands();

  // ───────────────────────────────────────────────────────────────────────────
  // Projection Layer: Current Set Only
  // ───────────────────────────────────────────────────────────────────────────
  const currentSet = useMemo(
    () =>
      buildCurrentSetProjection(
        context.exercises as { name: string; sets: { weight?: number; reps?: number; completed?: boolean }[] }[],
        context.activeExercise,
        context.machineState
      ),
    [context.exercises, context.activeExercise, context.machineState]
  );

  // ───────────────────────────────────────────────────────────────────────────
  // Handlers: Command Layer Only
  // ───────────────────────────────────────────────────────────────────────────
  const handleCompleteSet = (weight: number, reps: number) => {
    dispatch({
      type: "COMPLETE_SET",
      payload: {
        exerciseName: currentSet.exerciseName || "",
        weight,
        reps,
        rir: 0,
        autoRest: true,
        restDuration: 90,
      },
    });
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Render: Focused Layout
  // ───────────────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full gap-4 p-4 overflow-hidden">
      {/* Exercise Identity - Hero */}
      <ExerciseHero
        name={currentSet.exerciseName}
        setIndex={currentSet.setIndex}
        totalSets={currentSet.totalSets}
      />

      {/* Current Set - Core Interaction (ONLY THIS) */}
      <div className="flex-1 flex flex-col justify-center px-4">
        <CurrentSetTerminal
          set={currentSet}
          onComplete={handleCompleteSet}
        />
      </div>
    </div>
  );
});

export default TrainingFocusScreen;
