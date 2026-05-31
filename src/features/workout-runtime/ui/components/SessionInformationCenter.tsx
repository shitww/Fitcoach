/**
 * Session Information Center V2
 *
 * Unified display of current training session context.
 * Shows: muscle group, exercise position, sets, volume, stage, duration.
 *
 * @module SessionInformationCenter
 */

import { memo, useMemo } from "react";
import { useSessionContext } from "../../domain/sessionContextEngine";
import { localizeMuscle, localizeVolume } from "@/lib/workout/presentationMapper";

const SessionInformationCenter = memo(function SessionInformationCenter() {
  const context = useSessionContext();

  const {
    muscleGroup,
    exerciseCount,
    completedExerciseCount,
    totalSets,
    totalVolume,
    elapsedSeconds,
    machineState,
  } = context;

  // Format muscle group name
  const muscleDisplay = muscleGroup
    ? localizeMuscle(muscleGroup)
    : "训练中";

  // Format volume
  const volumeDisplay = localizeVolume(totalVolume);

  // Format elapsed time
  const elapsedMinutes = Math.floor(elapsedSeconds / 60);

  // Stage label from machineState
  const stageLabel = useMemo(() => {
    switch (machineState) {
      case "ACTIVE":
        return "训练中";
      case "RESTING":
        return "休息中";
      case "PAUSED":
        return "暂停";
      case "COMPLETED":
        return "已完成";
      default:
        return "未开始";
    }
  }, [machineState]);

  // Compute current index from activeExercise
  const currentIndex = useMemo(() => {
    if (!context.activeExercise) return 1;
    const idx = context.exerciseContexts.findIndex(
      (ex: { name: string }) => ex.name === context.activeExercise
    );
    return idx >= 0 ? idx + 1 : 1;
  }, [context.activeExercise, context.exerciseContexts]);

  return (
    <div
      className="rounded-xl p-4 space-y-3"
      style={{
        background: "var(--rvl-surface-1)",
        border: "1px solid var(--rvl-border-subtle)",
      }}
    >
      {/* Header: Muscle Group + Stage */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="text-lg font-bold"
            style={{ color: "var(--rvl-accent)" }}
          >
            {muscleDisplay}
          </span>
          <span
            className="text-sm px-2 py-0.5 rounded-full"
            style={{
              background: "var(--rvl-surface-2)",
              color: "var(--rvl-text-med)",
            }}
          >
            {stageLabel}
          </span>
        </div>
        <div
          className="text-sm font-mono"
          style={{ color: "var(--rvl-text-low)" }}
        >
          {elapsedMinutes} 分钟
        </div>
      </div>

      {/* Exercise Position */}
      {exerciseCount > 0 && (
        <div
          className="flex items-center gap-2 text-sm"
          style={{ color: "var(--rvl-text-med)" }}
        >
          <span>第</span>
          <span
            className="font-bold"
            style={{ color: "var(--rvl-accent)" }}
          >
            {currentIndex}
          </span>
          <span>个动作</span>
          <span style={{ color: "var(--rvl-text-low)" }}>
            / 共 {exerciseCount} 个
          </span>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3 pt-2">
        {/* Completed Exercises */}
        <StatItem
          label="已完成"
          value={`${completedExerciseCount}`}
          subValue={`/ ${exerciseCount}`}
        />

        {/* Total Sets */}
        <StatItem
          label="总组数"
          value={`${totalSets}`}
          subValue="组"
        />

        {/* Volume */}
        <StatItem
          label="容量"
          value={volumeDisplay}
          subValue=""
          highlight
        />
      </div>
    </div>
  );
});

/** Individual stat display */
function StatItem({
  label,
  value,
  subValue,
  highlight = false,
}: {
  label: string;
  value: string;
  subValue: string;
  highlight?: boolean;
}) {
  return (
    <div
      className="text-center p-2 rounded-lg"
      style={{
        background: "var(--rvl-surface-2)",
      }}
    >
      <div
        className="text-xs mb-1"
        style={{ color: "var(--rvl-text-low)" }}
      >
        {label}
      </div>
      <div className="flex items-baseline justify-center gap-0.5">
        <span
          className="text-lg font-bold"
          style={{
            color: highlight
              ? "var(--rvl-accent)"
              : "var(--rvl-text-high)",
          }}
        >
          {value}
        </span>
        {subValue && (
          <span
            className="text-xs"
            style={{ color: "var(--rvl-text-low)" }}
          >
            {subValue}
          </span>
        )}
      </div>
    </div>
  );
}

export default SessionInformationCenter;
