// src/app/training-log/components/SummaryCards.tsx
"use client"

import { Calendar, Activity, Target, Clock } from "lucide-react"
import { TrainingLog } from "../types"

interface SummaryCardsProps {
  logs: TrainingLog[]
}

export default function SummaryCards({ logs }: SummaryCardsProps) {
  const completedLogs = logs.filter((log) => log.status === "completed")

  const totalWorkouts = completedLogs.length
  const totalVolume = completedLogs.reduce((sum, log) => sum + log.volume, 0)
  const totalSets = completedLogs.reduce((sum, log) => sum + log.sets, 0)
  const avgDuration =
    completedLogs.length > 0
      ? Math.round(
          completedLogs.reduce((sum, log) => sum + log.duration, 0) /
            completedLogs.length
        )
      : 0

  const stats = [
    {
      icon: Calendar,
      label: "训练次数",
      value: totalWorkouts,
      unit: "次",
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      icon: Activity,
      label: "训练总量",
      value: totalVolume >= 1000 ? (totalVolume / 1000).toFixed(1) : totalVolume,
      unit: totalVolume >= 1000 ? "t" : "kg",
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      icon: Target,
      label: "完成组数",
      value: totalSets,
      unit: "组",
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      icon: Clock,
      label: "平均时长",
      value: avgDuration,
      unit: "分钟",
      color: "text-info",
      bgColor: "bg-info/10",
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="rounded-2xl p-4 border border-border bg-card transition-all hover:border-primary/20"
        >
          <div className="flex items-center gap-2 mb-2">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${stat.bgColor}`}
            >
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <span className="text-xs text-muted-foreground">{stat.label}</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-foreground">
              {stat.value}
            </span>
            <span className="text-sm text-muted-foreground">{stat.unit}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
