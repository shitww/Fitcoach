/**
 * RestHint - Phase 8.2
 * 
 * 休息提示组件
 * 
 * @module RestHint
 * @version 8.2.0
 */

"use client";

import { memo } from "react";

interface RestHintProps {
  visible: boolean;
  remainingSeconds: number;
  previousSet: {
    weight: number | null;
    reps: number | null;
  };
}

export const RestHint = memo(function RestHint({
  visible,
  remainingSeconds,
  previousSet,
}: RestHintProps) {
  if (!visible) return null;

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  return (
    <div className="bg-[var(--rvl-accent)] bg-opacity-10 rounded-xl p-4 border border-[var(--rvl-accent)] border-opacity-30">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-[var(--rvl-text-med)]">休息中</div>
          <div className="text-3xl font-bold text-[var(--rvl-accent)]">
            {minutes}:{seconds.toString().padStart(2, "0")}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-[var(--rvl-text-med)]">上一组</div>
          <div className="text-lg font-medium text-[var(--rvl-text-high)]">
            {previousSet.weight}kg × {previousSet.reps}reps
          </div>
        </div>
      </div>
    </div>
  );
});
