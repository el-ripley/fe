import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type {
  AgentRunBranchStore,
  AgentRunEventEntry,
  AgentRunTimeline,
  AgentRunsState,
  AgentRunError,
  AgentRunWarning,
} from "@/types/store";

const MAX_RUNS_PER_BRANCH = 5;
const MAX_EVENTS_PER_RUN = 200;

const initialState: AgentRunsState = {
  runsByConversationId: {},
};

interface AgentRunEventPayload {
  conversationId: string;
  branchId: string;
  agentResponseId?: string | null;
  messageType?: string | null;
  eventName?: string | null;
  hasMessageItem?: boolean;
  receivedAt?: number;
}

const ensureBranchStore = (
  state: AgentRunsState,
  conversationId: string,
  branchId: string,
): AgentRunBranchStore => {
  if (!state.runsByConversationId[conversationId]) {
    state.runsByConversationId[conversationId] = {};
  }

  if (!state.runsByConversationId[conversationId][branchId]) {
    state.runsByConversationId[conversationId][branchId] = {
      runsById: {},
      runOrder: [],
      latestRunId: null,
      autoSuggestRunId: null,
    };
  }

  return state.runsByConversationId[conversationId][branchId];
};

const ensureRunRecord = (
  branchStore: AgentRunBranchStore,
  conversationId: string,
  branchId: string,
  agentResponseId: string,
  timestamp: number,
): AgentRunTimeline => {
  const existing = branchStore.runsById[agentResponseId];
  if (existing) {
    return existing;
  }

  const run: AgentRunTimeline = {
    agentResponseId,
    conversationId,
    branchId,
    status: "running",
    startedAt: timestamp,
    completedAt: null,
    lastUpdated: timestamp,
    events: [],
    error: null,
    warning: null,
  };

  branchStore.runsById[agentResponseId] = run;
  branchStore.runOrder.push(agentResponseId);
  branchStore.latestRunId = agentResponseId;

  while (branchStore.runOrder.length > MAX_RUNS_PER_BRANCH) {
    const oldestRunId = branchStore.runOrder.shift();
    if (!oldestRunId) continue;
    if (oldestRunId === branchStore.latestRunId) continue;
    delete branchStore.runsById[oldestRunId];
  }

  return run;
};

const agentRunsSlice = createSlice({
  name: "agentRuns",
  initialState,
  reducers: {
    ingestAgentRunEvent: (
      state,
      action: PayloadAction<AgentRunEventPayload>,
    ) => {
      const {
        conversationId,
        branchId,
        agentResponseId,
        messageType,
        eventName,
        hasMessageItem,
        receivedAt,
      } = action.payload;

      if (!conversationId || !branchId) {
        return;
      }

      const timestamp =
        typeof receivedAt === "number" && !Number.isNaN(receivedAt)
          ? receivedAt
          : Date.now();

      const branchStore = ensureBranchStore(state, conversationId, branchId);
      const isAutoSuggestEvent =
        messageType === "auto_suggest" ||
        (typeof eventName === "string" &&
          eventName.startsWith("auto_suggest."));
      
      const isSummarizationEvent =
        typeof eventName === "string" &&
        eventName.startsWith("summarization.");

      let resolvedAgentResponseId = agentResponseId ?? null;

      if (isAutoSuggestEvent) {
        if (!branchStore.autoSuggestRunId) {
          branchStore.autoSuggestRunId = `auto_suggest-${branchId}-${timestamp}`;
        }
        resolvedAgentResponseId = branchStore.autoSuggestRunId;
      } else if (isSummarizationEvent) {
        // Summarization events should use the current latest run
        resolvedAgentResponseId = branchStore.latestRunId;
      }

      if (!resolvedAgentResponseId) {
        return;
      }

      const run = ensureRunRecord(
        branchStore,
        conversationId,
        branchId,
        resolvedAgentResponseId,
        timestamp,
      );

      const eventId = `${resolvedAgentResponseId}-${eventName ?? "event"}-${timestamp}-${run.events.length}`;
      const eventEntry: AgentRunEventEntry = {
        id: eventId,
        timestamp,
        eventName: eventName ?? null,
        messageType: messageType ?? null,
        hasMessageItem: Boolean(hasMessageItem),
      };

      run.events.push(eventEntry);
      if (run.events.length > MAX_EVENTS_PER_RUN) {
        run.events.shift();
      }

      run.lastUpdated = timestamp;

      if (eventName === "agent.run.completed") {
        run.status = "completed";
        run.completedAt = timestamp;
      }

      if (eventName === "agent.run.stopped") {
        run.status = "completed";
        run.completedAt = timestamp;
      }

      if (isAutoSuggestEvent && eventName === "auto_suggest.decision.finished") {
        run.status = "completed";
        run.completedAt = timestamp;
        branchStore.autoSuggestRunId = null;
      }
    },
    updateAgentRunError: (
      state,
      action: PayloadAction<{
        conversationId: string;
        branchId: string;
        agentResponseId: string;
        error: AgentRunError;
      }>,
    ) => {
      const { conversationId, branchId, agentResponseId, error } =
        action.payload;

      const branchStore =
        state.runsByConversationId[conversationId]?.[branchId];
      if (!branchStore) return;

      const run = branchStore.runsById[agentResponseId];
      if (!run) return;

      run.status = "error";
      run.error = error;
      run.lastUpdated = Date.now();
    },
    updateAgentRunWarning: (
      state,
      action: PayloadAction<{
        conversationId: string;
        branchId: string;
        agentResponseId: string;
        warning: AgentRunWarning;
      }>,
    ) => {
      const { conversationId, branchId, agentResponseId, warning } =
        action.payload;

      const branchStore =
        state.runsByConversationId[conversationId]?.[branchId];
      if (!branchStore) return;

      const run = branchStore.runsById[agentResponseId];
      if (!run) return;

      run.status = "warning";
      run.warning = warning;
      run.lastUpdated = Date.now();
    },
    resetAgentRuns: () => ({
      runsByConversationId: {},
    }),
  },
});

export const {
  ingestAgentRunEvent,
  updateAgentRunError,
  updateAgentRunWarning,
  resetAgentRuns,
} = agentRunsSlice.actions;
export const agentRunsReducer = agentRunsSlice.reducer;

