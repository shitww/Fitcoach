"use client";

import { ALL_EXERCISES } from "@/data/exercises";

export interface ExerciseSearchDoc {
  id: string;
  name: string;
  aliases: string[];
  pinyin: string[];
  muscleGroup: string;
  tags: string[];
}

/** Simplified pinyin map for common exercise names */
const PINYIN_MAP: Record<string, string> = {
  "卧推": "wotui", "哑铃": "yaling", "杠铃": "gangling", "深蹲": "shendun",
  "硬拉": "yingla", "划船": "huachuan", "推举": "tijiu", "飞鸟": "feiniao",
  "弯举": "wanju", "臂屈伸": "biqushen", "下拉": "xiala", "引体": "yinti",
  "卷腹": "juanfu", "侧平": "ceping", "前平": "qianping", "腿举": "tuiju",
  "提踵": "tizhong", "腿弯": "tuiwan", "弓步": "gongbu", "俯卧撑": "fuchengcheng",
  "平板": "pingban", "上斜": "shangxie", "下斜": "xiaxie", "绳索": "shengsuo",
  "器械": "qixie", "坐姿": "zuozi", "站姿": "zhanzi", "仰卧": "yangwo",
  "俯身": "fushen", "直臂": "zhibi", "单臂": "danbi", "双臂": "shuangbi",
  "高位": "gaowei", "低位": "diwei", "颈后": "jinghou", "颈前": "jingqian",
};

function buildPinyin(name: string): string[] {
  const out: string[] = [];
  for (const [cn, py] of Object.entries(PINYIN_MAP)) {
    if (name.includes(cn)) out.push(py);
  }
  return out;
}

function buildAliases(exerciseName: string): string[] {
  const name = exerciseName.toLowerCase();
  const aliases: string[] = [];
  if (name.includes("卧推")) { aliases.push("bench press", "bp"); }
  if (name.includes("深蹲")) { aliases.push("squat", "sq"); }
  if (name.includes("硬拉")) { aliases.push("deadlift", "dl"); }
  if (name.includes("推举")) { aliases.push("press", "ohp"); }
  if (name.includes("划船")) { aliases.push("row"); }
  if (name.includes("下拉")) { aliases.push("pulldown", "pd"); }
  if (name.includes("飞鸟")) { aliases.push("fly"); }
  if (name.includes("弯举")) { aliases.push("curl"); }
  if (name.includes("臂屈伸")) { aliases.push("extension", "dip"); }
  if (name.includes("卷腹")) { aliases.push("crunch"); }
  if (name.includes("俯卧撑")) { aliases.push("pushup", "push-up"); }
  return aliases;
}

/** Build search docs from exercise registry */
export function buildExerciseSearchDocs(): ExerciseSearchDoc[] {
  return ALL_EXERCISES.map((ex) => ({
    id: ex.id,
    name: ex.name,
    aliases: buildAliases(ex.name),
    pinyin: buildPinyin(ex.name),
    muscleGroup: ex.muscleGroups[0] ?? "",
    tags: [...(ex.tags ?? [])],
  }));
}

/** Fuzzy search across name/aliases/pinyin/muscle/tags */
export function searchExercises(query: string, docs: ExerciseSearchDoc[]): ExerciseSearchDoc[] {
  const q = query.toLowerCase().trim();
  if (!q) return docs.slice(0, 20);
  return docs.filter((d) => {
    const name = d.name.toLowerCase();
    if (name.includes(q)) return true;
    if (d.aliases.some((a) => a.includes(q))) return true;
    if (d.pinyin.some((p) => p.includes(q))) return true;
    if (d.muscleGroup.toLowerCase().includes(q)) return true;
    if (d.tags.some((t) => t.toLowerCase().includes(q))) return true;
    return false;
  }).slice(0, 30);
}

/** Singleton index (computed once) */
let _index: ExerciseSearchDoc[] | null = null;
export function getExerciseSearchIndex(): ExerciseSearchDoc[] {
  if (_index === null) _index = buildExerciseSearchDocs();
  return _index;
}
