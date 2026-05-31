/**
 * RestScreen - Phase 8.3
 * 
 * 休息状态屏 - 信息压缩版
 * 
 * 只保留：
 * 1. 倒计时（最大）
 * 2. 上一组数据（weight × reps）
 * 3. 下一组建议（轻提示）
 * 
 * @module RestScreen
 * @version 8.3.0
 */

"use client";

import { memo, useMemo } from "react";
import { useSessionContext } from "../../domain/sessionContextEngine";
import { useWorkoutCommands } from "../../commands/dispatcher";
import { buildCurrentSetProjection } from "../../projections/CurrentSetProjection";

const RestScreen = memo(function RestScreen() {
  const context = useSessionContext();
  const { dispatch } = useWorkoutCommands();

  const currentSet = useMemo(
    () =>
      buildCurrentSetProjection(
        context.exercises as { name: string; sets: { weight?: number; reps?: number; completed?: boolean }[] }[],
        context.activeExercise,
        context.machineState
      ),
    [context.exercises, context.activeExercise, context.machineState]
  );

  const handleEndRest = () => {
    dispatch({ type: "END_REST" });
  };

  return (
    <div className="flex flex-col h-full p-4">
      {/* Countdown - Maximum Visual */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="text-sm text-[var(--rvl-text-med)] mb-4">休息中</div>
        <div className="relative w-48 h-48 flex items-center justify-center">
          {/* Circular progress background */}
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="var(--rvl-surface-2)" strokeWidth="6" />
            <circle cx="50" cy="50" r="45" fill="none" stroke="var(--rvl-accent)" strokeWidth="6"
              strokeDasharray={`${2 * Math.PI * 45}`}
              strokeDashoffset={`${2 * Math.PI * 45 * 0.35}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="text-6xl font-bold text-[var(--rvl-text-high)]">01:30</div>
        </div>
      </div>

      {/* Previous Set - Compact */}
      <div className="flex items-center justify-between py-3 border-b border-[var(--rvl-border-subtle)]">
        <span className="text-xs text-[var(--rvl-text-med)]">上一组</span>
        <span className="text-lg font-bold text-[var(--rvl-text-high)]">
          {currentSet.previousWeight}kg × {currentSet.previousReps}reps
        </span>
      </div>

      {/* Next Set Suggestion - Compact */}
      <div className="flex items-center justify-between py-3 mb-4">
        <span className="text-xs text-[var(--rvl-text-med)]">下一组建议</span>
        <span className="text-lg text-[var(--rvl-accent)]">
          {currentSet.suggestedWeight}kg × {currentSet.suggestedReps}reps
        </span>
      </div>

      {/* Skip Rest Button */}
      <button
        onClick={handleEndRest}
        className="py-3 bg-[var(--rvl-surface-2)] text-[var(--rvl-text-high)] rounded-xl font-medium"
      >
        跳过休息
      </button>
    </div>
  );
});

export default RestScreen;
