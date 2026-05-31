/**
 * NextSetPreview - Phase 8.2
 * 
 * 下一组预览
 * 
 * @module NextSetPreview
 * @version 8.2.0
 */

"use client";

import { memo } from "react";

interface NextSetPreviewProps {
  nextSetIndex: number;
  suggestedWeight: number | null;
  suggestedReps: number | null;
  isLastSet: boolean;
}

export const NextSetPreview = memo(function NextSetPreview({
  nextSetIndex,
  suggestedWeight,
  suggestedReps,
  isLastSet,
}: NextSetPreviewProps) {
  return (
    <div className="bg-[var(--rvl-surface-2)] rounded-xl p-3">
      <div className="flex items-center justify-between">
        <div className="text-sm text-[var(--rvl-text-med)]">
          下一组
          {isLastSet && (
            <span className="ml-2 text-xs text-[var(--rvl-accent)]">(最后一组)</span>
          )}
        </div>
        <div className="text-sm text-[var(--rvl-text-high)]">
          {suggestedWeight && suggestedReps ? (
            <span>
              建议 {suggestedWeight}kg × {suggestedReps}reps
            </span>
          ) : (
            <span>第 {nextSetIndex} 组</span>
          )}
        </div>
      </div>
    </div>
  );
});
