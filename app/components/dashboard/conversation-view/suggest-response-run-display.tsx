"use client";

import React, { useMemo } from "react";
import { SuggestResponseIterationBlock } from "./suggest-response-iteration-block";
import type {
  SuggestResponseRunState,
  SuggestResponseIteration,
} from "@/lib/store/slice/dashboardUISlice";

const STEP_ORDER: string[] = [
  "playbook_retrieval",
  "response_generation",
];

const STEP_LABELS: Record<string, string> = {
  playbook_retrieval: "Playbook retrieval",
  response_generation: "Response generation",
};

function groupIterationsByStep(
  iterations: SuggestResponseIteration[],
): Map<string, SuggestResponseIteration[]> {
  const map = new Map<string, SuggestResponseIteration[]>();
  for (const it of iterations) {
    const step = it.step ?? "other";
    const list = map.get(step) ?? [];
    list.push(it);
    map.set(step, list);
  }
  return map;
}

interface SuggestResponseRunDisplayProps {
  runState: SuggestResponseRunState | null | undefined;
}

export function SuggestResponseRunDisplay({
  runState,
}: SuggestResponseRunDisplayProps) {
  if (!runState || !runState.run_id) {
    return null;
  }

  const { iterations, error, error_code } = runState;
  const hasIterations = iterations.length > 0;
  const hasError = !!error;

  if (!hasIterations && !hasError) {
    return null;
  }

  const byStep = useMemo(
    () => groupIterationsByStep(iterations),
    [iterations],
  );

  const orderedSteps = useMemo(() => {
    const steps = STEP_ORDER.filter((s) => (byStep.get(s)?.length ?? 0) > 0);
    const other = byStep.get("other");
    if (other?.length) steps.push("other");
    return steps;
  }, [byStep]);

  return (
    <div className="px-3 md:px-4 py-2 bg-slate-800/50 border-b border-slate-800">
      <div className="max-h-[320px] overflow-y-auto space-y-3 pr-1">
        {orderedSteps.map((stepKey) => {
          const stepIterations = byStep.get(stepKey) ?? [];
          const stepLabel =
            STEP_LABELS[stepKey] ?? (stepKey === "other" ? "Steps" : stepKey);

          return (
            <div key={stepKey} className="space-y-1.5">
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider px-0.5">
                {stepLabel}
              </p>
              <div className="space-y-2">
                {stepIterations.map((iteration, index) => (
                  <SuggestResponseIterationBlock
                    key={`${iteration.step ?? "step"}-${iteration.iteration_index}-${index}`}
                    iteration={iteration}
                    turnLabel={`Turn ${index + 1}`}
                    defaultCollapsed={true}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {/* Error display */}
        {hasError && (
          <div className="rounded-lg border border-red-500/50 bg-red-900/20 px-3 py-2">
            <p className="text-sm text-red-300">{error}</p>
            {error_code && (
              <p className="text-xs text-red-400/80 mt-1">Code: {error_code}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
