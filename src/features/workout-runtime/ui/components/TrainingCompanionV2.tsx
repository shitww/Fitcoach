/**
 * Training Companion V2
 *
 * Context-aware training companion.
 * Provides factual context about current session state.
 * NO motivational fluff. NO AI-generated advice.
 * Just the facts based on SessionContext.
 *
 * @module TrainingCompanionV2
 */

import { memo, useMemo } from "react";
import { useSessionContext } from "../../domain/sessionContextEngine";

const TrainingCompanionV2 = memo(function TrainingCompanionV2() {
  const context = useSessionContext();

  // Get context-based factual message from machineState
  const message = useMemo(() => {
    switch (context.machineState) {
      case "ACTIVE":
        return "训练进行中";
      case "RESTING":
        return "休息中";
      case "PAUSED":
        return "已暂停";
      case "COMPLETED":
        return "训练完成";
      default:
        return "准备开始训练";
    }
  }, [context.machineState]);

  // Additional context indicators - use Contract fields only
  const { completedSets, totalVolume, elapsedSeconds, exerciseCount } = context;
  const elapsedMinutes = Math.floor(elapsedSeconds / 60);

  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "var(--rvl-surface-1)",
        border: "1px solid var(--rvl-border-subtle)",
      }}
    >
      {/* Main context message */}
      <div
        className="text-base font-medium mb-3"
        style={{ color: "var(--rvl-text-med)" }}
      >
        {message}
      </div>

      {/* Context details */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <ContextItem
          label="已完成"
          value={`${completedSets} 组`}
        />
        {totalVolume > 0 && (
          <ContextItem
            label="容量"
            value={`${Math.floor(totalVolume / 1000)}k`}
          />
        )}
        {exerciseCount > 0 && (
          <ContextItem
            label="动作"
            value={`${exerciseCount} 个`}
          />
        )}
        <ContextItem
          label="时长"
          value={`${Math.floor(elapsedSeconds / 60)} 分钟`}
        />
      </div>

      {/* Stage-specific factual hint */}
      <StageHint machineState={context.machineState} completedSets={completedSets} elapsedSeconds={elapsedSeconds} />
    </div>
  );
});

/** Small context item */
function ContextItem({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex items-center gap-1">
      <span style={{ color: "var(--rvl-text-low)" }}>{label}:</span>
      <span style={{ color: "var(--rvl-text-med)" }}>{value}</span>
    </span>
  );
}

/** Stage-specific factual hint - no motivational content */
function StageHint({
  machineState,
  completedSets,
  elapsedSeconds,
}: {
  machineState: string;
  completedSets: number;
  elapsedSeconds: number;
}) {
  let hint = "";

  const elapsedMinutes = Math.floor(elapsedSeconds / 60);

  switch (machineState) {
    case "IDLE":
      if (completedSets === 0) {
        hint = "准备开始第一组";
      } else if (completedSets < 3) {
        hint = "继续建立训练节奏";
      }
      break;
    case "ACTIVE":
      if (completedSets < 6) {
        hint = "逐步增加训练强度";
      } else {
        hint = "保持当前训练节奏";
      }
      break;
    case "RESTING":
      hint = "休息中，准备下一组";
      break;
    case "COMPLETED":
      if (elapsedMinutes > 75) {
        hint = "训练时间较长，建议准备结束";
      } else {
        hint = "可以完成剩余动作后结束";
      }
      break;
  }

  if (!hint) return null;

  return (
    <div
      className="mt-3 pt-3 text-xs"
      style={{
        borderTop: "1px solid var(--rvl-border-subtle)",
        color: "var(--rvl-text-low)",
      }}
    >
      {hint}
    </div>
  );
}

export default TrainingCompanionV2;
