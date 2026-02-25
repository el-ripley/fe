import type { PageScopeUserInfo, Participant, AdContext } from "../api";

// Minimal, normalized shapes for the store

export interface ConversationStore {
  id: string; // maps from conversation_id
  fan_page_id: string;
  facebook_page_scope_user_id: string;
  user_info: PageScopeUserInfo | null;
  page_avatar: string | null;
  page_name: string | null;
  page_category: string | null;
  mark_as_read: boolean;
  conversation_created_at: number;
  conversation_updated_at: number;
  total_messages: number | null;
  unread_count: number | null;
  user_seen_at: number | null; // When user last read page's messages
  participants: Participant[] | null;
  ad_context?: AdContext | null;
}

import type { MessageMetadata } from "../shared";

export interface MessageStore {
  id: string;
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
  // Optimistic update fields
  isPending?: boolean;
  optimisticMetadata?: string;
  optimisticTimestamp?: number;
}

export interface ConversationItemStore {
  conversation: ConversationStore;
  latest_message: MessageStore | null;
}

export interface ConversationMessagesStore {
  hasMore: boolean;
  nextCursor: string | null;
  limit: number;
  messageIdsToIndex: Record<string, number>;
  messages: MessageStore[];
}

export interface ConversationsState {
  // Cursor-based pagination for conversations list
  hasMoreConversations: boolean;
  nextConversationCursor: string | null;
  conversationLimit: number;

  conversationIdsToIndex: Record<string, number>;
  conversations: ConversationItemStore[];

  messagesByConversationId: Record<string, ConversationMessagesStore>;
}
