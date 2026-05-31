"use client";

import { memo, useState, useCallback, useRef, useEffect } from "react";
import { ChevronDown, ChevronUp, Check, Trophy, Timer, Flame, TrendingUp, Plus, Copy, Trash2, Zap, ToggleLeft, ToggleRight } from "lucide-react";
import { useWorkoutCommands } from "../../commands";
import { useSessionContext } from "../../domain/sessionContextEngine";
import { getDisplayName, getMuscleRelations } from "../../domain/exerciseRegistry";

const WEIGHT_CHIPS = [20, 40, 60, 80, 100];
const REP_CHIPS = [6, 8, 10, 12, 15, 20];

// ── Inline Set Editor ──

interface InlineSetEditorProps {
  index: number;
  weight: string;
  reps: string;
  completed: boolean;
  isNew?: boolean;
  onWeightChange: (v: string) => void;
  onRepsChange: (v: string) => void;
  onToggleComplete: () => void;
}

const InlineSetEditor = memo(function InlineSetEditor({
  index,
  weight,
  reps,
  completed,
  isNew,
  onWeightChange,
  onRepsChange,
  onToggleComplete,
}: InlineSetEditorProps) {
  const weightRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isNew && weightRef.current) {
      weightRef.current.focus();
      weightRef.current.select();
    }
  }, [isNew]);

  const handleWeightKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const repsInput = (e.currentTarget.parentElement?.parentElement?.querySelector("[data-role=reps-input]") as HTMLInputElement);
      repsInput?.focus();
      repsInput?.select();
    }
  };

  return (
    <div
      className="flex flex-col gap-2 px-3 py-2.5 rounded-xl transition-all duration-200"
      style={{
        background: completed ? "var(--state-completed-surface)" : "var(--rvl-surface-1)",
        border: completed ? "1px solid var(--state-completed-border)" : "1px solid var(--rvl-border-subtle)",
        boxShadow: completed ? "0 0 12px var(--state-completed-ambient)" : "none",
      }}
    >
      <div className="flex items-center gap-2">
        <span
          className="text-xs font-black tabular-nums w-6 text-center shrink-0"
          style={{ color: completed ? "var(--rvl-complete)" : "var(--rvl-text-faint)" }}
        >
          #{index + 1}
        </span>

        <div className="flex items-center gap-1.5 flex-1">
          <span className="text-[10px] font-bold" style={{ color: "var(--rvl-text-faint)" }}>重量</span>
          <input
            ref={weightRef}
            type="number"
            inputMode="decimal"
            value={weight}
            onChange={(e) => onWeightChange(e.target.value)}
            onKeyDown={handleWeightKeyDown}
            disabled={completed}
            className="w-16 text-center text-base font-black bg-transparent outline-none tabular-nums"
            style={{ color: "var(--rvl-text-hero)", borderBottom: `1px solid ${completed ? "transparent" : "var(--rvl-border-subtle)"}` }}
            placeholder="0"
          />
          <span className="text-[10px] font-bold" style={{ color: "var(--rvl-text-faint)" }}>kg</span>
        </div>

        <div className="flex items-center gap-1.5 flex-1">
          <span className="text-[10px] font-bold" style={{ color: "var(--rvl-text-faint)" }}>次数</span>
          <input
            data-role="reps-input"
            type="number"
            inputMode="numeric"
            value={reps}
            onChange={(e) => onRepsChange(e.target.value)}
            disabled={completed}
            className="w-14 text-center text-base font-black bg-transparent outline-none tabular-nums"
            style={{ color: "var(--rvl-text-hero)", borderBottom: `1px solid ${completed ? "transparent" : "var(--rvl-border-subtle)"}` }}
            placeholder="0"
          />
          <span className="text-[10px] font-bold" style={{ color: "var(--rvl-text-faint)" }}>次</span>
        </div>

        <button
          onClick={onToggleComplete}
          className="w-9 h-9 rounded-xl flex items-center justify-center runtime-tap shrink-0"
          style={{
            background: completed ? "var(--rvl-complete-dim)" : "var(--rvl-surface-2)",
            border: completed ? "1px solid var(--rvl-complete-glow)" : "1px solid var(--rvl-border-subtle)",
          }}
        >
          <Check className="w-4 h-4" style={{ color: completed ? "var(--rvl-complete)" : "var(--rvl-text-faint)" }} />
        </button>
      </div>

      {!completed && (
        <div className="flex items-center gap-3 pl-7">
          <div className="flex items-center gap-1 flex-wrap">
            {WEIGHT_CHIPS.map((w) => (
              <button
                key={w}
                onClick={() => onWeightChange(String(w))}
                className="px-2 py-1 rounded-md text-[10px] font-bold runtime-tap"
                style={{
                  background: Number(weight) === w ? "var(--rvl-active-dim)" : "var(--rvl-surface-2)",
                  color: Number(weight) === w ? "var(--rvl-active)" : "var(--rvl-text-faint)",
                  border: Number(weight) === w ? "1px solid var(--rvl-active-glow)" : "1px solid var(--rvl-border-subtle)",
                }}
              >
                {w}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            {REP_CHIPS.map((r) => (
              <button
                key={r}
                onClick={() => onRepsChange(String(r))}
                className="px-2 py-1 rounded-md text-[10px] font-bold runtime-tap"
                style={{
                  background: Number(reps) === r ? "var(--rvl-active-dim)" : "var(--rvl-surface-2)",
                  color: Number(reps) === r ? "var(--rvl-active)" : "var(--rvl-text-faint)",
                  border: Number(reps) === r ? "1px solid var(--rvl-active-glow)" : "1px solid var(--rvl-border-subtle)",
                }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

// ── Rest Timer ──

interface InlineRestTimerProps {
  exerciseName: string;
}

const InlineRestTimer = memo(function InlineRestTimer({ exerciseName }: InlineRestTimerProps) {
  const { rest, activeExercise } = useSessionContext();
  const restSecs = rest.remainingTime.seconds;
  const isVisible = restSecs > 0 && activeExercise === exerciseName;
  if (!isVisible) return null;
  const m = Math.floor(restSecs / 60);
  const s = restSecs % 60;
  return (
    <div className="mt-2 flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: "var(--rvl-rest-dim)", border: "1px solid var(--rvl-rest-glow)" }}>
      <Timer className="w-4 h-4 animate-pulse" style={{ color: "var(--rvl-rest)" }} />
      <span className="text-sm font-black tabular-nums" style={{ color: "var(--rvl-rest)" }}>休息 {m}:{String(s).padStart(2, "0")}</span>
    </div>
  );
});

// ── Hints ──
const PRHint = memo(function PRHint({
  exerciseName,
  isPR = false,
  prResult,
}: {
  exerciseName: string;
  isPR?: boolean;
  prResult?: { type: "weight" | "reps" | "volume" } | null;
}) {
  // Pure display - no store access, no calculations
  // PR detection migrated to SessionContext in future iteration
  if (!isPR && !prResult) return null;
  return (
    <div className="mt-2 flex items-center gap-1.5">
      <Trophy className="w-3.5 h-3.5" style={{ color: "var(--rvl-complete)" }} />
      <span className="text-[10px] font-bold" style={{ color: "var(--rvl-complete)" }}>
        {prResult ? `新 ${prResult.type === "weight" ? "重量" : prResult.type === "reps" ? "次数" : "容量"} PR!` : "本动作 PR"}
      </span>
    </div>
  );
});

const FatigueHint = memo(function FatigueHint({ setCount }: { setCount: number }) {
  if (setCount < 4) return null;
  const level = setCount >= 6 ? "高" : "中";
  const color = setCount >= 6 ? "var(--rvl-fatigue)" : "var(--rvl-active)";
  return (
    <div className="mt-2 flex items-center gap-1.5">
      <Flame className="w-3.5 h-3.5" style={{ color }} />
      <span className="text-[10px] font-bold" style={{ color }}>疲劳度 {level}</span>
    </div>
  );
});

// ── Finish Set Button ──
const FinishSetButton = memo(function FinishSetButton({
  onFinish,
  disabled,
}: {
  onFinish: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onFinish}
      disabled={disabled}
      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-black runtime-tap"
      style={{
        background: disabled ? "var(--rvl-surface-1)" : "var(--rvl-complete-dim)",
        color: disabled ? "var(--rvl-text-faint)" : "var(--rvl-complete)",
        border: disabled ? "1px solid var(--rvl-border-subtle)" : "1px solid var(--rvl-complete-glow)",
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Check className="w-4 h-4" />
      完成本组
    </button>
  );
});

// ── Auto Rest Toggle ──
const AutoRestToggle = memo(function AutoRestToggle({
  enabled,
  onToggle,
}: {
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl text-[10px] font-bold runtime-tap"
      style={{
        background: enabled ? "var(--rvl-rest-dim)" : "var(--rvl-surface-2)",
        color: enabled ? "var(--rvl-rest)" : "var(--rvl-text-faint)",
        border: "1px solid var(--rvl-border-subtle)",
      }}
    >
      {enabled ? <ToggleRight className="w-3.5 h-3.5" /> : <ToggleLeft className="w-3.5 h-3.5" />}
      自动休息
    </button>
  );
});

// ── Action Bar ──
const ExerciseActionBar = memo(function ExerciseActionBar({
  onAddSet,
  onDuplicate,
  onDelete,
  onStartRest,
  onFinishSet,
  canFinish,
  autoRestEnabled,
  onToggleAutoRest,
}: {
  onAddSet: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onStartRest: () => void;
  onFinishSet: () => void;
  canFinish: boolean;
  autoRestEnabled: boolean;
  onToggleAutoRest: () => void;
}) {
  return (
    <div className="mt-4 space-y-3">
      {/* Primary action: Finish Set */}
      <FinishSetButton onFinish={onFinishSet} disabled={!canFinish} />

      {/* Secondary actions */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={onAddSet}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold runtime-tap"
          style={{ background: "var(--rvl-active-dim)", color: "var(--rvl-active)", border: "1px solid var(--rvl-active-glow)" }}
        >
          <Plus className="w-3.5 h-3.5" />
          新增组
        </button>
        <button
          onClick={onStartRest}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold runtime-tap"
          style={{ background: "var(--rvl-rest-dim)", color: "var(--rvl-rest)", border: "1px solid var(--rvl-rest-glow)" }}
        >
          <Timer className="w-3.5 h-3.5" />
          开始休息
        </button>
        <AutoRestToggle enabled={autoRestEnabled} onToggle={onToggleAutoRest} />
        <div className="flex-1" />
        <button
          onClick={onDuplicate}
          className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[10px] font-bold runtime-tap"
          style={{ background: "var(--rvl-surface-2)", color: "var(--rvl-text-med)", border: "1px solid var(--rvl-border-subtle)" }}
        >
          <Copy className="w-3.5 h-3.5" />
          复制
        </button>
        <button
          onClick={onDelete}
          className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[10px] font-bold runtime-tap"
          style={{ background: "var(--rvl-surface-2)", color: "var(--rvl-fatigue)", border: "1px solid var(--rvl-border-subtle)" }}
        >
          <Trash2 className="w-3.5 h-3.5" />
          删除
        </button>
      </div>
    </div>
  );
});

// ── Main Card ──
interface ExerciseRuntimeCardProps {
  exerciseName: string;
  isActive?: boolean;
}

const ExerciseRuntimeCard = memo(function ExerciseRuntimeCard({
  exerciseName,
  isActive = false,
}: ExerciseRuntimeCardProps) {
  const [expanded, setExpanded] = useState(isActive);
  const [localSets, setLocalSets] = useState<{ weight: string; reps: string; completed: boolean }[]>([]);
  const [justAddedIndex, setJustAddedIndex] = useState<number | null>(null);
  const [autoRestEnabled, setAutoRestEnabled] = useState(true);

  // ───────────────────────────────────────────────────────────────────────────
  // SessionContext: All exercise data from unified context
  // ───────────────────────────────────────────────────────────────────────────
  const context = useSessionContext();
  const {
    getExerciseVolume,
    getExerciseCompletedSets,
    getExerciseProgress,
    isExerciseComplete,
  } = context;

  // ───────────────────────────────────────────────────────────────────────────
  // Command Layer: All mutations through dispatch
  // ───────────────────────────────────────────────────────────────────────────
  const { dispatch } = useWorkoutCommands();
  const exerciseContext = context.exerciseContexts.find(ec => ec.name === exerciseName);
  // Build projection from context data
  const sets = exerciseContext?.sets || [];
  const projection = {
    name: exerciseName,
    sets: sets as Array<{ weight: number | string; reps: number | string; completed: boolean }>,
    completedSets: exerciseContext?.completedSets || context.getExerciseCompletedSets(exerciseName) || 0,
    isActive: context.activeExercise === exerciseName,
    totalVolume: context.getExerciseVolume(exerciseName) || 0,
    currentSetNumber: (context.getExerciseCompletedSets(exerciseName) || 0) + 1,
  };

  // Track which exercise we've initialized to prevent infinite loops
  const initializedExerciseRef = useRef<string | null>(null);

  // CRITICAL FIX: Sync local sets with projection, and ensure at least one empty set exists when active
  useEffect(() => {
    // Only initialize once per exercise
    if (initializedExerciseRef.current === exerciseName) return;

    const projectedSets = projection.sets.map((s) => ({ weight: String(s.weight), reps: String(s.reps), completed: s.completed }));

    // If no sets from projection and card is active, initialize with one empty set
    if (projectedSets.length === 0 && isActive) {
      setLocalSets([{ weight: "", reps: "", completed: false }]);
      initializedExerciseRef.current = exerciseName;
    } else if (projectedSets.length > 0) {
      setLocalSets(projectedSets);
      initializedExerciseRef.current = exerciseName;
    }

    if (isActive) setExpanded(true);
  }, [exerciseName, isActive, projection.sets.length]); // Use length instead of array to stabilize

  // ───────────────────────────────────────────────────────────────────────────
  // All statistics from SessionContext - NO local calculations
  // ───────────────────────────────────────────────────────────────────────────
  const completedSets = getExerciseCompletedSets(exerciseName);
  const completedVol = getExerciseVolume(exerciseName);
  const progress = getExerciseProgress(exerciseName);
  const isComplete = isExerciseComplete(exerciseName);

  // Get last completed set for display
  type ExerciseWithSets = {name: string; sets: Array<{completed?: boolean; weight?: number; reps?: number}>};
  const exercise = (context.exercises as ExerciseWithSets[]).find((e) => e.name === exerciseName);
  const lastSet = exercise?.sets.filter((s) => s.completed).pop();

  const handleToggleComplete = useCallback(
    (idx: number) => {
      setLocalSets((prev) => {
        const next = [...prev];
        const row = next[idx];
        if (!row) return prev;
        const wasCompleted = row.completed;
        const nowCompleted = !wasCompleted;
        next[idx] = { ...row, completed: nowCompleted };

        if (!wasCompleted && row.weight && row.reps) {
          // Use Command Layer for all mutations
          dispatch({
            type: "SET_ACTIVE_EXERCISE",
            payload: { exerciseName }
          });
          dispatch({
            type: "UPDATE_INPUT",
            payload: { field: "weight", value: row.weight }
          });
          dispatch({
            type: "UPDATE_INPUT",
            payload: { field: "reps", value: row.reps }
          });
          const result = dispatch({
            type: "COMPLETE_SET",
            payload: {
              exerciseName,
              weight: row.weight,
              reps: row.reps,
              autoRest: autoRestEnabled,
              restDuration: 90,
            }
          });
          if (result.ok) {
            // Command Layer handles both rest and set increment
          }
        }
        return next;
      });
    },
    [exerciseName, dispatch, autoRestEnabled]
  );

  const handleWeightChange = useCallback((idx: number, v: string) => {
    setLocalSets((prev) => { const n = [...prev]; if (n[idx]) n[idx] = { ...n[idx], weight: v }; return n; });
  }, []);

  const handleRepsChange = useCallback((idx: number, v: string) => {
    setLocalSets((prev) => { const n = [...prev]; if (n[idx]) n[idx] = { ...n[idx], reps: v }; return n; });
  }, []);

  const handleAddSet = useCallback(() => {
    setLocalSets((prev) => {
      const n = [...prev, { weight: "", reps: "", completed: false }];
      setJustAddedIndex(n.length - 1);
      return n;
    });
  }, []);

  const handleStartRest = useCallback(() => {
    dispatch({
      type: "SET_ACTIVE_EXERCISE",
      payload: { exerciseName }
    });
    dispatch({
      type: "START_REST",
      payload: { duration: 90 }
    });
  }, [exerciseName, dispatch]);

  const handleDuplicate = useCallback(() => {
    dispatch({
      type: "DUPLICATE_EXERCISE",
      payload: { exerciseName }
    });
  }, [exerciseName, dispatch]);

  const handleDelete = useCallback(() => {
    dispatch({
      type: "REMOVE_EXERCISE",
      payload: { exerciseName }
    });
  }, [exerciseName, dispatch]);

  // "完成本组" button handler: completes the first uncompleted set
  const handleFinishSet = useCallback(() => {
    const firstUncompleted = localSets.findIndex((s) => !s.completed);
    if (firstUncompleted >= 0) {
      handleToggleComplete(firstUncompleted);
    } else {
      // All completed, add new and complete it
      handleAddSet();
      setTimeout(() => {
        setLocalSets((prev) => {
          const idx = prev.length - 1;
          if (idx >= 0 && !prev[idx].completed && prev[idx].weight && prev[idx].reps) {
            handleToggleComplete(idx);
          }
          return prev;
        });
      }, 50);
    }
  }, [localSets, handleToggleComplete, handleAddSet]);

  const canFinish = localSets.some((s) => !s.completed && s.weight && s.reps);

  useEffect(() => {
    if (justAddedIndex !== null) {
      const t = setTimeout(() => setJustAddedIndex(null), 300);
      return () => clearTimeout(t);
    }
  }, [justAddedIndex]);

  const displaySets = localSets.length > 0 ? localSets : isActive ? [{ weight: "", reps: "", completed: false }] : [];
  const displayName = getDisplayName(exerciseName);
  const muscleRel = getMuscleRelations(exerciseName);

  // Active card is always expanded and takes more visual space
  const cardPadding = isActive ? "p-5" : "p-4";
  const cardSpacing = isActive ? "space-y-4" : "space-y-3";

  return (
    <div
      className={`rounded-2xl ${cardPadding} transition-all duration-300 rvl-animate-enter`}
      style={{
        background: isActive ? "var(--rvl-surface-2)" : "var(--rvl-surface-1)",
        border: isActive ? "1px solid var(--rvl-border-med)" : "1px solid var(--rvl-border-subtle)",
        boxShadow: isActive ? "0 0 20px color-mix(in srgb, rgb(var(--primary)) 4%, transparent)" : "none",
        minHeight: isActive ? "60vh" : undefined,
      }}
    >
      <button onClick={() => !isActive && setExpanded((p) => !p)} className="w-full flex items-start justify-between gap-2 text-left">
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-black leading-tight truncate" style={{ color: isActive ? "var(--rvl-text-hero)" : "var(--rvl-text-high)" }}>
            {displayName}
          </h3>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {completedSets > 0 && (
              <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md" style={{ background: "var(--rvl-complete-dim)", color: "var(--rvl-complete)" }}>
                {completedSets}组
              </span>
            )}
            {lastSet && (
              <span className="text-[10px] font-semibold" style={{ color: "var(--rvl-text-faint)" }}>
                最近 {lastSet.weight}kg × {lastSet.reps}
              </span>
            )}
            {muscleRel && (
              <span className="text-[10px] font-bold" style={{ color: "var(--rvl-active)" }}>
                {muscleRel.primary}
              </span>
            )}
          </div>
        </div>
        {!isActive && (
          <div className="shrink-0 mt-1" style={{ color: "var(--rvl-text-faint)" }}>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        )}
      </button>

      {!expanded && !isActive && (
        <div className="mt-1 flex items-center gap-3 flex-wrap">
          <PRHint exerciseName={exerciseName} />
          <FatigueHint setCount={completedSets} />
        </div>
      )}

      {(expanded || isActive) && (
        <div className={cardSpacing}>
          <PRHint exerciseName={exerciseName} />
          <FatigueHint setCount={completedSets} />
          <InlineRestTimer exerciseName={exerciseName} />

          {completedVol > 0 && (
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" style={{ color: "var(--rvl-active)" }} />
              <span className="text-[10px] font-bold" style={{ color: "var(--rvl-text-faint)" }}>容量</span>
              <span className="text-xs font-black tabular-nums" style={{ color: "var(--rvl-active)" }}>{completedVol.toLocaleString()}kg</span>
            </div>
          )}

          <div className="space-y-2">
            {displaySets.map((set, i) => (
              <InlineSetEditor
                key={`${exerciseName}-set-${i}`}
                index={i}
                weight={set.weight}
                reps={set.reps}
                completed={set.completed}
                isNew={justAddedIndex === i}
                onWeightChange={(v) => handleWeightChange(i, v)}
                onRepsChange={(v) => handleRepsChange(i, v)}
                onToggleComplete={() => handleToggleComplete(i)}
              />
            ))}
          </div>

          <ExerciseActionBar
            onAddSet={handleAddSet}
            onDuplicate={handleDuplicate}
            onDelete={handleDelete}
            onStartRest={handleStartRest}
            onFinishSet={handleFinishSet}
            canFinish={canFinish}
            autoRestEnabled={autoRestEnabled}
            onToggleAutoRest={() => setAutoRestEnabled((p) => !p)}
          />
        </div>
      )}
    </div>
  );
});

export default ExerciseRuntimeCard;
