"use client";

import { memo, useState, useCallback } from "react";
import { ChevronDown, ChevronUp, Dumbbell } from "lucide-react";
import { useWorkoutSession } from "@/stores/workoutSession";
import { getMuscleGroupLabel } from "../../domain/muscleEngine";

const MUSCLE_OPTIONS = ["胸部", "背部", "肩部", "腿部", "手臂", "核心"];

/**
 * MuscleCapsule — 肌群选择完成后压缩为胶囊标签
 *
 * 示例：[ 胸部训练 ] 点击展开切换肌群
 * 肌群选择完成后禁止继续显示大面板。
 */
const MuscleCapsule = memo(function MuscleCapsule() {
  const [expanded, setExpanded] = useState(false);
  const activeMuscleGroup = useWorkoutSession((s) => s.activeMuscleGroup);
  const setActiveMuscleGroup = useWorkoutSession((s) => s.setActiveMuscleGroup);

  const currentLabel = getMuscleGroupLabel(activeMuscleGroup);

  const handleSelect = useCallback(
    (group: string) => {
      const enKey =
        Object.entries({
          胸部: "chest",
          背部: "back",
          肩部: "shoulders",
          腿部: "legs",
          手臂: "arms",
          核心: "core",
        }).find(([cn]) => cn === group)?.[1] ?? null;
      setActiveMuscleGroup(enKey);
      setExpanded(false);
    },
    [setActiveMuscleGroup]
  );

  return (
    <div className="px-5 py-2">
      {/* Capsule */}
      <button
        onClick={() => setExpanded((p) => !p)}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold runtime-tap transition-all"
        style={{
          background: "var(--rvl-surface-2)",
          border: "1px solid var(--rvl-border-subtle)",
          color: "var(--rvl-text-high)",
        }}
      >
        <Dumbbell className="w-3 h-3" style={{ color: "var(--rvl-active)" }} />
        <span>{currentLabel} 训练</span>
        {expanded ? (
          <ChevronUp className="w-3 h-3" style={{ color: "var(--rvl-text-faint)" }} />
        ) : (
          <ChevronDown className="w-3 h-3" style={{ color: "var(--rvl-text-faint)" }} />
        )}
      </button>

      {/* Expandable grid */}
      {expanded && (
        <div className="mt-2 grid grid-cols-3 gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          {MUSCLE_OPTIONS.map((opt) => (
            <button
              key={opt}
              onClick={() => handleSelect(opt)}
              className="h-10 rounded-xl text-xs font-black runtime-tap"
              style={{
                background: currentLabel === opt ? "var(--rvl-active-dim)" : "var(--rvl-surface-1)",
                color: currentLabel === opt ? "var(--rvl-active)" : "var(--rvl-text-high)",
                border:
                  currentLabel === opt
                    ? "1px solid var(--rvl-active-glow)"
                    : "1px solid var(--rvl-border-subtle)",
              }}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

export default MuscleCapsule;
