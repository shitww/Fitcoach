"use client";

import { memo, useMemo } from "react";
import { Lightbulb, AlertTriangle, Wind, Info } from "lucide-react";
import { useWorkoutSession } from "@/stores/workoutSession";
import { getMuscleRelations, getDisplayName } from "../../domain/exerciseRegistry";

/**
 * TrainingCompanion — 训练伴侣
 *
 * 删除：Smart Suggestions
 * 显示：动作提示、训练技巧、常见错误、呼吸节奏
 * 仅与当前动作相关。
 */
const TrainingCompanion = memo(function TrainingCompanion() {
  const activeExerciseName = useWorkoutSession((s) => s.activeExerciseName);

  const companionData = useMemo(() => {
    if (!activeExerciseName) return null;
    const relations = getMuscleRelations(activeExerciseName);
    if (!relations) return null;

    const displayName = getDisplayName(activeExerciseName);

    // Generate contextual tips based on muscle relations
    const tips: string[] = [];
    const errors: string[] = [];
    let breathing = "发力时呼气，还原时吸气";

    // Muscle-specific guidance
    const muscleGuidance: Record<string, { tips: string[]; errors: string[]; breathing: string }> = {
      "胸部": {
        tips: [
          "肩胛骨下沉内收，建立稳定支撑",
          "下放时控制速度，感受胸肌拉伸",
          "推起时想象\"抱大树\"，增加胸肌收缩",
        ],
        errors: [
          "肩部过度外展导致肩峰撞击",
          "腰部过度拱起，力量转移",
          "推起时耸肩，斜方肌代偿",
        ],
        breathing: "下放吸气，推起呼气，顶峰停顿憋气",
      },
      "背部": {
        tips: [
          "先启动肩胛骨后收，再拉动手臂",
          "全程保持背部中立，避免弓腰",
          "离心阶段缓慢控制，增强背阔刺激",
        ],
        errors: [
          "用手臂发力而非背部主导",
          "身体后仰过多，借力摆动",
          "耸肩代偿，斜方肌过度参与",
        ],
        breathing: "拉伸吸气，收缩呼气，顶峰挤压屏息",
      },
      "腿部": {
        tips: [
          "核心收紧，腹内压充足",
          "膝盖顺脚尖方向，避免内扣",
          "下蹲深度至少大腿平行地面",
        ],
        errors: [
          "膝盖内扣（膝外翻）",
          "脚跟离地，重心前移",
          "圆背或过度前倾",
        ],
        breathing: "下蹲吸气，站起呼气，顶部短暂憋气",
      },
      "肩部": {
        tips: [
          "核心收紧，避免腰椎过度伸展",
          "推举轨迹略微前倾，避免肩峰撞击",
          "离心阶段控制下放速度",
        ],
        errors: [
          "过度后仰，腰椎承压",
          "肘关节过度外展",
          "借力蹬地，耸肩代偿",
        ],
        breathing: "下放吸气，推举呼气，顶峰停顿",
      },
      "手臂": {
        tips: [
          "上臂固定，仅前臂运动",
          "顶峰收缩1秒，增强泵感",
          "全程控制，避免借力摆动",
        ],
        errors: [
          "身体前后摆动借力",
          "肘关节前移参与肩伸",
          "下降过快，失去张力",
        ],
        breathing: "伸展吸气，收缩呼气",
      },
      "核心": {
        tips: [
          "腹式呼吸，腹横肌持续收紧",
          "骨盆后倾，避免腰部塌陷",
          "动作质量优先于数量",
        ],
        errors: [
          "腰部拱起或塌陷",
          "憋气过久，血压波动",
          "借助惯性快速完成",
        ],
        breathing: "自然呼吸，避免过度憋气",
      },
    };

    const guidance = muscleGuidance[relations.primary] ?? {
      tips: ["保持动作控制，感受目标肌群收缩"],
      errors: ["避免借力摆动", "保持核心稳定"],
      breathing: "发力时呼气，还原时吸气",
    };

    return {
      displayName,
      primaryMuscle: relations.primary,
      secondaryMuscles: relations.secondary,
      tips: guidance.tips,
      errors: guidance.errors,
      breathing: guidance.breathing,
    };
  }, [activeExerciseName]);

  if (!companionData) return null;

  return (
    <div className="px-5 py-2">
      <div
        className="p-3 rounded-2xl space-y-2.5"
        style={{
          background: "var(--rvl-surface-1)",
          border: "1px solid var(--rvl-border-subtle)",
        }}
      >
        {/* Header */}
        <div className="flex items-center gap-2">
          <Lightbulb className="w-3.5 h-3.5" style={{ color: "var(--rvl-active)" }} />
          <span className="text-xs font-bold" style={{ color: "var(--rvl-text-faint)" }}>
            {companionData.displayName} 贴士
          </span>
        </div>

        {/* Tips */}
        <div className="space-y-1.5">
          {companionData.tips.map((tip, i) => (
            <div key={`tip-${i}`} className="flex items-start gap-2">
              <Info className="w-3 h-3 mt-0.5 shrink-0" style={{ color: "var(--rvl-rest)" }} />
              <span className="text-[11px] font-medium leading-relaxed" style={{ color: "var(--rvl-text-med)" }}>
                {tip}
              </span>
            </div>
          ))}
        </div>

        {/* Breathing */}
        <div
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl"
          style={{ background: "var(--rvl-rest-dim)" }}
        >
          <Wind className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--rvl-rest)" }} />
          <span className="text-[11px] font-bold" style={{ color: "var(--rvl-rest)" }}>
            呼吸：{companionData.breathing}
          </span>
        </div>

        {/* Common errors */}
        <div className="space-y-1.5">
          {companionData.errors.map((err, i) => (
            <div key={`err-${i}`} className="flex items-start gap-2">
              <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" style={{ color: "var(--rvl-fatigue)" }} />
              <span className="text-[11px] font-medium leading-relaxed" style={{ color: "var(--rvl-text-faint)" }}>
                {err}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

export default TrainingCompanion;
