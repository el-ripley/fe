export type AgentRunStatus = "running" | "completed" | "error" | "warning";

export interface AgentRunEventEntry {
  id: string;
  timestamp: number;
  eventName?: string | null;
  messageType?: string | null;
  hasMessageItem: boolean;
}

export interface AgentRunError {
  type: "failed" | "stream_error" | "missing_api_key" | "unauthorized" | "validation_error" | "conversation_busy" | "internal_error";
  code: string;
  message: string;
}

export interface AgentRunWarning {
  type: "incomplete" | "refusal";
  reason: string;
  hasPartialContent: boolean;
}

export interface AgentRunTimeline {
  agentResponseId: string;
  conversationId: string;
  branchId: string;
  status: AgentRunStatus;
  startedAt: number;
  completedAt?: number | null;
  lastUpdated: number;
  events: AgentRunEventEntry[];
  error?: AgentRunError | null;
  warning?: AgentRunWarning | null;
}

export interface AgentRunBranchStore {
  runsById: Record<string, AgentRunTimeline>;
  runOrder: string[];
  latestRunId: string | null;
  autoSuggestRunId: string | null;
}

export interface AgentRunsState {
  runsByConversationId: Record<
    string,
    Record<string, AgentRunBranchStore>
  >;
}


