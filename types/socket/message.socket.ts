import type { Message, Participant, AdContext } from "../api";
import type { PageScopeUserInfo } from "../api";

// Socket conversation payload (matches backend SocketConversationPayload)
export interface SocketConversationPayload {
  conversation_id: string;
  fan_page_id: string;
  facebook_page_scope_user_id: string;
  mark_as_read: boolean | null;
  conversation_created_at: number | null;
  conversation_updated_at: number | null;
  total_messages: number | null;
  unread_count: number | null;
  latest_message_id: string | null;
  latest_message_is_from_page: boolean | null;
  latest_message_facebook_time: number | null;
  page_last_seen_message_id: string | null;
  page_last_seen_at: number | null;
  user_seen_at: number | null;
  participants: Participant[] | null;
  page_name: string | null;
  page_avatar: string | null;
  page_category: string | null;
  user_info: PageScopeUserInfo | null;
  ad_context?: AdContext | null;
}

import type { MessageMetadata } from "../shared";

// Socket message payload (matches backend SocketMessagePayload)
export interface SocketMessagePayload {
  id: string;
  conversation_id: string;
  is_echo: boolean;
  text: string | null;
  photo_url: string | null;
  video_url: string | null;
  audio_url: string | null;
  template_data: Record<string, unknown> | null;
  photo_media: Record<string, unknown> | null;
  facebook_timestamp: number | null;
  created_at: number;
  updated_at: number;
  /** Present when message was sent by AI (suggest_response agent); null = admin or unknown */
  metadata?: MessageMetadata | null;
  /** Facebook message id (mid) this message replies to; null when not a reply */
  reply_to_message_id?: string | null;
}

// Message received event (when new message arrives)
export interface MessageReceivedEvent {
  type: "message_received";
  event: {
    conversation: SocketConversationPayload;
    message: SocketMessagePayload;
    metadata?: string;
  };
  source: "facebook";
}

// Read receipt payload
export interface ReadReceiptPayload {
  watermark: number;
  timestamp: number | null;
  user_seen_at: number | null;
}

// Message read event (when user reads page's message)
export interface MessageReadEvent {
  type: "message_read";
  event: {
    conversation: SocketConversationPayload;
    read_receipt: ReadReceiptPayload;
  };
  source: "facebook";
}

// Union type for all message socket events
export type MessageSocketEvent = MessageReceivedEvent | MessageReadEvent;
