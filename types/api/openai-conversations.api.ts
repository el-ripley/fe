import { CursorPaginatedResponse } from "../shared";

export interface ConversationSettings {
  model: string;
  reasoning?: string;
  verbosity?: string;
  web_search_enabled?: boolean;
}

export interface OpenAIConversation {
  id: string;
  user_id: string;
  title?: string | null;
  current_branch_id?: string | null;
  settings?: ConversationSettings | null;
  created_at: number;
  updated_at: number;
}

export interface OpenAIConversationDetail extends OpenAIConversation {
  message_sequence_counter: number;
  oldest_message_id?: string | null;
  branches: OpenAIBranch[];
}

export type OpenAIConversationsPaginatedResponse =
  CursorPaginatedResponse<OpenAIConversation>;

export interface CreateOpenAIConversationRequest {
  title?: string;
  developer_message?: string;
}

export interface UpdateOpenAIConversationRequest {
  branch_id?: string | null;
  title?: string;
}

export interface UpdateConversationSettingsRequest {
  settings?: string;
  model?: string;
  reasoning?: string;
  verbosity?: string;
  web_search_enabled?: boolean;
}

export interface OpenAIBranch {
  id: string;
  conversation_id: string;
  created_from_message_id?: string | null;
  created_from_branch_id?: string | null;
  message_ids: string[];
  branch_name?: string | null;
  is_active: boolean;
  created_at: number;
  updated_at: number;
}

export type OpenAIBranchList = OpenAIBranch[];

export interface UpdateBranchNameRequest {
  branch_name?: string | null;
}

export interface WebSearchAction {
  type: "search" | "open_page" | "find_in_page";
  query?: string;
  domains?: string[];
}

export interface UrlCitation {
  type: "url_citation";
  start_index: number;
  end_index: number;
  url: string;
  title: string;
}

export interface OutputTextContentItem {
  type: "output_text";
  text: string;
  annotations?: UrlCitation[];
}

export type ContentItem = OutputTextContentItem;

export interface OpenAIMessage {
  id: string;
  conversation_id: string;
  sequence_number?: number | null;
  role: string;
  type: string;
  content?: unknown;
  reasoning_summary?: Array<Record<string, unknown>> | null;
  encrypted_content?: string | null;
  call_id?: string | null;
  function_name?: string | null;
  function_arguments?: Record<string, unknown> | null;
  function_output?: unknown;
  status?: string | null;
  created_at: number;
  updated_at: number;
  is_modified: boolean;
  modified_content?: string | null;
  modified_reasoning_summary?: Array<Record<string, unknown>> | null;
  modified_function_arguments?: Record<string, unknown> | null;
  modified_function_output?: unknown;
  is_hidden: boolean;
  recipient?: string | null;
  settings?: Record<string, unknown> | null;
  end_turn?: boolean;
  metadata?: Record<string, unknown> | null;
  web_search_action?: WebSearchAction;
  // Note: annotations are now inside content[].annotations, not at message level
  [key: string]: unknown;
}

export interface OpenAIConversationMessagesResponse {
  items: OpenAIMessage[];
  has_more: boolean;
  next_cursor: number | null;
}

export type MessageResponse = OpenAIMessage;

