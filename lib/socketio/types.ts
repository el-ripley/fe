import { Socket } from "socket.io-client";
import type { ReactNode } from "react";
import type { MessageResponse } from "@/types";
// import { CommentEvent, MessageReceivedEvent } from "@types";

/**
 * Socket context type definition
 */
export interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  connectionError: string | null;
}

export type ActiveTabType = "conv_comments" | "conv_messages";

export interface CustomerTabData {
  type: ActiveTabType;
  id: string;
}

export interface CustomerUpdateActiveTabPayload {
  target: "customer";
  tab: CustomerTabData;
}

export interface AgentUpdateActiveTabPayload {
  target: "agent";
  tab: string;
}

export type UpdateActiveTabPayload =
  | CustomerUpdateActiveTabPayload
  | AgentUpdateActiveTabPayload;

export interface AgentTriggerPayload {
  conversation_id: string;
  new_human_mes: string;
  active_tab?: CustomerTabData;
  image_urls?: string[];
}

export interface AgentEventPayload {
  conv_id?: string;
  branch_id?: string;
  agent_response_id?: string;
  type?: string;
  event_name?: string;
  msg_item?: MessageResponse | null;
  msg_id?: string;
  delta?: string;
  // Subagent metadata
  is_subagent?: boolean;
  parent_conversation_id?: string;
  task_call_id?: string;
  [key: string]: unknown;
}

export interface AgentErrorPayload {
  error_type: "failed" | "stream_error" | "missing_api_key" | "unauthorized" | "validation_error" | "conversation_busy" | "internal_error";
  code: string;
  message: string;
  conv_id: string | null;
  branch_id?: string;
  agent_response_id?: string;
}

export interface AgentWaitingForUserPayload {
  conv_id: string;
  branch_id: string;
  agent_response_id: string;
  message: string;
}

export interface AgentQuestionAnswerPayload {
  conversation_id: string;
  message_id: string;
  call_id: string;
  answers: {
    [questionIndex: string]: string; // "0", "1", "2", "3"
  };
  text?: string; // Optional: user's free text message
  active_tab?: CustomerTabData; // Optional: active tab information
  image_urls?: string[]; // Optional: image URLs
}

export interface AgentWarningPayload {
  warning_type: "incomplete" | "refusal";
  reason: string;
  has_partial_content: boolean;
  conv_id: string;
  branch_id?: string;
  agent_response_id?: string;
}

export interface AgentStopPayload {
  conversation_id: string;
  agent_response_id: string;
}

export interface AgentStopAcknowledgedPayload {
  conversation_id: string;
  agent_response_id: string;
  message: string;
}

export interface AgentRunStoppedPayload {
  conv_id: string;
  branch_id: string;
  agent_response_id: string;
  message: string;
}

export interface EditHumesRegeneratePayload {
  conversation_id: string;
  branch_id: string;
  message_id: string;
  edited_content: string;
  image_urls?: string[];
  active_tab?: CustomerTabData;
}

export interface BranchCreatedPayload {
  conv_id: string;
  branch: {
    id: string;
    conversation_id: string;
    message_ids: string[];
    branch_name: string | null;
    is_active: boolean;
    created_at: number;
    updated_at: number;
  };
}

export interface EditHumesRegenerateAcknowledgedPayload {
  conversation_id: string;
  branch_id: string;
  message_id: string;
  message: string;
}

/**
 * Context socket event types
 */
export interface GetContextPayload {
  conversation_id: string;
  auto_trigger?: boolean;
  include_context?: boolean;
  include_tokens?: boolean;
}

export interface ContextResponsePayload {
  conversation_id: string;
  context?: unknown;
  tokens?: number;
}

export interface ContextErrorPayload {
  error: string;
}

/**
 * In-app notification socket event payload
 */
export interface NotificationNewPayload {
  id: string;
  owner_user_id: string;
  type: string;
  title: string;
  body: string | null;
  reference_type: string | null;
  reference_id: string | null;
  metadata: Record<string, unknown> | null;
  is_read: boolean;
  read_at: number | null;
  created_at: number;
}

/**
 * Socket provider props
 */
export interface SocketProviderProps {
  children: ReactNode;
}
