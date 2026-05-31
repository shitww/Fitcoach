// src/app/training-log/components/TrainingDetailModal.tsx
"use client"

import { X, Dumbbell, Clock, Calendar, Trophy } from "lucide-react"
import { TrainingLog } from "../types"

interface TrainingDetailModalProps {
  log: TrainingLog | null
  onClose: () => void
}

export default function TrainingDetailModal({
  log,
  onClose,
}: TrainingDetailModalProps) {
  if (!log) return null

  const formatVolume = (vol: number) => {
    if (vol >= 1000) return `${(vol / 1000).toFixed(1)}t`
    return `${vol}kg`
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-background rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[85vh] overflow-hidden animate-in slide-in-from-bottom-10 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              {log.workoutName}
            </h2>
            <p className="text-sm text-muted-foreground">{log.date}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4 overflow-y-auto max-h-[calc(85vh-200px)]">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-2xl bg-card border border-border text-center">
              <Clock className="w-4 h-4 mx-auto mb-1 text-primary" />
              <div className="text-lg font-bold">{log.duration}</div>
              <div className="text-xs text-muted-foreground">分钟</div>
            </div>
            <div className="p-3 rounded-2xl bg-card border border-border text-center">
              <Dumbbell className="w-4 h-4 mx-auto mb-1 text-success" />
              <div className="text-lg font-bold">
                {formatVolume(log.volume)}
              </div>
              <div className="text-xs text-muted-foreground">训练量</div>
            </div>
            <div className="p-3 rounded-2xl bg-card border border-border text-center">
              <Trophy className="w-4 h-4 mx-auto mb-1 text-warning" />
              <div className="text-lg font-bold">{log.sets}</div>
              <div className="text-xs text-muted-foreground">组数</div>
            </div>
          </div>

          {/* Status Badge */}
          <div className="flex justify-center">
            <span
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                log.status === "completed"
                  ? "bg-success/10 text-success"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {log.status === "completed" ? "✓ 已完成" : "○ 已跳过"}
            </span>
          </div>

          {/* Exercises */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground">
              训练动作 ({log.exercises.length})
            </h3>

            {log.exercises.length > 0 ? (
              <div className="space-y-2">
                {log.exercises.map((exercise, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-xl bg-card border border-border"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-medium text-foreground">
                          {exercise.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {exercise.sets} 组 × {exercise.reps} 次 @ {" "}
                          {exercise.weight}kg
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-foreground">
                      {exercise.sets * exercise.reps * exercise.weight > 0
                        ? `${(
                            exercise.sets *
                            exercise.reps *
                            exercise.weight
                          ).toLocaleString()}kg`
                        : "-"}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                <p>无训练动作记录</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-card">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  )
}
