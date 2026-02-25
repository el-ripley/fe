import type { OpenAIMessage } from "../api/openai-conversations.api";

export interface AgentMessageMetadata {
  messageType?: string | null;
  status?: "in_progress" | "completed" | "idle";
  reasoningParts?: string[];
  functionName?: string | null;
  functionArguments?: Record<string, unknown> | null;
  functionOutput?: unknown;
  agentResponseId?: string | null;
  rawItem?: Record<string, unknown> | null;
}

export interface OpenAIMessageStore
  extends Omit<OpenAIMessage, "content" | "modified_content"> {
  content: string | null;
  modified_content: string | null;
  isPending?: boolean;
  agentMetadata?: AgentMessageMetadata;
}

export interface OpenAIBranchMessagesStore {
  messageIdsToIndex: Record<string, number>;
  messages: OpenAIMessageStore[];
}

export interface OpenAIConversationMessagesState {
  messagesByConversationId: Record<string, Record<string, OpenAIBranchMessagesStore>>;
  activeAgentConversationId: string | null;
}

