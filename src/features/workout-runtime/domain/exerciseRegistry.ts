/**
 * Exercise Registry — 动作知识库注册表
 *
 * 中文名称为唯一显示名称。
 * 英文仅作为搜索别名。
 * UI 禁止直接显示英文动作名。
 */

import { ALL_EXERCISES, EXERCISE_BY_ID } from "@/data/exercises";
import type { Exercise } from "@/types/exercise";

// ── Types ───────────────────────────────────────────────────────────────────

export interface RegistryEntry {
  id: string;
  displayName: string;        // 中文唯一显示名称
  aliases: string[];          // 搜索别名（含英文）
  primaryMuscle: string;      // 中文主肌群
  secondaryMuscles: string[]; // 中文次要肌群
  movementPattern: string;
  equipment: string[];
  tips: string[];             // 训练技巧
  breathing: string;          // 呼吸节奏
  commonErrors: string[];     // 常见错误
  difficulty: string;
}

// ── Muscle name mappings ────────────────────────────────────────────────────

const MUSCLE_CN: Record<string, string> = {
  pectoralis_major: "胸大肌",
  pectoralis_minor: "胸小肌",
  latissimus_dorsi: "背阔肌",
  trapezius: "斜方肌",
  rhomboids: "菱形肌",
  teres_major: "大圆肌",
  infraspinatus: "冈下肌",
  deltoid_anterior: "前三角",
  deltoid_lateral: "中三角",
  deltoid_posterior: "后三角",
  biceps_brachii: "肱二头",
  triceps_brachii: "肱三头",
  brachialis: "肱肌",
  brachioradialis: "肱桡肌",
  rectus_abdominis: "腹直肌",
  obliques: "腹外斜肌",
  transverse_abdominis: "腹横肌",
  erector_spinae: "竖脊肌",
  quadriceps: "股四头肌",
  hamstrings: "腘绳肌",
  gluteus_maximus: "臀大肌",
  gluteus_medius: "臀中肌",
  gastrocnemius: "腓肠肌",
  soleus: "比目鱼肌",
  tibialis_anterior: "胫骨前肌",
  hip_flexors: "髋屈肌",
  adductors: "内收肌",
  abductors: "外展肌",
  forearms: "前臂",
  calves: "小腿",
  lower_back: "下背",
  upper_back: "上背",
  lats: "背阔",
};

const MUSCLE_GROUP_CN: Record<string, string> = {
  chest: "胸部",
  back: "背部",
  shoulders: "肩部",
  legs: "腿部",
  arms: "手臂",
  core: "核心",
  abs: "腹部",
  cardio: "有氧",
  full: "全身",
};

// ── Chinese name extraction ─────────────────────────────────────────────────

function extractChineseName(ex: Exercise): string {
  // Priority 1: aliases containing pure Chinese characters
  for (const alias of ex.aliases) {
    if (/^[\u4e00-\u9fa5]+$/.test(alias)) return alias;
  }
  // Priority 2: aliases with Chinese characters
  for (const alias of ex.aliases) {
    if (/[\u4e00-\u9fa5]/.test(alias)) return alias;
  }
  // Priority 3: translate common English names
  const cn = EXERCISE_NAME_CN[ex.name];
  if (cn) return cn;
  // Fallback: return English (should never happen for known exercises)
  return ex.name;
}

const EXERCISE_NAME_CN: Record<string, string> = {
  "Barbell Bench Press": "杠铃卧推",
  "Incline Barbell Bench Press": "上斜杠铃卧推",
  "Dumbbell Bench Press": "哑铃卧推",
  "Incline Dumbbell Press": "上斜哑铃卧推",
  "Push-Up": "俯卧撑",
  "Diamond Push-Up": "钻石俯卧撑",
  "Incline Push-Up": "上斜俯卧撑",
  "Chest Press Machine": "器械推胸",
  "Pec Deck Fly": "蝴蝶机夹胸",
  "Dumbbell Fly": "哑铃飞鸟",
  "Incline Dumbbell Fly": "上斜哑铃飞鸟",
  "Cable Fly": "绳索飞鸟",
  "Incline Cable Fly": "上斜绳索飞鸟",
  "Cable Crossover": "绳索夹胸",
  "Dumbbell Pullover": "哑铃上拉",
  "Floor Press": "地板卧推",
  "Barbell Squat": "杠铃深蹲",
  "Dumbbell Squat": "哑铃深蹲",
  "Front Squat": "前蹲",
  "Hack Squat": "哈克深蹲",
  "Leg Press": "腿举",
  "Romanian Deadlift": "罗马尼亚硬拉",
  "Barbell Deadlift": "杠铃硬拉",
  "Sumo Deadlift": "相扑硬拉",
  "Leg Curl": "腿弯举",
  "Leg Extension": "腿屈伸",
  "Calf Raise": "提踵",
  "Lunge": "弓步蹲",
  "Bulgarian Split Squat": "保加利亚分腿蹲",
  "Hip Thrust": "臀推",
  "Pull-ups": "引体向上",
  "Chin-ups": "反握引体向上",
  "Lat Pulldown": "高位下拉",
  "Barbell Row": "杠铃划船",
  "Dumbbell Row": "哑铃划船",
  "T-Bar Row": "T杠划船",
  "Seated Cable Row": "坐姿划船",
  "Face Pull": "面拉",
  "Straight Arm Pulldown": "直臂下压",
  "Dead Hang": "悬垂",
  "Shrug": "耸肩",
  "Shoulder Press": "肩推",
  "Arnold Press": "阿诺德推举",
  "Lateral Raise": "侧平举",
  "Front Raise": "前平举",
  "Reverse Fly": "反向飞鸟",
  "Upright Row": "直立划船",
  "Bicep Curl": "二头弯举",
  "Hammer Curl": "锤式弯举",
  "Preacher Curl": "牧师凳弯举",
  "Concentration Curl": "集中弯举",
  "Tricep Dip": "三头臂屈伸",
  "Skull Crusher": "碎颅者",
  "Cable Push Down": "绳索下压",
  "Overhead Extension": "过头臂屈伸",
  "Plank": "平板支撑",
  "Crunch": "卷腹",
  "Sit-ups": "仰卧起坐",
  "Russian Twist": "俄罗斯转体",
  "Leg Raise": "举腿",
  "Mountain Climber": "登山者",
  "Hanging Leg Raise": "悬垂举腿",
  "Dead Bug": "死虫",
  "Bird Dog": "鸟狗式",
  "Running": "跑步",
  "Cycling": "骑行",
  "Rowing": "划船机",
  "Jump Rope": "跳绳",
  "Elliptical": "椭圆机",
  "Stair Climber": "爬楼机",
  "Swimming": "游泳",
  "Burpees": "波比跳",
  "Box Jump": "跳箱",
  "Sprint": "冲刺跑",
  "Battle Ropes": "战绳",
  "Kettlebell Swing": "壶铃摆荡",
  "Sled Push": "推雪橇",
  "Farmer's Walk": "农夫行走",
  "Turkish Get-Up": "土耳其起立",
};

// ── Build Registry ──────────────────────────────────────────────────────────

function buildRegistry(): Record<string, RegistryEntry> {
  const registry: Record<string, RegistryEntry> = {};
  for (const ex of ALL_EXERCISES) {
    const displayName = extractChineseName(ex);
    const cnAliases = ex.aliases.filter((a) => /[\u4e00-\u9fa5]/.test(a));
    const enAliases = ex.aliases.filter((a) => !/[\u4e00-\u9fa5]/.test(a));

    registry[ex.id] = {
      id: ex.id,
      displayName,
      aliases: [...new Set([...cnAliases, ...enAliases, ex.name.toLowerCase()])],
      primaryMuscle: MUSCLE_CN[ex.primaryMuscles[0]] ?? ex.primaryMuscles[0],
      secondaryMuscles: ex.secondaryMuscles.map((m) => MUSCLE_CN[m] ?? m),
      movementPattern: ex.movementPattern,
      equipment: [...ex.equipment],
      tips: ex.tips ? [...ex.tips] : [],
      breathing: "发力时呼气，还原时吸气",
      commonErrors: [],
      difficulty: ex.difficulty,
    };
  }
  return registry;
}

let _registry: Record<string, RegistryEntry> | null = null;
function getRegistry(): Record<string, RegistryEntry> {
  if (_registry === null) _registry = buildRegistry();
  return _registry;
}

// ── Public API ────────────────────────────────────────────────────────────────

/** Get registry entry by exercise ID. */
export function getExerciseEntry(id: string): RegistryEntry | undefined {
  return getRegistry()[id];
}

/** Get display name (Chinese guaranteed) by exercise ID. */
export function getDisplayNameById(id: string): string {
  const entry = getRegistry()[id];
  if (entry) return entry.displayName;
  // Fallback: try EXERCISE_BY_ID + translation
  const ex = EXERCISE_BY_ID[id];
  if (ex) return EXERCISE_NAME_CN[ex.name] ?? ex.name;
  return id;
}

/** Get display name by any name (ID, English name, alias). */
export function getDisplayName(name: string): string {
  const registry = getRegistry();
  // Try exact ID match
  if (registry[name]) return registry[name].displayName;
  // Try find by alias or English name
  for (const entry of Object.values(registry)) {
    if (entry.id === name) return entry.displayName;
    if (entry.aliases.some((a) => a.toLowerCase() === name.toLowerCase())) {
      return entry.displayName;
    }
  }
  // Fallback: direct translation lookup
  return EXERCISE_NAME_CN[name] ?? name;
}

/** Get exercises filtered by muscle group (Chinese or English key). */
export function getRegistryExercisesByMuscleGroup(group: string): RegistryEntry[] {
  const registry = getRegistry();
  const groupEn = Object.entries(MUSCLE_GROUP_CN).find(([, cn]) => cn === group)?.[0] ?? group;
  return Object.values(registry).filter((e) => {
    const ex = EXERCISE_BY_ID[e.id];
    if (!ex) return false;
    return ex.muscleGroups.includes(groupEn as never);
  });
}

/** Search exercises by Chinese query (name, aliases, muscle). */
export function searchRegistry(query: string): RegistryEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return Object.values(getRegistry()).slice(0, 20);
  return Object.values(getRegistry()).filter((e) => {
    if (e.displayName.includes(q)) return true;
    if (e.aliases.some((a) => a.toLowerCase().includes(q))) return true;
    if (e.primaryMuscle.includes(q)) return true;
    if (e.secondaryMuscles.some((m) => m.includes(q))) return true;
    if (e.equipment.some((eq) => eq.toLowerCase().includes(q))) return true;
    return false;
  }).slice(0, 30);
}

/** Get primary and secondary muscles for an exercise by any name. */
export function getMuscleRelations(name: string): { primary: string; secondary: string[] } | null {
  const registry = getRegistry();
  let entry: RegistryEntry | undefined;

  // Try direct ID
  entry = registry[name];
  // Try find by displayName or alias
  if (!entry) {
    entry = Object.values(registry).find(
      (e) =>
        e.displayName === name ||
        e.aliases.some((a) => a.toLowerCase() === name.toLowerCase())
    );
  }

  if (!entry) return null;
  return { primary: entry.primaryMuscle, secondary: entry.secondaryMuscles };
}

/** Get tips for an exercise. */
export function getExerciseTips(name: string): string[] {
  const relations = getMuscleRelations(name);
  if (!relations) return [];
  const entry = Object.values(getRegistry()).find(
    (e) => e.displayName === name || e.aliases.some((a) => a.toLowerCase() === name.toLowerCase())
  );
  return entry?.tips ?? [];
}

/** User-created exercises (auto-learned). */
let _userExercises: RegistryEntry[] = [];

export function createUserExercise(data: {
  name: string;
  primaryMuscle: string;
  movementPattern: string;
  equipment?: string[];
}): RegistryEntry {
  const entry: RegistryEntry = {
    id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    displayName: data.name,
    aliases: [data.name.toLowerCase()],
    primaryMuscle: data.primaryMuscle,
    secondaryMuscles: [],
    movementPattern: data.movementPattern,
    equipment: data.equipment ?? [],
    tips: [],
    breathing: "发力时呼气，还原时吸气",
    commonErrors: [],
    difficulty: "beginner",
  };
  _userExercises.push(entry);
  // Also add to in-memory registry
  const registry = getRegistry();
  registry[entry.id] = entry;
  return entry;
}

export function getUserExercises(): RegistryEntry[] {
  return [..._userExercises];
}

// Re-export muscle CN map for consumers
export { MUSCLE_GROUP_CN };
