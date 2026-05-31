"use client";

import { memo, useMemo, useState, useEffect } from "react";
import { Search, X, Clock, Star, Plus, Sparkles, Zap, TrendingUp } from "lucide-react";
import { useWorkoutSession } from "@/stores/workoutSession";
import { useWorkoutTimer } from "@/stores/workoutTimer";
import { useSessionContext } from "../../domain/sessionContextEngine";
import { getDisplayName, searchRegistry, createUserExercise } from "../../domain/exerciseRegistry";
import { getMuscleGroupLabel, resolveMuscleGroupKey } from "../../domain/muscleEngine";
import { getRecommendationsForMuscle } from "../../domain/trainingContextEngine";

interface ExerciseCommandCenterProps {
  open: boolean;
  onClose: () => void;
}

const MUSCLE_OPTIONS = ["胸部", "背部", "肩部", "腿部", "手臂", "核心"];

const ExerciseCommandCenter = memo(function ExerciseCommandCenter({ open, onClose }: ExerciseCommandCenterProps) {
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [newMuscle, setNewMuscle] = useState("胸部");
  const [newPattern, setNewPattern] = useState("推");
  // ───────────────────────────────────────────────────────────────────────────
  // SessionContext: All business data
  // ───────────────────────────────────────────────────────────────────────────
  const context = useSessionContext();
  const { exercises, muscleGroup, recentExercises } = context;

  // ───────────────────────────────────────────────────────────────────────────
  // Store Access: Actions only
  // ───────────────────────────────────────────────────────────────────────────
  const setActiveExercise = useWorkoutSession((s) => s.setActiveExercise);
  const addSavedExercise = useWorkoutSession((s) => s.addSavedExercise);
  const addCustomExercise = useWorkoutSession((s) => s.addCustomExercise);
  const savedExercises = useWorkoutSession((s) => s.savedExercises);
  const startTraining = useWorkoutTimer((s) => s.startTraining);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setCreating(false);
    }
  }, [open]);

  // Get contextual recommendations based on current muscle group
  // Uses context.exercises directly - no local computation
  const currentExerciseNames = useMemo(() => exercises.map(e => e.name), [exercises]);
  const recommendations = useMemo(() => {
    const muscleLabel = muscleGroup ? getMuscleGroupLabel(muscleGroup) : null;
    if (!muscleLabel) return [];
    return getRecommendationsForMuscle(muscleLabel, currentExerciseNames);
  }, [muscleGroup, currentExerciseNames]);

  // Recent names from context - pre-computed
  const recentNames = recentExercises;
  const favoriteNames = useMemo(() => savedExercises.slice(0, 6), [savedExercises]);

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    return searchRegistry(query);
  }, [query]);

  const hasExactMatch = useMemo(() => {
    if (!query.trim()) return false;
    return searchResults.some((r) => r.displayName === query.trim());
  }, [query, searchResults]);

  const canCreate = query.trim().length >= 2 && !hasExactMatch;

  const handleAdd = (name: string) => {
    setActiveExercise(name);
    addSavedExercise(name);
    startTraining();
    onClose();
  };

  const handleCreate = () => {
    const name = query.trim();
    if (!name) return;
    const muscleEn = resolveMuscleGroupKey(newMuscle) ?? "chest";
    const entry = createUserExercise({
      name,
      primaryMuscle: newMuscle,
      movementPattern: newPattern,
    });
    addCustomExercise(name);
    handleAdd(name);
  };

  if (!open) return null;

  const muscleLabel = muscleGroup ? getMuscleGroupLabel(muscleGroup) : null;

  return (
    <div className="fixed inset-0 z-40 flex items-end bg-black/30" onClick={onClose}>
      <div
        className="w-full max-h-[85vh] bg-[rgb(var(--card))] rounded-t-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 flex items-center gap-2">
          <Search className="w-5 h-5" style={{ color: "var(--rvl-text-faint)" }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent outline-none text-base font-medium"
            placeholder={muscleLabel ? `搜索${muscleLabel}动作...` : "搜索动作..."}
            style={{ color: "var(--rvl-text-high)" }}
          />
          <button onClick={onClose} className="p-2 runtime-tap" aria-label="关闭">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 pb-4 space-y-3 overflow-y-auto no-scrollbar" style={{ maxHeight: "70vh" }}>
          {/* Search Results */}
          {query.trim() && (
            <Section title="搜索结果" icon={<Search className="w-4 h-4" />}>
              {searchResults.length === 0 && !canCreate && <EmptyRow text="无匹配动作" />}
              {searchResults.map((ex) => (
                <ListRow
                  key={`s-${ex.id}`}
                  label={ex.displayName}
                  sublabel={`${ex.primaryMuscle} · ${ex.aliases.slice(0, 2).join(", ")}`}
                  onClick={() => handleAdd(ex.displayName)}
                />
              ))}
              {canCreate && (
                <CreateRow
                  name={query.trim()}
                  onCreate={() => setCreating(true)}
                />
              )}
            </Section>
          )}

          {/* Create Form */}
          {creating && (
            <div
              className="p-3 rounded-2xl space-y-2"
              style={{ background: "var(--rvl-surface-1)", border: "1px solid var(--rvl-border-subtle)" }}
            >
              <div className="text-xs font-bold" style={{ color: "var(--rvl-text-faint)" }}>
                新建动作: {query.trim()}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold" style={{ color: "var(--rvl-text-med)" }}>肌群</span>
                {MUSCLE_OPTIONS.map((m) => (
                  <button
                    key={m}
                    onClick={() => setNewMuscle(m)}
                    className="px-2 py-1 rounded-lg text-[10px] font-bold runtime-tap"
                    style={{
                      background: newMuscle === m ? "var(--rvl-active-dim)" : "var(--rvl-surface-2)",
                      color: newMuscle === m ? "var(--rvl-active)" : "var(--rvl-text-faint)",
                      border: newMuscle === m ? "1px solid var(--rvl-active-glow)" : "1px solid var(--rvl-border-subtle)",
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold" style={{ color: "var(--rvl-text-med)" }}>类型</span>
                {["推", "拉", "蹲", "弯举", "臂屈伸", "其他"].map((p) => (
                  <button
                    key={p}
                    onClick={() => setNewPattern(p)}
                    className="px-2 py-1 rounded-lg text-[10px] font-bold runtime-tap"
                    style={{
                      background: newPattern === p ? "var(--rvl-active-dim)" : "var(--rvl-surface-2)",
                      color: newPattern === p ? "var(--rvl-active)" : "var(--rvl-text-faint)",
                      border: newPattern === p ? "1px solid var(--rvl-active-glow)" : "1px solid var(--rvl-border-subtle)",
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <button
                onClick={handleCreate}
                className="w-full py-2.5 rounded-xl text-xs font-black runtime-tap"
                style={{ background: "var(--rvl-active-dim)", color: "var(--rvl-active)", border: "1px solid var(--rvl-active-glow)" }}
              >
                创建并加入训练
              </button>
            </div>
          )}

          {/* Contextual Recommendations */}
          {!query.trim() && recommendations.length > 0 && (
            <Section title={`${muscleLabel}推荐`} icon={<Zap className="w-4 h-4" style={{ color: "var(--rvl-active)" }} />}>
              {recommendations.slice(0, 5).map((rec) => (
                <ListRow
                  key={`rec-${rec.id}`}
                  label={rec.displayName}
                  sublabel={rec.reason === "recent" ? "最近练过" : rec.reason === "frequent" ? "常练动作" : "推荐动作"}
                  onClick={() => handleAdd(rec.displayName)}
                />
              ))}
            </Section>
          )}

          {/* Recent */}
          {!query.trim() && (
            <>
              <Section title="本次训练" icon={<Clock className="w-4 h-4" />}>
                {recentNames.length === 0 ? <EmptyRow text="暂无动作，从上方推荐开始" /> : recentNames.map((n) => (
                  <ListRow key={`r-${n}`} label={getDisplayName(n)} onClick={() => handleAdd(n)} />
                ))}
              </Section>

              <Section title="收藏" icon={<Star className="w-4 h-4" />}>
                {favoriteNames.length === 0 ? <EmptyRow text="暂无收藏" /> : favoriteNames.map((n) => (
                  <ListRow key={`f-${n}`} label={getDisplayName(n)} onClick={() => handleAdd(n)} />
                ))}
              </Section>
            </>
          )}
        </div>
      </div>
    </div>
  );
});

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs font-bold" style={{ color: "var(--rvl-text-faint)" }}>
        {icon}
        {title}
      </div>
      <div className="divide-y divide-[var(--rvl-border-subtle)] rounded-2xl border border-[var(--rvl-border-subtle)] overflow-hidden">
        {children}
      </div>
    </div>
  );
}

function ListRow({ label, sublabel, onClick }: { label: string; sublabel?: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full px-3 py-3 flex items-center justify-between runtime-tap text-left"
      style={{ background: "var(--rvl-surface-1)" }}
    >
      <div className="min-w-0">
        <span className="text-sm font-bold block truncate" style={{ color: "var(--rvl-text-high)" }}>
          {label}
        </span>
        {sublabel && (
          <span className="text-[10px] font-medium block truncate" style={{ color: "var(--rvl-text-faint)" }}>
            {sublabel}
          </span>
        )}
      </div>
      <Plus className="w-4 h-4 shrink-0" style={{ color: "var(--rvl-text-faint)" }} />
    </button>
  );
}

function CreateRow({ name, onCreate }: { name: string; onCreate: () => void }) {
  return (
    <button
      onClick={onCreate}
      className="w-full px-3 py-3 flex items-center justify-between runtime-tap"
      style={{ background: "var(--rvl-surface-1)" }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <Sparkles className="w-4 h-4 shrink-0" style={{ color: "var(--rvl-active)" }} />
        <span className="text-sm font-bold truncate" style={{ color: "var(--rvl-active)" }}>
          创建 "{name}"
        </span>
      </div>
      <Plus className="w-4 h-4 shrink-0" style={{ color: "var(--rvl-active)" }} />
    </button>
  );
}

function EmptyRow({ text }: { text: string }) {
  return (
    <div
      className="px-3 py-3 text-sm"
      style={{ color: "var(--rvl-text-faint)", background: "var(--rvl-surface-1)" }}
    >
      {text}
    </div>
  );
}

export default ExerciseCommandCenter;
