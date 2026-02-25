export interface AgentSettings {
  id: string | null;
  user_id: string;
  settings: {
    model: string;
    reasoning?: string;
    verbosity?: string;
  };
  allow_auto_suggest: boolean;
  num_suggest_response: number;
  created_at?: number | null;
  updated_at?: number | null;
}

export interface AgentSettingsUpdate {
  settings?: {
    model?: string;
    reasoning?: string;
    verbosity?: string;
  };
  allow_auto_suggest?: boolean;
  num_suggest_response?: number;
}

export interface MediaItem {
  id: string; // Media asset UUID
  url: string;
  description?: string; // Optional description
}

// ====== PAGE ADMIN SUGGEST CONFIG (AUTO WEBHOOK) ======

export interface PageAdminSuggestConfigUpdate {
  settings?: Record<string, unknown>;
  auto_webhook_suggest?: boolean;
  auto_webhook_graph_api?: boolean;
  /** Debounce delay in seconds for webhook triggers (0 = immediate). */
  webhook_delay_seconds?: number;
}

export interface PageAdminSuggestConfigResponse {
  id: string | null;
  page_admin_id: string;
  settings: Record<string, unknown>;
  auto_webhook_suggest: boolean;
  auto_webhook_graph_api: boolean;
  /** Debounce delay in seconds for webhook triggers (0 = immediate). */
  webhook_delay_seconds: number;
  created_at?: number | null;
  updated_at?: number | null;
}

// ====== PAGE MEMORY (READ-ONLY) ======
// Memory is now read-only and managed by agent through tools
export interface PageMemory {
  prompt_id: string;
  fan_page_id: string;
  prompt_type: "messages" | "comments";
  rendered_content: string; // Rendered memory content in markdown format (same format as agent sees)
  block_count: number; // Number of memory blocks in this prompt
  is_active: boolean;
  created_at: number;
}

// ====== ASSIGNED PLAYBOOKS (READ-ONLY) ======
// Playbooks assigned to a page for a conversation type. Assignments managed by agent via tools.
export interface AssignedPlaybookItem {
  id: string;
  title: string;
  situation: string;
  content: string;
}

export interface AssignedPlaybooksResponse {
  playbooks: AssignedPlaybookItem[];
}

// ====== USER MEMORY (READ-ONLY) ======
// Memory is now read-only and managed by agent through tools
export interface UserMemory {
  prompt_id: string;
  fan_page_id: string;
  psid: string; // Page-scoped user ID (PSID)
  rendered_content: string; // Rendered memory content in markdown format (same format as agent sees)
  block_count: number; // Number of memory blocks in this prompt
  is_active: boolean;
  created_at: number;
}

// ====== DEPRECATED TYPES (for backward compatibility during migration) ======
// These types are deprecated but kept for type safety during migration
// @deprecated Use PageMemory instead
export interface PagePrompt {
  id: string;
  fan_page_id: string;
  owner_user_id: string;
  prompt_type: "messages" | "comments";
  content: string;
  media: MediaItem[];
  created_by_type: "user" | "agent";
  is_active: boolean;
  created_at: number;
}

// @deprecated No longer used - CRUD operations removed
export interface PagePromptCreate {
  content: string;
  media_ids?: string[]; // List of media asset UUIDs (must be uploaded first)
  created_by_type?: "user" | "agent";
  remove_unused?: boolean; // If true, remove media from old prompt that are not in new media_ids
}

// @deprecated Use UserMemory instead
export interface PageScopeUserPrompt {
  id: string;
  fan_page_id: string;
  facebook_page_scope_user_id: string;
  owner_user_id: string;
  content: string;
  media: MediaItem[];
  created_by_type: "user" | "agent";
  is_active: boolean;
  created_at: number;
}

// @deprecated No longer used - CRUD operations removed
export interface PageScopeUserPromptCreate {
  content: string;
  media_ids?: string[]; // List of media asset UUIDs (must be uploaded first)
  created_by_type?: "user" | "agent";
  remove_unused?: boolean; // If true, remove media from old prompt that are not in new media_ids. Only removes media within this prompt's scope, not dangling media.
}

// ====== GENERATE SUGGESTIONS ======

export interface GenerateSuggestionsRequest {
  conversation_type: "messages" | "comments";
  conversation_id: string;
  trigger_type?: "user" | "auto";
  /** Raw instruction to inject into suggest_response context (e.g. for testing before playbooks). */
  hint?: string | null;
}

export interface SuggestResult {
  text?: string;
  image_urls?: string[] | null;
}

export interface SuggestionItem {
  message: string;
  image_urls?: string[] | null;
  video_url?: string | null;
  attachment_url?: string | null; // For comments only
  suggest_result?: SuggestResult | null; // Optional nested suggest_result with text and image_urls
  /** Facebook message id (mid) to reply to; when set, sending this suggestion will send as reply to that message */
  reply_to_message_id?: string | null;
}

export interface GenerateSuggestionsResponse {
  history_id: string | null;
  suggestions: SuggestionItem[];
  suggestion_count: number;
  skipped?: boolean;
}

// ====== PREVIEW SYSTEM PROMPT ======
// @deprecated Endpoint removed - preview functionality no longer available
export interface PreviewSystemPromptRequest {
  conversation_type: "messages" | "comments";
  conversation_id: string;
  user_instructions?: string;
  focused_comment_id?: string;
}

// @deprecated Endpoint removed - preview functionality no longer available
export interface PreviewSystemPromptResponse {
  system_prompt: string;
  page_prompt?: string;
  page_prompt_media_count: number;
  user_prompt?: string;
  user_prompt_media_count: number;
  page_name?: string;
  user_name?: string;
  estimated_tokens?: number;
}

// ====== UPDATE SUGGEST RESPONSE HISTORY ======

export interface UpdateSuggestResponseHistoryRequest {
  selected_suggestion_index?: number | null;
  reaction?: "like" | "dislike" | null;
}

// ====== SUGGEST RESPONSE HISTORY ======

export interface SuggestResponseHistoryItem {
  id: string;
  user_id: string;
  fan_page_id: string;
  conversation_type: "messages" | "comments";
  facebook_conversation_messages_id?: string | null;
  facebook_conversation_comments_id?: string | null;
  latest_item_id: string;
  latest_item_facebook_time: number;
  page_prompt_id?: string | null;
  page_scope_user_prompt_id?: string | null;
  suggestions: SuggestionItem[];
  suggestion_count: number;
  agent_response_id: string;
  trigger_type: "user" | "auto" | "webhook_suggest" | "webhook_auto_reply";
  selected_suggestion_index?: number | null;
  reaction?: "like" | "dislike" | null;
  created_at: number;
  updated_at: number;
}

export interface SuggestResponseHistoryResponse {
  history: SuggestResponseHistoryItem;
}

export interface SuggestResponseHistoryListResponse {
  history: SuggestResponseHistoryItem[];
  total: number;
}

export interface GetSuggestResponseHistoryListParams {
  fan_page_id?: string;
  conversation_type?: "messages" | "comments";
  facebook_conversation_messages_id?: string;
  facebook_conversation_comments_id?: string;
  page_prompt_id?: string;
  page_scope_user_prompt_id?: string;
  suggestion_count?: number;
  trigger_type?: "user" | "auto" | "webhook_suggest" | "webhook_auto_reply";
  reaction?: "like" | "dislike";
  limit?: number;
  offset?: number;
}

// ====== SUGGEST RESPONSE MESSAGE (AGENT EXECUTION STEPS) ======

export interface SuggestResponseMessageItem {
  id: string;
  history_id: string;
  sequence_number: number;
  role: string;
  type: string;
  content?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
  /** Array of { text: string, type: "summary_text" } for reasoning blocks */
  reasoning_summary?: Array<Record<string, unknown>> | Record<string, unknown> | null;
  call_id?: string | null;
  function_name?: string | null;
  function_arguments?: Record<string, unknown> | null;
  function_output?: Record<string, unknown> | null;
  web_search_action?: Record<string, unknown> | null;
  status?: string | null;
  /** Which step produced this message: 'playbook_retrieval' | 'response_generation'. Older records may be null. */
  step?: string | null;
  created_at: number;
}

export interface SuggestResponseMessageListResponse {
  messages: SuggestResponseMessageItem[];
}

// ====== SUGGEST RESPONSE SOCKET EVENTS (BE Contract) ======

export type ConversationType = "messages" | "comments";

export interface SuggestResponseBasePayload {
  conversation_type: ConversationType;
  conversation_id: string;
  event_name: string;
}

export type SuggestResponseStepName =
  | "playbook_retrieval"
  | "response_generation";

export interface FunctionCallMessageItem {
  id: string;
  conversation_id: string;
  type: "function_call";
  role: string;
  call_id: string;
  function_name: string;
  function_arguments: Record<string, unknown>;
  status: string;
  created_at: number;
  updated_at: number;
  /** Step that produced this message. */
  step?: SuggestResponseStepName | null;
}

export interface FunctionCallOutputMessageItem {
  id: string;
  conversation_id: string;
  type: "function_call_output";
  role: string;
  call_id: string;
  function_output: Record<string, unknown>;
  status: string;
  created_at: number;
  updated_at: number;
  /** Step that produced this message. */
  step?: SuggestResponseStepName | null;
}

export interface RunStartedPayload extends SuggestResponseBasePayload {
  event_name: "run.started";
  run_id: string;
}

export interface StepStartedPayload extends SuggestResponseBasePayload {
  event_name: "step.started";
  run_id: string;
  step: SuggestResponseStepName;
}

export interface StepCompletedPayload extends SuggestResponseBasePayload {
  event_name: "step.completed";
  run_id: string;
  step: SuggestResponseStepName;
  result?: Record<string, unknown>;
}

export interface IterationStartedPayload extends SuggestResponseBasePayload {
  event_name: "iteration.started";
  run_id: string;
  iteration_index: number;
  step?: SuggestResponseStepName;
}

export interface ReasoningStartedPayload extends SuggestResponseBasePayload {
  event_name: "reasoning.started";
  run_id: string;
  iteration_index: number;
  msg_id: string;
  step?: SuggestResponseStepName;
}

export interface ReasoningDeltaPayload extends SuggestResponseBasePayload {
  event_name: "reasoning.delta";
  run_id: string;
  msg_id: string;
  delta: string;
  step?: SuggestResponseStepName;
}

export interface ReasoningDonePayload extends SuggestResponseBasePayload {
  event_name: "reasoning.done";
  run_id: string;
  msg_id: string;
  content: string;
  step?: SuggestResponseStepName;
}

export interface ToolCallStartedPayload extends SuggestResponseBasePayload {
  event_name: "tool_call.started";
  run_id: string;
  iteration_index: number;
  msg_item: FunctionCallMessageItem;
  step?: SuggestResponseStepName;
}

export interface ToolResultPayload extends SuggestResponseBasePayload {
  event_name: "tool_result";
  run_id: string;
  iteration_index: number;
  msg_item: FunctionCallOutputMessageItem;
  step?: SuggestResponseStepName;
}

export interface IterationDonePayload extends SuggestResponseBasePayload {
  event_name: "iteration.done";
  run_id: string;
  iteration_index: number;
  has_more: boolean;
  step?: SuggestResponseStepName;
}

export interface RunCompletedPayload extends SuggestResponseBasePayload {
  event_name: "run.completed";
  run_id: string;
  history_id: string;
  suggestions: SuggestionItem[];
  suggestion_count: number;
}

export interface RunErrorPayload extends SuggestResponseBasePayload {
  event_name: "run.error";
  run_id: string;
  error: string;
  code?: string;
}

/** Legacy payloads for backward compatibility with old backend */
export interface LegacyGeneratingPayload extends SuggestResponseBasePayload {
  event_name: "generating";
}

export interface LegacyThinkingStartedPayload extends SuggestResponseBasePayload {
  event_name: "thinking.started";
}

export interface LegacyThinkingDeltaPayload extends SuggestResponseBasePayload {
  event_name: "thinking.delta";
  delta?: string;
}

export interface LegacyThinkingDonePayload extends SuggestResponseBasePayload {
  event_name: "thinking.done";
}

export interface LegacyToolCallPayload extends SuggestResponseBasePayload {
  event_name: "tool_call";
}

export interface LegacyCompletedPayload extends SuggestResponseBasePayload {
  event_name: "completed";
  history_id?: string;
  suggestions?: SuggestionItem[];
}

export interface LegacyErrorPayload extends SuggestResponseBasePayload {
  event_name: "error";
  error?: string;
  code?: string;
}

export type SuggestResponseEventPayload =
  | RunStartedPayload
  | StepStartedPayload
  | StepCompletedPayload
  | IterationStartedPayload
  | ReasoningStartedPayload
  | ReasoningDeltaPayload
  | ReasoningDonePayload
  | ToolCallStartedPayload
  | ToolResultPayload
  | IterationDonePayload
  | RunCompletedPayload
  | RunErrorPayload
  | LegacyGeneratingPayload
  | LegacyThinkingStartedPayload
  | LegacyThinkingDeltaPayload
  | LegacyThinkingDonePayload
  | LegacyToolCallPayload
  | LegacyCompletedPayload
  | LegacyErrorPayload;

