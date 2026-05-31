/**
 * ScreenRouter - Phase 8.2
 * 
 * 统一 Runtime UI 状态分发器
 * 
 * 规则：
 * switch(machineState):
 *   ACTIVE → TrainingFocusScreen
 *   RESTING → RestScreen
 *   COMPLETED → SummaryScreen
 *   IDLE → IdleScreen
 * 
 * 禁止：
 * ❌ UI 内部判断 state
 * ❌ 多处 switch state
 *
 * @module ScreenRouter
 * @version 8.2.0
 */

"use client";

import { memo, lazy, Suspense } from "react";
import type { RuntimeState } from "@/stores/workoutTimer";

// Lazy load screens for performance
const TrainingFocusScreen = lazy(() => import("../screens/TrainingFocusScreen"));
const RestScreen = lazy(() => import("../screens/RestScreen"));
const WorkoutSummaryScreen = lazy(() => import("./WorkoutSummaryScreen"));
const WorkoutBootstrapSheet = lazy(() => import("./WorkoutBootstrapSheet"));

interface ScreenRouterProps {
  state: RuntimeState;
}

const IdleScreen = memo(function IdleScreen() {
  return (
    <div className="flex flex-col h-full items-center justify-center p-4">
      <div className="text-lg text-[var(--rvl-text-med)] mb-4">准备开始训练</div>
      <div className="text-sm text-[var(--rvl-text-low)]">
        点击右下角按钮添加动作
      </div>
    </div>
  );
});

export const ScreenRouter = memo(function ScreenRouter({ state }: ScreenRouterProps) {
  // Single source of truth for screen routing
  // No UI component should switch on machineState independently
  switch (state) {
    case "IDLE":
      return (
        <Suspense fallback={<div className="p-4">加载中...</div>}>
          <IdleScreen />
        </Suspense>
      );

    case "ACTIVE":
      return (
        <Suspense fallback={<div className="p-4">加载中...</div>}>
          <TrainingFocusScreen />
        </Suspense>
      );

    case "RESTING":
      return (
        <Suspense fallback={<div className="p-4">加载中...</div>}>
          <RestScreen />
        </Suspense>
      );

    case "PAUSED":
      // Paused uses same screen as active, with overlay
      return (
        <Suspense fallback={<div className="p-4">加载中...</div>}>
          <TrainingFocusScreen />
        </Suspense>
      );

    case "COMPLETED":
      return (
        <Suspense fallback={<div className="p-4">加载中...</div>}>
          <WorkoutSummaryScreen />
        </Suspense>
      );

    default:
      return <IdleScreen />;
  }
});
