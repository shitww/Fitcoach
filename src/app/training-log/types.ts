// src/app/training-log/types.ts

export type TrainingStatus = "completed" | "skipped"

export type TrainingExercise = {
  name: string
  sets: number
  reps: number
  weight: number
}

export type TrainingLog = {
  id: string
  date: string
  workoutName: string
  duration: number
  volume: number
  sets: number
  status: TrainingStatus
  exercises: TrainingExercise[]
}
