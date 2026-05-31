// src/app/training-log/components/CalendarView.tsx
"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { TrainingLog } from "../types"

interface CalendarViewProps {
  logs: TrainingLog[]
  selectedDate: string | null
  onSelectDate: (date: string | null) => void
}

export default function CalendarView({
  logs,
  selectedDate,
  onSelectDate,
}: CalendarViewProps) {
  // Get unique dates from logs
  const uniqueDates = [...new Set(logs.map((log) => log.date))].sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  )

  const getDayLabel = (dateStr: string) => {
    const date = new Date(dateStr)
    const today = new Date().toISOString().split("T")[0]
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0]

    if (dateStr === today) return "今天"
    if (dateStr === yesterday) return "昨天"

    const days = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"]
    return days[date.getDay()]
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">训练日历</h2>
        <div className="flex gap-1">
          <button
            onClick={() => onSelectDate(null)}
            className={`px-3 py-1 text-xs rounded-full border transition-colors ${
              selectedDate === null
                ? "bg-primary text-white border-primary"
                : "bg-card text-muted-foreground border-border hover:border-primary/50"
            }`}
          >
            全部
          </button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {uniqueDates.map((date) => {
          const log = logs.find((l) => l.date === date)
          const isSelected = selectedDate === date
          const isCompleted = log?.status === "completed"

          return (
            <button
              key={date}
              onClick={() => onSelectDate(isSelected ? null : date)}
              className={`flex flex-col items-center min-w-[64px] p-3 rounded-2xl border transition-all ${
                isSelected
                  ? "bg-primary text-white border-primary"
                  : isCompleted
                  ? "bg-success/10 text-success border-success/30"
                  : "bg-card text-muted-foreground border-border"
              }`}
            >
              <span className="text-xs opacity-80">{getDayLabel(date)}</span>
              <span className="text-lg font-bold">
                {date.split("-")[2]}
              </span>
              <span className="text-[10px] opacity-60">
                {date.split("-")[1]}月
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
