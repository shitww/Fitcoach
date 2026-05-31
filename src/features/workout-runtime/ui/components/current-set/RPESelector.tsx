"use client";

/**
 * RPESelector
 * 选择 6-10 的 RPE 值
 */

import { memo } from "react";

interface RPESelectorProps {
  rpe: number;
  onChange: (newRpe: number) => void;
}

export const RPESelector = memo(function RPESelector({ rpe, onChange }: RPESelectorProps) {
  return (
    <div className="flex items-center justify-center gap-2">
      {[6, 7, 8, 9, 10].map((val) => (
        <button
          key={val}
          onClick={() => onChange(val)}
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
  );
});
