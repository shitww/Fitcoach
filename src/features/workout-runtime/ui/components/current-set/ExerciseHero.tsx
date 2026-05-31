/**
 * ExerciseHero - Phase 8.3
 * 
 * 当前动作 Hero — 蓝图风格
 * 
 * @module ExerciseHero
 * @version 8.3.0
 */

"use client";

import { memo } from "react";

interface ExerciseHeroProps {
  name: string | null;
  setIndex: number;
  totalSets: number;
}

export const ExerciseHero = memo(function ExerciseHero({
  name,
  setIndex,
  totalSets,
}: ExerciseHeroProps) {
  if (!name) {
    return (
      <div className="text-center py-6 opacity-50">
        <div className="text-sm text-[var(--rvl-text-med)]">选择动作开始训练</div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between px-2 py-3">
      <div>
        <div className="text-xs text-[var(--rvl-text-med)] mb-1">当前动作</div>
        <div className="text-xl font-bold text-[var(--rvl-text-high)]">
          {name}
        </div>
      </div>
      <div className="flex items-center gap-1 text-xs text-[var(--rvl-text-med)]">
        <span className="text-[var(--rvl-accent)] font-bold">{setIndex}</span>
        <span>/</span>
        <span>{totalSets}</span>
      </div>
    </div>
  );
});
