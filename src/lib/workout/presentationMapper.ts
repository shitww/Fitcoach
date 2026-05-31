/**
 * Presentation Mapper
 * Maps domain/internal keys to localized human-readable strings.
 * Centralizes all user-facing labels to support future i18n.
 */

export const MUSCLE_LABELS: Record<string, string> = {
  chest: "胸部",
  back: "背部",
  legs: "腿部",
  shoulders: "肩部",
  arms: "手臂",
  abs: "腹部",
  core: "核心",
  cardio: "有氧",
  full: "全身",
};

export const MUSCLE_LABELS_EN: Record<string, string> = {
  chest: "Chest",
  back: "Back",
  legs: "Legs",
  shoulders: "Shoulders",
  arms: "Arms",
  abs: "Abs",
  core: "Core",
  cardio: "Cardio",
  full: "Full Body",
};

export function localizeMuscle(key: string | null, locale: "zh-CN" | "zh-TW" | "en-US" = "zh-CN"): string {
  if (!key) return locale === "en-US" ? "Unspecified" : "未指定";
  if (locale === "en-US") return MUSCLE_LABELS_EN[key] ?? key;
  return MUSCLE_LABELS[key] ?? key;
}

export function localizeSetIndex(index: number): string {
  return `第 ${index + 1} 组`;
}

export function localizeVolume(volume: number): string {
  return `${volume >= 1000 ? `${(volume / 1000).toFixed(1)}k` : volume}kg`;
}

// Exercise name translations (English → Chinese)
export const EXERCISE_TRANSLATIONS: Record<string, string> = {
  "Barbell Bench Press": "杠铃卧推",
  "Dumbbell Bench Press": "哑铃卧推",
  "Incline Barbell Bench Press": "上斜杠铃卧推",
  "Incline Dumbbell Bench Press": "上斜哑铃卧推",
  "Dumbbell Pullover": "哑铃飞鸟",
  "Barbell Squat": "杠铃深蹲",
  "Dumbbell Squat": "哑铃深蹲",
  "Barbell Deadlift": "杠铃硬拉",
  "Dumbbell Deadlift": "哑铃硬拉",
  "Barbell Row": "杠铃划船",
  "Dumbbell Row": "哑铃划船",
  "Pull-ups": "引体向上",
  "Lat Pulldown": "下拉",
  "Shoulder Press": "肩推",
  "Lateral Raise": "侧平举",
  "Bicep Curl": "二头弯举",
  "Tricep Dip": "三头下压",
  "Leg Press": "腿部推举",
  "Leg Curl": "腿部弯举",
  "Leg Extension": "腿部伸展",
  "Calf Raise": "小腿提踵",
  "Plank": "平板支撑",
  "Crunch": "卷腹",
  "Sit-ups": "仰卧起坐",
};

export function localizeExerciseName(name: string): string {
  return EXERCISE_TRANSLATIONS[name] ?? name;
}
