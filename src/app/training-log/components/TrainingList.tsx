// src/app/training-log/components/TrainingList.tsx
"use client"

import { Dumbbell, Clock, CheckCircle, XCircle } from "lucide-react"
import { TrainingLog } from "../types"

interface TrainingListProps {
  logs: TrainingLog[]
  onSelect: (log: TrainingLog) => void
}

export default function TrainingList({ logs, onSelect }: TrainingListProps) {
  const formatVolume = (vol: number) => {
    if (vol >= 1000) return `${(vol / 1000).toFixed(1)}t`
    return `${vol}kg`
  }

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-foreground">
        训练记录 ({logs.length})
      </h2>

      <div className="space-y-2">
        {logs.map((log) => (
          <div
            key={log.id}
            onClick={() => onSelect(log)}
            className="p-4 rounded-2xl border border-border bg-card cursor-pointer transition-all hover:border-primary/30 active:scale-[0.98]"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    log.status === "completed"
                      ? "bg-success/10"
                      : "bg-muted"
                  }`}
                >
                  {log.status === "completed" ? (
                    <CheckCircle className="w-5 h-5 text-success" />
                  ) : (
                    <XCircle className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">
                    {log.workoutName}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {log.date}
                  </p>
                </div>
              </div>

              <span
                className={`px-2 py-1 text-xs rounded-full ${
                  log.status === "completed"
                    ? "bg-success/10 text-success"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {log.status === "completed" ? "已完成" : "跳过"}
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{log.duration} 分钟</span>
              </div>
              <div className="flex items-center gap-1">
                <Dumbbell className="w-3.5 h-3.5" />
                <span>{formatVolume(log.volume)}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-medium">{log.sets} 组</span>
              </div>
            </div>
          </div>
        ))}

        {logs.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p>暂无训练记录</p>
            <p className="text-xs mt-1">选择日期查看记录</p>
          </div>
        )}
      </div>
    </div>
  )
}
