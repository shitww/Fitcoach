/**
 * CurrentSetCard - Phase 8.3
 * 
 * 训练操作核心终端
 * 
 * 信息层级（强优先级）：
 * 第1层：重量（最大）
 * 第2层：次数
 * 第3层：RPE
 * 第4层：组数进度（弱化）
 * 
 * @module CurrentSetCard
 * @version 8.3.0
 */

"use client";

import { memo, useState, useCallback } from "react";
import type { CurrentSetProjection } from "../../../projections/CurrentSetProjection";

interface CurrentSetCardProps {
  set: CurrentSetProjection;
  onStart: () => void;
  onComplete: (weight: number, reps: number) => void;
  onRest: () => void;
}

export const CurrentSetCard = memo(function CurrentSetCard({
  set,
  onComplete,
}: CurrentSetCardProps) {
  const [weight, setWeight] = useState(set.weight || set.suggestedWeight || 80);
  const [reps, setReps] = useState(set.reps || set.suggestedReps || 8);
  const [rpe, setRpe] = useState(8);

  // Auto-update when projection changes
  if (set.weight !== weight && set.weight !== null) {
    setWeight(set.weight);
  }
  if (set.reps !== reps && set.reps !== null) {
    setReps(set.reps);
  }

  const adjustWeight = useCallback((delta: number) => {
    setWeight((w) => Math.max(0, Math.round((w + delta) * 2) / 2));
  }, []);

  const adjustReps = useCallback((delta: number) => {
    setReps((r) => Math.max(1, r + delta));
  }, []);

  const handleComplete = useCallback(() => {
    onComplete(weight, reps);
  }, [weight, reps, onComplete]);

  return (
    <div className="flex flex-col gap-6">
      {/* Weight - Layer 1 (Maximum) */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={() => adjustWeight(-2.5)}
          className="w-12 h-12 rounded-full bg-[var(--rvl-surface-2)] text-[var(--rvl-text-high)] text-xl font-bold active:scale-95 transition-transform"
        >
          −
        </button>
        <div className="flex flex-col items-center">
          <div className="text-7xl font-bold text-[var(--rvl-text-high)] tracking-tight">
            {weight.toFixed(1)}
          </div>
          <div className="text-sm text-[var(--rvl-text-med)] mt-1">kg</div>
        </div>
        <button
          onClick={() => adjustWeight(2.5)}
          className="w-12 h-12 rounded-full bg-[var(--rvl-surface-2)] text-[var(--rvl-text-high)] text-xl font-bold active:scale-95 transition-transform"
        >
          +
        </button>
      </div>

      {/* Reps - Layer 2 */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={() => adjustReps(-1)}
          className="w-10 h-10 rounded-full bg-[var(--rvl-surface-2)] text-[var(--rvl-text-high)] text-lg font-bold active:scale-95 transition-transform"
        >
          −
        </button>
        <div className="flex flex-col items-center">
          <div className="text-5xl font-bold text-[var(--rvl-text-high)]">
            {reps}
          </div>
          <div className="text-xs text-[var(--rvl-text-med)] mt-1">次</div>
        </div>
        <button
          onClick={() => adjustReps(1)}
          className="w-10 h-10 rounded-full bg-[var(--rvl-surface-2)] text-[var(--rvl-text-high)] text-lg font-bold active:scale-95 transition-transform"
        >
          +
        </button>
      </div>

      {/* RPE - Layer 3 */}
      <div className="flex items-center justify-center gap-1">
        <span className="text-xs text-[var(--rvl-text-med)] mr-2">RPE</span>
        {[6, 7, 8, 9, 10].map((val) => (
          <button
            key={val}
            onClick={() => setRpe(val)}
            className={`w-8 h-8 rounded-md text-sm font-medium transition-colors ${
              rpe === val
                ? "bg-[var(--rvl-accent)] text-white"
                : "bg-[var(--rvl-surface-2)] text-[var(--rvl-text-med)]"
            }`}
          >
            {val}
          </button>
        ))}
      </div>

      {/* Complete Button */}
      <button
        onClick={handleComplete}
        className="w-full py-4 bg-[var(--rvl-success)] text-white rounded-xl font-semibold text-lg active:scale-98 transition-transform shadow-lg shadow-green-900/20"
      >
        完成本组
      </button>

      {/* Set Progress - Layer 4 (Weakest) */}
      <div className="flex items-center justify-between text-xs text-[var(--rvl-text-med)] px-1">
        <span>第 {set.setIndex} 组</span>
        <span>共 {set.totalSets} 组</span>
      </div>

      {/* Progress Bar */}
      <div className="h-1 bg-[var(--rvl-surface-2)] rounded-full overflow-hidden">
        <div
          className="h-full bg-[var(--rvl-accent)] transition-all duration-300"
          style={{ width: `${(set.completedSets / Math.max(1, set.totalSets)) * 100}%` }}
        />
      </div>
    </div>
  );
});
