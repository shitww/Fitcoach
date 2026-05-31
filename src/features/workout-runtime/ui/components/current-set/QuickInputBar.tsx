/**
 * QuickInputBar - Phase 8.2
 * 
 * 3秒快速输入系统
 * 
 * @module QuickInputBar
 * @version 8.2.0
 */

"use client";

import { memo, useState } from "react";

interface QuickInputBarProps {
  currentWeight: number | null;
  currentReps: number | null;
  suggestedWeight: number | null;
  suggestedReps: number | null;
  onQuickComplete: (weight: number, reps: number) => void;
}

const WEIGHT_PRESETS = [60, 80, 100, 120, 140];
const REPS_PRESETS = [5, 6, 8, 10, 12];

export const QuickInputBar = memo(function QuickInputBar({
  currentWeight,
  currentReps,
  suggestedWeight,
  suggestedReps,
  onQuickComplete,
}: QuickInputBarProps) {
  const [weight, setWeight] = useState(currentWeight || suggestedWeight || 80);
  const [reps, setReps] = useState(currentReps || suggestedReps || 8);

  const handleQuickComplete = () => {
    onQuickComplete(weight, reps);
  };

  return (
    <div className="bg-[var(--rvl-surface-1)] rounded-xl p-4 border border-[var(--rvl-border-subtle)]">
      <div className="text-xs text-[var(--rvl-text-med)] mb-2">快速输入</div>

      {/* Weight Presets */}
      <div className="mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-[var(--rvl-text-med)] w-12">重量</span>
          <div className="flex-1 flex gap-1">
            {WEIGHT_PRESETS.map((w) => (
              <button
                key={w}
                onClick={() => setWeight(w)}
                className={`flex-1 py-2 text-sm rounded ${
                  weight === w
                    ? "bg-[var(--rvl-accent)] text-white"
                    : "bg-[var(--rvl-surface-2)] text-[var(--rvl-text-high)]"
                }`}
              >
                {w}
              </button>
            ))}
          </div>
          <input
            type="number"
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            className="w-16 py-2 text-center bg-[var(--rvl-surface-2)] rounded text-sm"
          />
        </div>
      </div>

      {/* Reps Presets */}
      <div className="mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-[var(--rvl-text-med)] w-12">次数</span>
          <div className="flex-1 flex gap-1">
            {REPS_PRESETS.map((r) => (
              <button
                key={r}
                onClick={() => setReps(r)}
                className={`flex-1 py-2 text-sm rounded ${
                  reps === r
                    ? "bg-[var(--rvl-accent)] text-white"
                    : "bg-[var(--rvl-surface-2)] text-[var(--rvl-text-high)]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <input
            type="number"
            value={reps}
            onChange={(e) => setReps(Number(e.target.value))}
            className="w-16 py-2 text-center bg-[var(--rvl-surface-2)] rounded text-sm"
          />
        </div>
      </div>

      {/* Quick Complete Button */}
      <button
        onClick={handleQuickComplete}
        className="w-full py-3 bg-[var(--rvl-success)] text-white rounded-lg font-medium"
      >
        完成 {weight}kg × {reps}reps
      </button>
    </div>
  );
});
