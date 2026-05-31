"use client";

import { memo } from "react";
import { Clock } from "lucide-react";
import { useWorkoutTimer } from "@/stores/workoutTimer";
import { useWorkoutSession } from "@/stores/workoutSession";
import { localizeMuscle } from "@/lib/workout/presentationMapper";

const MUSCLE_OPTIONS: { key: string; label: string }[] = [
  { key: "chest", label: localizeMuscle("chest") },
  { key: "back", label: localizeMuscle("back") },
  { key: "shoulders", label: localizeMuscle("shoulders") },
  { key: "legs", label: localizeMuscle("legs") },
  { key: "arms", label: localizeMuscle("arms") },
  { key: "full", label: localizeMuscle("full") },
];

interface RecentItem {
  title: string;
  subtitle: string;
  muscleGroup: string | null;
}

interface Props {
  recents?: RecentItem[];
  onStart?: (muscleGroup: string | null) => void;
}

const WorkoutBootstrapSheet = memo(function WorkoutBootstrapSheet({ recents = [], onStart }: Props) {
  const startTraining = useWorkoutTimer((s) => s.startTraining);
  const enterBootstrap = useWorkoutTimer((s) => s.enterBootstrap);
  const setActiveMuscleGroup = useWorkoutSession((s) => s.setActiveMuscleGroup);

  const handleSelect = (group: string | null) => {
    setActiveMuscleGroup(group);
    onStart?.(group);
  };

  return (
    <div className="px-5 py-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black" style={{ color: "var(--rvl-text-hero)" }}>
            今天练什么？
          </h2>
          <p className="text-xs font-medium" style={{ color: "var(--rvl-text-faint)" }}>
            选择肌群后立即进入训练，不跳转页面。
          </p>
        </div>
        <button
          onClick={() => enterBootstrap()}
          className="px-3 py-2 rounded-xl text-xs font-bold runtime-tap"
          style={{ background: "var(--rvl-surface-2)", color: "var(--rvl-text-med)", border: "1px solid var(--rvl-border-subtle)" }}
        >
          重置
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {MUSCLE_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            onClick={() => handleSelect(opt.key === "full" ? null : opt.key)}
            className="h-16 rounded-2xl font-black text-base runtime-tap rvl-animate-enter"
            style={{
              background: "var(--rvl-surface-2)",
              color: "var(--rvl-text-high)",
              border: "1px solid var(--rvl-border-subtle)",
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold" style={{ color: "var(--rvl-text-faint)" }}>
          <Clock className="w-4 h-4" />
          最近训练
        </div>
        <div className="space-y-2">
          {recents.length === 0 && (
            <div
              className="px-3 py-2 rounded-xl text-sm"
              style={{ background: "var(--rvl-surface-1)", color: "var(--rvl-text-faint)", border: "1px dashed var(--rvl-border-subtle)" }}
            >
              暂无历史记录
            </div>
          )}
          {recents.map((item, i) => (
            <button
              key={`${item.title}-${i}`}
              onClick={() => handleSelect(item.muscleGroup)}
              className="w-full px-3 py-2 rounded-xl flex items-center justify-between runtime-tap"
              style={{ background: "var(--rvl-surface-1)", border: "1px solid var(--rvl-border-subtle)" }}
            >
              <div className="text-left">
                <div className="text-sm font-bold" style={{ color: "var(--rvl-text-high)" }}>
                  {item.title}
                </div>
                <div className="text-[11px] font-medium" style={{ color: "var(--rvl-text-faint)" }}>
                  {item.subtitle}
                </div>
              </div>
              <div className="text-[10px] font-bold" style={{ color: "var(--rvl-text-med)" }}>
                进入
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});

export default WorkoutBootstrapSheet;
