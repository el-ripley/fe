import type {
  MessageReceivedEvent,
  MessageReadEvent,
  SocketConversationPayload,
  SocketMessagePayload,
  CommentEvent,
} from "../socket";
import type {
  ConversationStore,
  MessageStore,
  ConversationItemStore,
  RootCommentItemStore,
  CommentStore,
  LatestComment,
  RootComment,
} from "../store";
import { mapApiCommentToStore, mapRootCommentToStore, parseUserInfo } from "./apiToStore";
import type { Comment as CommentApi } from "../api";

/**
 * =========================
 * Messages: Socket -> Store
 * =========================
 */

/**
 * Maps Socket SocketConversationPayload to ConversationStore
 */
export const mapSocketConversationToStore = (
  conversation: SocketConversationPayload,
): ConversationStore => ({
  id: conversation.conversation_id,
  fan_page_id: conversation.fan_page_id,
  facebook_page_scope_user_id: conversation.facebook_page_scope_user_id,
  user_info: conversation.user_info,
  page_avatar: conversation.page_avatar,
  page_name: conversation.page_name,
  page_category: conversation.page_category,
  mark_as_read: conversation.mark_as_read ?? false,
  conversation_created_at: conversation.conversation_created_at ?? 0,
  conversation_updated_at: conversation.conversation_updated_at ?? 0,
  total_messages: conversation.total_messages,
  unread_count: conversation.unread_count,
  user_seen_at: conversation.user_seen_at,
  participants: conversation.participants,
  ad_context: conversation.ad_context ?? null,
});

/**
 * Maps Socket SocketMessagePayload to MessageStore
 */
export const mapSocketMessageToStore = (
  message: SocketMessagePayload,
): MessageStore => ({
  id: message.id,
  is_echo: message.is_echo,
  text: message.text,
  photo_url: message.photo_url,
  video_url: message.video_url,
  audio_url: message.audio_url,
  template_data: message.template_data,
  facebook_timestamp: message.facebook_timestamp,
  created_at: message.created_at,
  updated_at: message.updated_at,
  photo_media: message.photo_media,
  metadata: message.metadata ?? undefined,
  reply_to_message_id: message.reply_to_message_id ?? undefined,
});

/**
 * Maps Socket MessageReceivedEvent to Store types.
 * Returns optimisticIdForReplace when message has metadata.optimistic_id (or legacy event.metadata string)
 * so FE can replace the optimistic bubble instead of adding a duplicate.
 */
export const mapMessageEventToStore = (
  event: MessageReceivedEvent,
): {
  conversation: ConversationStore;
  message: MessageStore;
  conversationItem: ConversationItemStore;
  /** Legacy: top-level metadata string from event */
  metadata?: string;
  /** For dedupe: use this to replace optimistic message (from message.metadata.optimistic_id or event.metadata) */
  optimisticIdForReplace?: string;
} => {
  const { conversation, message, metadata } = event.event;

  const conversationStore = mapSocketConversationToStore(conversation);
  const messageStore = mapSocketMessageToStore(message);

  const conversationItemStore: ConversationItemStore = {
    conversation: conversationStore,
    latest_message: messageStore,
  };

  const optimisticIdForReplace =
    message.metadata?.optimistic_id ??
    (typeof metadata === "string" && metadata.startsWith("optimistic_") ? metadata : undefined);

  return {
    conversation: conversationStore,
    message: messageStore,
    conversationItem: conversationItemStore,
    metadata,
    optimisticIdForReplace,
  };
};

/**
 * Maps Socket MessageReadEvent to Store types
 * Used when user reads page's message
 */
export const mapMessageReadEventToStore = (
  event: MessageReadEvent,
): {
  conversationId: string;
  userSeenAt: number | null;
  watermark: number;
} => {
  const { conversation, read_receipt } = event.event;

  return {
    conversationId: conversation.conversation_id,
    userSeenAt: read_receipt.user_seen_at,
    watermark: read_receipt.watermark,
  };
};

/**
 * =========================
 * Comments: Socket -> Store
 * =========================
 */

export const mapSocketCommentToStore = (apiComment: CommentApi): CommentStore =>
  mapApiCommentToStore(apiComment);

export const mapSocketRootCommentToStore = (root: CommentApi): RootComment =>
  mapRootCommentToStore(root);

// Represent a root comment as a CommentStore entry (for thread list)
export const mapRootApiToCommentStore = (root: CommentApi): CommentStore => ({
  id: root.id,
  parent_comment_id: null,
  root_comment_id: null,
  message: root.message,
  photo_url: root.photo_url,
  video_url: root.video_url,
  facebook_created_time: root.facebook_created_time,
  like_count: root.like_count ?? 0,
  reply_count: root.reply_count ?? 0,
  reactions_fetched_at: root.reactions_fetched_at ?? null,
  is_hidden: root.is_hidden,
  page_seen_at: root.page_seen_at,
  deleted_at: root.deleted_at,
  created_at: root.created_at,
  updated_at: root.updated_at,
  is_from_page: root.author_kind === "page",
  author_kind: root.author_kind,
  fpsu_id: root.fpsu_id,
  fpsu_name: root.fpsu_name ?? root.page_name,
  fpsu_profile_pic: root.fpsu_profile_pic ?? root.page_avatar,
});

export const sortCommentsByFacebookTime = (comments: CommentStore[]) =>
  [...comments].sort(
    (a, b) => (a.facebook_created_time ?? 0) - (b.facebook_created_time ?? 0),
  );

export const buildCommentIdsToIndex = (comments: CommentStore[]) => {
  const dict: Record<string, number> = {};
  comments.forEach((c, idx) => {
    dict[c.id] = idx;
  });
  return dict;
};

/**
 * =========================
 * Socket Comment Event -> Store
 * =========================
 */

/**
 * Maps socket Comment to RootComment store type
 */
export const mapSocketCommentToRootComment = (
  comment: CommentApi,
): RootComment => {
  const { fpsu_id, fpsu_name, fpsu_profile_pic, author_kind } =
    parseUserInfo(comment);

  return {
    id: comment.id,
    message: comment.message,
    photo_url: comment.photo_url,
    video_url: comment.video_url,
    facebook_created_time: comment.facebook_created_time,
    like_count: comment.like_count ?? 0,
    reply_count: comment.reply_count ?? 0,
    reactions_fetched_at: comment.reactions_fetched_at ?? null,
    is_hidden: comment.is_hidden,
    deleted_at: comment.deleted_at,
    created_at: comment.created_at,
    updated_at: comment.updated_at,
    author_kind,
    page_name: comment.page_name,
    page_avatar: comment.page_avatar,
    fpsu_id,
    fpsu_name,
    fpsu_profile_pic,
  };
};

/**
 * Maps socket Comment to LatestComment store type
 */
export const mapSocketCommentToLatestComment = (
  comment: CommentApi,
): LatestComment => {
  const { fpsu_id, fpsu_name, fpsu_profile_pic, author_kind, is_from_page } =
    parseUserInfo(comment);

  return {
    id: comment.id,
    message: comment.message,
    photo_url: comment.photo_url,
    video_url: comment.video_url,
    facebook_created_time: comment.facebook_created_time,
    like_count: comment.like_count ?? 0,
    reply_count: comment.reply_count ?? 0,
    reactions_fetched_at: comment.reactions_fetched_at ?? null,
    is_from_page,
    author_kind,
    fpsu_id,
    fpsu_name,
    fpsu_profile_pic,
  };
};

/**
 * Maps CommentEvent (new format with CommentSocketEventData) to RootCommentItemStore
 */
export const mapCommentEventToRootCommentItemStore = (
  event: CommentEvent,
): RootCommentItemStore => {
  const eventData = event.event;
  const { conversation, mutated_comment } = eventData;

  // Map root comment from conversation
  const rootCommentStore = mapSocketCommentToRootComment(conversation.root_comment);

  // Map latest comment - use mutated_comment if it's newer, otherwise use latest_comment from conversation
  const latestCommentStore = conversation.latest_comment
    ? mapSocketCommentToLatestComment(conversation.latest_comment)
    : mapSocketCommentToLatestComment(mutated_comment);

  return {
    conversation_id: conversation.conversation_id,
    root_comment_id: conversation.root_comment_id,
    fan_page_id: conversation.fan_page_id,
    post_id: conversation.post_id,
    total_comments: conversation.total_comments,
    unread_count: conversation.unread_count,
    mark_as_read: conversation.mark_as_read,
    has_page_reply: conversation.has_page_reply,
    latest_comment_is_from_page: conversation.latest_comment_is_from_page,
    page: conversation.page,
    post: conversation.post,
    root_comment: rootCommentStore,
    latest_comment: latestCommentStore,
    participants: conversation.participants,
  };
};

/**
 * Maps mutated comment from CommentEvent to CommentStore
 */
export const mapMutatedCommentToStore = (event: CommentEvent): CommentStore => {
  return mapSocketCommentToStore(event.event.mutated_comment);
};
