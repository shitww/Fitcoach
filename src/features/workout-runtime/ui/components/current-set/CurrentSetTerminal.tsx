"use client";

/**
 * CurrentSetTerminal
 * 组合 SetWeightControl、SetRepsControl、RPESelector、SetCompleteBar、MomentumBanner
 */

import { memo, useState, useCallback } from "react";
import { SetWeightControl } from "./SetWeightControl";
import { SetRepsControl } from "./SetRepsControl";
import { RPESelector } from "./RPESelector";
import { SetCompleteBar } from "./SetCompleteBar";
import { MomentumBanner } from "./MomentumBanner";
import type { CurrentSetProjection } from "../../../projections/CurrentSetProjection";

interface CurrentSetTerminalProps {
  set: CurrentSetProjection;
  onComplete: (weight: number, reps: number) => void;
}

export const CurrentSetTerminal = memo(function CurrentSetTerminal({ set, onComplete }: CurrentSetTerminalProps) {
  const [weight, setWeight] = useState(set.weight || set.suggestedWeight || 80);
  const [reps, setReps] = useState(set.reps || set.suggestedReps || 8);
  const [rpe, setRpe] = useState(8);

  const handleComplete = useCallback(() => {
    onComplete(weight, reps);
  }, [weight, reps, onComplete]);

  return (
    <div className="flex flex-col gap-4">
      <SetWeightControl weight={weight} onChange={setWeight} />
      <SetRepsControl reps={reps} onChange={setReps} />
      <RPESelector rpe={rpe} onChange={setRpe} />
      <SetCompleteBar setIndex={set.setIndex} totalSets={set.totalSets} onComplete={handleComplete} />
      <MomentumBanner visible={set.status === "NEXT"} />
    </div>
  );
});
