"use client";

/**
 * SetRepsControl
 * 大数字显示当前次数，左右 ± 按钮调整 1 rep
 */

import { memo } from "react";

interface SetRepsControlProps {
  reps: number;
  onChange: (newReps: number) => void;
}

export const SetRepsControl = memo(function SetRepsControl({ reps, onChange }: SetRepsControlProps) {
  const adjust = (delta: number) => {
    onChange(Math.max(1, reps + delta));
  };

  return (
    <div className="flex items-center justify-center gap-6">
      <button
        aria-label="减次数"
        onClick={() => adjust(-1)}
        className="w-10 h-10 rounded-full bg-[var(--rvl-surface-2)] text-[var(--rvl-text-high)] text-xl font-bold active:scale-95 transition-transform"
      >
        −
      </button>

      <div className="flex flex-col items-center">
        <span className="text-5xl font-extrabold leading-none tracking-tight text-[var(--rvl-text-high)]">
          {reps}
        </span>
        <span className="text-xs text-[var(--rvl-text-med)] mt-1">reps</span>
      </div>

      <button
        aria-label="加次数"
        onClick={() => adjust(1)}
        className="w-10 h-10 rounded-full bg-[var(--rvl-surface-2)] text-[var(--rvl-text-high)] text-xl font-bold active:scale-95 transition-transform"
      >
        +
      </button>
    </div>
  );
});
