import { CursorPaginatedResponse, MessageMetadata } from "../shared";
import { PageScopeUserInfo } from "./auth.api";

export interface Message {
  id: string;
  conversation_id: string;
  is_echo: boolean;
  text: string | null;
  photo_url: string | null;
  video_url: string | null;
  audio_url: string | null;
  template_data: Record<string, unknown> | null;
  facebook_timestamp: number | null;
  created_at: number;
  updated_at: number;
  photo_media?: Record<string, unknown> | null;
  /** Present when message was sent by AI (suggest_response agent); null = admin or unknown */
  metadata?: MessageMetadata | null;
  /** Facebook message id (mid) this message replies to; null when not a reply */
  reply_to_message_id?: string | null;
}

export interface Participant {
  facebook_page_scope_user_id: string;
  name: string | null;
  profile_pic: string | null;
}

export interface AdContext {
  ad_id?: string;
  source?: string;          // "ADS"
  type?: string;            // "OPEN_THREAD"
  ad_title?: string;
  photo_url?: string;
  video_url?: string;
  post_id?: string;
  product_id?: string;
}

export interface Conversation {
  conversation_id: string;
  fan_page_id: string;
  facebook_page_scope_user_id: string;
  mark_as_read: boolean;
  conversation_created_at: number;
  conversation_updated_at: number;
  page_name: string | null;
  page_avatar: string | null;
  page_category: string | null;
  user_info: PageScopeUserInfo | null;
  total_messages: number | null;
  unread_count: number | null;
  participants: Participant[] | null;
  ad_context?: AdContext | null;
}

export interface LatestMessage {
  id: string;
  conversation_id: string;
  is_echo: boolean;
  text: string | null;
  photo_url: string | null;
  video_url: string | null;
  audio_url: string | null;
  template_data: Record<string, unknown> | null;
  facebook_timestamp: number | null;
  created_at: number;
  updated_at: number;
  metadata?: MessageMetadata | null;
  /** Facebook message id (mid) this message replies to; null when not a reply */
  reply_to_message_id?: string | null;
}

export interface ConversationItem {
  conversation: Conversation;
  latest_message: LatestMessage | null;
}

// Cursor-based response for conversations list
export type ConversationsResponse = CursorPaginatedResponse<ConversationItem>;

// Cursor-based response for conversation messages
export type ConversationMessagesResponse = CursorPaginatedResponse<Message>;

export interface MarkConversationAsReadRequest {
  mark_as_read: boolean;
}

export interface MarkConversationAsReadResponse {
  success: boolean;
  message: string | null;
  conversation: Conversation | null;
}

export interface MarkAllMessagesSeenResponse {
  success: boolean;
  message: string | null;
  conversation: Conversation | null;
}

export interface SendMessageRequest {
  conversation_id: string;
  message?: string;
  video_url?: string;
  image_urls?: string[];
  metadata?: string;
  /** Facebook message id (mid) of the message to reply to; omit for normal message */
  reply_to_message_id?: string | null;
}

export interface SendMessageResponse {
  success: boolean;
  message: string;
  conversation: Conversation | null;
}
