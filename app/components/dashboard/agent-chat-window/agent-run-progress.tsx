"use client";

import { useMemo } from "react";
import { useSelector } from "react-redux";

import type { RootState } from "@/lib/store/store";
import type { AgentRunTimeline, AgentRunEventEntry } from "@/types/store";

type StageKey =
  | "queued"
  | "started"
  | "reasoning"
  | "function_call"
  | "function_output"
  | "responding"
  | "auto_suggest_deciding"
  | "completed";

type StageStatus = "active" | "done";

interface StageEntry {
  key: StageKey;
  label: string;
  description: string;
  status: StageStatus;
  startedAt?: number;
  completedAt?: number | null;
}

export type AgentRunStage = StageEntry;

const STAGE_METADATA: Record<
  StageKey,
  { label: string; description: string }
> = {
  queued: {
    label: "Request received",
    description: "Your message has been sent to the agent.",
  },
  started: {
    label: "Agent started",
    description: "Initializing context and preparing reasoning.",
  },
  reasoning: {
    label: "Agent reasoning",
    description: "LLM analyzing request and planning.",
  },
  function_call: {
    label: "Calling tool",
    description: "Agent preparing to execute a tool.",
  },
  function_output: {
    label: "Tool returned result",
    description: "Result from tool is ready.",
  },
  responding: {
    label: "Composing response",
    description: "Agent synthesizing content to respond.",
  },
  auto_suggest_deciding: {
    label: "Agent selecting suggestion",
    description: "LLM evaluating to decide suitable response.",
  },
  completed: {
    label: "Session complete",
    description: "Agent has finished the response cycle.",
  },
};

const STAGE_ORDER: StageKey[] = [
  "queued",
  "started",
  "reasoning",
  "function_call",
  "function_output",
  "responding",
  "auto_suggest_deciding",
  "completed",
];

type StageTransitionKind = "instant" | "start" | "complete";

interface StageTransition {
  key: StageKey;
  kind: StageTransitionKind;
}

const mapEventToStageTransition = (
  event: AgentRunEventEntry,
): StageTransition | null => {
  const { eventName, messageType } = event;

  if (eventName === "user.message.appended") {
    return { key: "queued", kind: "instant" };
  }

  if (eventName === "response.created") {
    return { key: "started", kind: "instant" };
  }

  if (eventName === "output_item.added") {
    if (messageType === "reasoning") {
      return { key: "reasoning", kind: "start" };
    }
    if (messageType === "function_call") {
      return { key: "function_call", kind: "start" };
    }
    if (messageType === "message") {
      return { key: "responding", kind: "start" };
    }
  }

  if (eventName === "part.added") {
    if (messageType === "reasoning") {
      return { key: "reasoning", kind: "start" };
    }
    if (messageType === "message") {
      return { key: "responding", kind: "start" };
    }
  }

  if (eventName === "part.done") {
    if (messageType === "reasoning") {
      return { key: "reasoning", kind: "complete" };
    }
    if (messageType === "message") {
      return { key: "responding", kind: "complete" };
    }
  }

  if (eventName === "output_item.done") {
    if (messageType === "reasoning") {
      return { key: "reasoning", kind: "complete" };
    }
    if (messageType === "function_call") {
      return { key: "function_call", kind: "complete" };
    }
    if (messageType === "message") {
      return { key: "responding", kind: "complete" };
    }
  }

  if (!eventName && messageType === "function_call_output") {
    return { key: "function_output", kind: "instant" };
  }

  if (eventName === "agent.run.completed") {
    return { key: "completed", kind: "instant" };
  }

  if (eventName === "auto_suggest.decision.started") {
    return { key: "auto_suggest_deciding", kind: "start" };
  }

  if (eventName === "auto_suggest.decision.finished") {
    return { key: "auto_suggest_deciding", kind: "complete" };
  }

  return null;
};

const ensureStageEntry = (
  map: Map<StageKey, StageEntry>,
  key: StageKey,
): StageEntry => {
  if (!map.has(key)) {
    map.set(key, {
      key,
      status: "active",
      startedAt: undefined,
      completedAt: undefined,
      ...STAGE_METADATA[key],
    });
  }
  return map.get(key)!;
};

const buildStageTimeline = (run: AgentRunTimeline): StageEntry[] => {
  const stageMap = new Map<StageKey, StageEntry>();

  for (const event of run.events) {
    const transition = mapEventToStageTransition(event);
    if (!transition) continue;

    const entry = ensureStageEntry(stageMap, transition.key);

    if (transition.kind === "instant") {
      entry.status = "done";
      entry.startedAt = entry.startedAt ?? event.timestamp;
      entry.completedAt = event.timestamp;
      continue;
    }

    if (transition.kind === "start") {
      if (entry.status !== "done") {
        entry.status = "active";
        entry.startedAt = entry.startedAt ?? event.timestamp;
      }
      continue;
    }

    if (transition.kind === "complete") {
      entry.status = "done";
      entry.completedAt = event.timestamp;
    }
  }

  if (run.status === "completed") {
    const completionTimestamp = run.completedAt ?? run.lastUpdated;
    stageMap.forEach((entry) => {
      if (entry.status === "active") {
        entry.status = "done";
        entry.completedAt = entry.completedAt ?? completionTimestamp;
      }
    });
  }

  return STAGE_ORDER.map((key) => stageMap.get(key)).filter(
    (entry): entry is StageEntry => Boolean(entry),
  );
};

export const useAgentRunStage = (
  conversationId?: string,
  branchId?: string,
): AgentRunStage | null => {
  const run = useSelector<RootState, AgentRunTimeline | null>((state) => {
    if (!conversationId || !branchId) return null;
    const branchStore =
      state.agentRuns.runsByConversationId[conversationId]?.[branchId];
    if (!branchStore) return null;

    const latestRunId = branchStore.latestRunId;
    if (!latestRunId) return null;

    return branchStore.runsById[latestRunId] ?? null;
  });

  return useMemo(() => {
    if (!run || run.status === "completed") return null;
    const progressEvents = run.events.filter((event) => !event.hasMessageItem);
    if (!progressEvents.length) return null;

    const filteredRun: AgentRunTimeline = {
      ...run,
      events: progressEvents,
    };

    const timeline = buildStageTimeline(filteredRun);
    if (!timeline.length) return null;

    if (!timeline.length) return null;

    return timeline[timeline.length - 1];
  }, [run]);
};

interface AgentRunProgressProps {
  stage: AgentRunStage | null;
  className?: string;
}

export function AgentRunProgress({ stage, className }: AgentRunProgressProps) {
  if (!stage) {
    return null;
  }

  const containerClass = [
    "rounded-lg border border-amber-400/30 bg-gray-100 dark:bg-slate-900/70 px-3 py-2 text-xs text-gray-700 dark:text-slate-200 shadow-sm",
    className,
  ]
    .filter((value): value is string => Boolean(value))
    .join(" ");

  return (
    <div className={containerClass}>
      <div className="flex items-center gap-2">
        <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-amber-300" />
        <div className="flex-1">
          <p className="font-medium text-gray-900 dark:text-slate-100">{stage.label}</p>
          <p className="text-[11px] text-gray-500 dark:text-slate-400">{stage.description}</p>
        </div>
      </div>
    </div>
  );
}

