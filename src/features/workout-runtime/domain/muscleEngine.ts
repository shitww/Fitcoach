/**
 * Muscle Relation Engine — 肌群关系引擎
 *
 * Exercise ↔ Muscle 标准映射。
 * 所有推荐、最近动作、统计必须基于该映射。
 */

import { ALL_EXERCISES, EXERCISE_BY_ID } from "@/data/exercises";
import type { Exercise } from "@/types/exercise";
import { MUSCLE_GROUP_LABELS, MUSCLE_LABELS, type MuscleGroup } from "@/lib/fitness-taxonomy";

// ── Types ───────────────────────────────────────────────────────────────────

export interface MuscleRelation {
  primary: string;        // 中文主肌群
  secondary: string[];    // 中文次要肌群
  muscleGroup: string;    // 中文肌群组
}

export interface MuscleRecent {
  name: string;           // 中文动作名
  lastWeight: number;
  lastReps: number;
  lastSets: number;
  lastDate: string;
}

// ── Maps ────────────────────────────────────────────────────────────────────

const MG_CN_TO_EN: Record<string, string> = {
  "胸部": "chest",
  "背部": "back",
  "肩部": "shoulders",
  "腿部": "legs",
  "手臂": "arms",
  "核心": "core",
  "腹部": "abs",
};

// ── Core functions ──────────────────────────────────────────────────────────

/** Resolve muscle group key from Chinese or English input. */
export function resolveMuscleGroupKey(input: string): MuscleGroup | null {
  const lower = input.toLowerCase().trim();
  const groups = Object.keys(MUSCLE_GROUP_LABELS) as MuscleGroup[];
  // Direct English match
  for (const g of groups) {
    if (g === lower) return g;
  }
  // Chinese match
  for (const g of groups) {
    if (MUSCLE_GROUP_LABELS[g].cn === input) return g;
  }
  // Keyword fallback
  const cnMap: Record<string, MuscleGroup> = {
    "胸": "chest",
    "背": "back",
    "肩": "shoulders",
    "腿": "legs",
    "臂": "arms",
    "腹": "core",
    "核心": "core",
  };
  for (const [kw, group] of Object.entries(cnMap)) {
    if (input.includes(kw)) return group;
  }
  return null;
}

/** Get Chinese label for a muscle group key. */
export function getMuscleGroupLabel(key: string | null): string {
  if (!key) return "未指定";
  const mg = MUSCLE_GROUP_LABELS[key as MuscleGroup];
  return mg?.cn ?? key;
}

/** Get muscle relation for an exercise by its ID. */
export function getMuscleRelationById(exerciseId: string): MuscleRelation | null {
  const ex = EXERCISE_BY_ID[exerciseId];
  if (!ex) return null;
  return exerciseToRelation(ex);
}

/** Get muscle relation for an exercise object. */
export function exerciseToRelation(ex: Exercise): MuscleRelation {
  const primary = MUSCLE_LABELS[ex.primaryMuscles[0]]?.cn ?? ex.primaryMuscles[0];
  const secondary = ex.secondaryMuscles.map((m) => MUSCLE_LABELS[m]?.cn ?? m);
  const muscleGroup = MUSCLE_GROUP_LABELS[ex.muscleGroups[0] as MuscleGroup]?.cn ?? ex.muscleGroups[0];
  return { primary, secondary, muscleGroup };
}

/** Get all exercises for a muscle group (Chinese or English key). */
export function getExercisesForMuscleGroup(group: string): Exercise[] {
  const key = resolveMuscleGroupKey(group);
  if (!key) return [];
  return ALL_EXERCISES.filter((ex) => ex.muscleGroups.includes(key));
}

/** Get exercises filtered by muscle group, returning Chinese display names. */
export function getExerciseNamesForMuscleGroup(group: string): string[] {
  const exercises = getExercisesForMuscleGroup(group);
  return exercises.map((ex) => {
    // Find first Chinese alias
    const cnAlias = ex.aliases.find((a) => /[\u4e00-\u9fa5]/.test(a));
    return cnAlias ?? ex.name;
  });
}

/** Check if an exercise belongs to a given muscle group. */
export function exerciseBelongsToMuscleGroup(exerciseName: string, group: string): boolean {
  const key = resolveMuscleGroupKey(group);
  if (!key) return false;
  const ex = ALL_EXERCISES.find((e) =>
    e.name.toLowerCase() === exerciseName.toLowerCase() ||
    e.aliases.some((a) => a.toLowerCase() === exerciseName.toLowerCase())
  );
  if (!ex) return false;
  return ex.muscleGroups.includes(key);
}

/** Derive muscle group from exercise name using keywords. */
export function deriveMuscleGroupFromName(exerciseName: string): string | null {
  const name = exerciseName.toLowerCase();
  const keywords: Record<string, string> = {
    "卧推": "chest", "胸推": "chest", "飞鸟": "chest", "俯卧撑": "chest", "夹胸": "chest",
    "深蹲": "legs", "腿举": "legs", "腿屈伸": "legs", "提踵": "legs", "弓步": "legs",
    "推举": "shoulders", "侧平": "shoulders", "前平": "shoulders", "肩推": "shoulders",
    "划船": "back", "引体": "back", "下拉": "back", "硬拉": "back", "耸肩": "back",
    "弯举": "arms", "臂屈伸": "arms", "下压": "arms", "碎颅者": "arms",
    "卷腹": "core", "平板": "core", "举腿": "core", "俄罗斯": "core",
  };
  for (const [kw, group] of Object.entries(keywords)) {
    if (name.includes(kw)) return group;
  }
  return null;
}

// ── Muscle recents filter ───────────────────────────────────────────────────

/** Filter session exercises to only those matching the current muscle group. */
export function filterExercisesByMuscleGroup(
  exerciseNames: string[],
  muscleGroup: string
): string[] {
  const key = resolveMuscleGroupKey(muscleGroup);
  if (!key) return [];
  return exerciseNames.filter((name) => {
    const ex = ALL_EXERCISES.find((e) =>
      e.aliases.some((a) => a === name) ||
      e.name.toLowerCase() === name.toLowerCase()
    );
    if (!ex) {
      // Fallback: keyword detection for user-created exercises
      const derived = deriveMuscleGroupFromName(name);
      return derived === key;
    }
    return ex.muscleGroups.includes(key);
  });
}

// ── Antagonist map for balance recommendations ──────────────────────────────

const ANTAGONIST_MAP: Record<string, string> = {
  chest: "back",
  back: "chest",
  shoulders: "arms",
  arms: "shoulders",
  legs: "core",
  core: "legs",
};

/** Get antagonist muscle group for balance. */
export function getAntagonistMuscleGroup(group: string): string | null {
  const key = resolveMuscleGroupKey(group);
  if (!key) return null;
  const ant = ANTAGONIST_MAP[key];
  return ant ? getMuscleGroupLabel(ant) : null;
}
