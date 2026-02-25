/** Escalations API (agent support requests). */

export type EscalationStatus = "open" | "closed";
export type EscalationPriority = "low" | "normal" | "high" | "urgent";
export type SenderType = "suggest_response_agent" | "general_agent" | "user";

/** Page info for escalation thread context. */
export interface EscalationPageInfo {
  id: string;
  name?: string | null;
  avatar?: string | null;
  category?: string | null;
}

/** Thread context for conversation_type=messages. */
export interface MessagesThreadContext {
  user_info?: {
    name?: string;
    profile_pic?: string;
    id?: string;
  } | null;
  page?: EscalationPageInfo | null;
}

/** Post info for escalation comments thread. */
export interface EscalationPostInfo {
  id: string;
  message?: string | null;
  full_picture?: string | null;
  photo_link?: string | null;
}

/** Participant in comments thread (escalation context). */
export interface EscalationCommentParticipant {
  facebook_page_scope_user_id?: string | null;
  name?: string | null;
  avatar?: string | null;
}

/** Thread context for conversation_type=comments. */
export interface CommentsThreadContext {
  post?: EscalationPostInfo | null;
  participants: EscalationCommentParticipant[];
  page?: EscalationPageInfo | null;
}

export interface EscalationItem {
  id: string;
  conversation_type: string;
  facebook_conversation_messages_id: string | null;
  facebook_conversation_comments_id: string | null;
  fan_page_id: string;
  owner_user_id: string;
  created_by: string;
  subject: string;
  priority: string;
  status: string;
  created_at: number | null;
  updated_at: number | null;
  suggest_response_history_id: string | null;
  /** Thread context for UI preview (messages: user_info+page, comments: post+participants+page). */
  thread_context?: MessagesThreadContext | CommentsThreadContext | null;
}

export interface EscalationMessageItem {
  id: string;
  escalation_id: string;
  sender_type: SenderType;
  content: string;
  created_at: number | null;
}

export interface EscalationDetail extends EscalationItem {
  messages: EscalationMessageItem[];
}

export interface EscalationListResponse {
  items: EscalationItem[];
  total: number;
}

export interface EscalationUpdateRequest {
  status?: EscalationStatus | null;
}

export interface EscalationMessageCreateRequest {
  content: string;
}
