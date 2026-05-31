"use client";

/**
 * SetWeightControl
 * 大数字显示当前重量，左右 ± 按钮调整 2.5kg
 */

import { memo } from "react";

interface SetWeightControlProps {
  weight: number;
  onChange: (newWeight: number) => void;
}

export const SetWeightControl = memo(function SetWeightControl({ weight, onChange }: SetWeightControlProps) {
  const adjust = (delta: number) => {
    const next = Math.max(0, Math.round((weight + delta) * 2) / 2);
    onChange(next);
  };

  return (
    <div className="flex items-center justify-center gap-6">
      <button
        aria-label="减重量"
        onClick={() => adjust(-2.5)}
        className="w-12 h-12 rounded-full bg-[var(--rvl-surface-2)] text-[var(--rvl-text-high)] text-2xl font-bold active:scale-95 transition-transform"
      >
        −
      </button>

      <div className="flex flex-col items-center">
        <span className="text-7xl font-extrabold leading-none tracking-tight text-[var(--rvl-text-high)]">
          {weight.toFixed(1)}
        </span>
        <span className="text-sm text-[var(--rvl-text-med)] mt-1">kg</span>
      </div>

      <button
        aria-label="加重量"
        onClick={() => adjust(2.5)}
        className="w-12 h-12 rounded-full bg-[var(--rvl-surface-2)] text-[var(--rvl-text-high)] text-2xl font-bold active:scale-95 transition-transform"
      >
        +
      </button>
    </div>
  );
});
