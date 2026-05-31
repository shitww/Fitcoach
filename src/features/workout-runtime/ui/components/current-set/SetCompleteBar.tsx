"use client";

/**
 * SetCompleteBar
 * 完成本组按钮 + 组数进度条
 */

import { memo } from "react";

interface SetCompleteBarProps {
  setIndex: number;
  totalSets: number;
  onComplete: () => void;
}

export const SetCompleteBar = memo(function SetCompleteBar({ setIndex, totalSets, onComplete }: SetCompleteBarProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={onComplete}
        className="w-full py-4 bg-[var(--rvl-success)] text-white rounded-xl font-semibold text-lg active:scale-98 transition-transform shadow-lg shadow-green-900/20"
      >
        完成本组
      </button>

      <div className="flex items-center justify-between text-xs text-[var(--rvl-text-med)] px-1 w-full">
        <span>第 {setIndex} 组</span>
        <span>共 {totalSets} 组</span>
      </div>

      <div className="w-full h-1 bg-[var(--rvl-surface-2)] rounded-full overflow-hidden">
        <div
          className="h-full bg-[var(--rvl-accent)] transition-all duration-300"
          style={{ width: `${(setIndex / Math.max(1, totalSets)) * 100}%` }}
        />
      </div>
    </div>
  );
});
