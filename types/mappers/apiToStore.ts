import type {
  ConversationItem,
  Message,
  LatestMessage,
  ConversationsResponse,
  ConversationMessagesResponse,
  // Comments API types
  RootCommentsResponse,
  CommentThreadResponse,
  CommentThreadSummary,
  Comment as CommentApi,
} from "../api";
import type {
  MessageStore,
  ConversationItemStore,
  ConversationMessagesStore,
  // Comments store types
  CommentStore,
  RootComment,
  LatestComment,
  RootCommentItemStore,
  CommentThread,
} from "../store";

/**
 * Maps API Message to Store Message
 */
export const mapMessageToStore = (apiMessage: Message): MessageStore => ({
  id: apiMessage.id,
  is_echo: apiMessage.is_echo,
  text: apiMessage.text,
  photo_url: apiMessage.photo_url,
  video_url: apiMessage.video_url,
  audio_url: apiMessage.audio_url,
  template_data: apiMessage.template_data,
  facebook_timestamp: apiMessage.facebook_timestamp,
  created_at: apiMessage.created_at,
  updated_at: apiMessage.updated_at,
  photo_media: apiMessage.photo_media,
  metadata: apiMessage.metadata ?? undefined,
  reply_to_message_id: apiMessage.reply_to_message_id ?? undefined,
});

/**
 * Maps API LatestMessage to Store MessageStore
 */
export const mapLatestMessageToStore = (
  apiMessage: LatestMessage | null,
): MessageStore | null => {
  if (!apiMessage) return null;
  return {
    id: apiMessage.id,
    is_echo: apiMessage.is_echo,
    text: apiMessage.text,
    photo_url: apiMessage.photo_url,
    video_url: apiMessage.video_url,
    audio_url: apiMessage.audio_url,
    template_data: apiMessage.template_data,
    facebook_timestamp: apiMessage.facebook_timestamp,
    created_at: apiMessage.created_at,
    updated_at: apiMessage.updated_at,
    metadata: apiMessage.metadata ?? undefined,
    reply_to_message_id: apiMessage.reply_to_message_id ?? undefined,
  };
};

/**
 * Maps API ConversationItem to Store ConversationItemStore
 */
export const mapConversationItemToStore = (
  apiItem: ConversationItem,
): ConversationItemStore => ({
  conversation: {
    id: apiItem.conversation.conversation_id,
    fan_page_id: apiItem.conversation.fan_page_id,
    facebook_page_scope_user_id: apiItem.conversation.facebook_page_scope_user_id,
    user_info: apiItem.conversation.user_info,
    page_avatar: apiItem.conversation.page_avatar,
    page_name: apiItem.conversation.page_name,
    page_category: apiItem.conversation.page_category,
    mark_as_read: apiItem.conversation.mark_as_read,
    conversation_created_at: apiItem.conversation.conversation_created_at,
    conversation_updated_at: apiItem.conversation.conversation_updated_at,
    total_messages: apiItem.conversation.total_messages,
    unread_count: apiItem.conversation.unread_count,
    user_seen_at: null, // Will be updated via socket events
    participants: apiItem.conversation.participants,
    ad_context: apiItem.conversation.ad_context ?? null,
  },
  latest_message: mapLatestMessageToStore(apiItem.latest_message),
});

/**
 * Maps ConversationsResponse to normalized store data (cursor-based)
 */
export const mapConversationsResponseToStore = (
  response: ConversationsResponse,
) => ({
  hasMore: response.has_more,
  nextCursor: response.next_cursor,
  conversations: response.items.map(mapConversationItemToStore),
});

/**
 * Maps ConversationMessagesResponse to normalized store data (cursor-based)
 */
export const mapConversationMessagesResponseToStore = (
  response: ConversationMessagesResponse,
): Omit<ConversationMessagesStore, "messageIdsToIndex"> => {
  const messages = response.items.map(mapMessageToStore);
  const getTimeMs = (m: MessageStore): number => {
    const ts = m.facebook_timestamp ?? m.created_at ?? 0;
    return ts < 1000000000000 ? ts * 1000 : ts;
  };
  messages.sort((a, b) => getTimeMs(a) - getTimeMs(b)); // oldest -> newest

  return {
    hasMore: response.has_more,
    nextCursor: response.next_cursor,
    limit: 20, // Default limit
    messages,
  };
};

/**
 * =========================
 * Comments: API -> Store
 * =========================
 */

/**
 * Helper function to parse user_info JSON string and extract user/page fields
 * Handles both user comments (with user_info) and page comments (with page info)
 */
export const parseUserInfo = (
  comment: CommentApi,
): {
  fpsu_id: string | null;
  fpsu_name: string | null;
  fpsu_profile_pic: string | null;
  author_kind: "user" | "page";
  is_from_page: boolean;
} => {
  const fpsu_id = comment.fpsu_id;
  let fpsu_name = comment.fpsu_name;
  let fpsu_profile_pic = comment.fpsu_profile_pic;
  let author_kind = comment.author_kind;
  let is_from_page = comment.is_from_page;

  // Determine if comment is from page
  if (is_from_page || author_kind === "page") {
    // For page comments, use page information
    if (!fpsu_name && comment.page_name) {
      fpsu_name = comment.page_name;
    }
    if (!fpsu_profile_pic && comment.page_avatar) {
      fpsu_profile_pic = comment.page_avatar;
    }
    // Set proper flags
    is_from_page = true;
    author_kind = "page";
  } else {
    // For user comments
    is_from_page = false;
    author_kind = "user";
  }

  return { fpsu_id, fpsu_name, fpsu_profile_pic, author_kind, is_from_page };
};

export const mapApiCommentToStore = (apiComment: CommentApi): CommentStore => {
  const { fpsu_id, fpsu_name, fpsu_profile_pic, author_kind, is_from_page } =
    parseUserInfo(apiComment);

  return {
    id: apiComment.id,
    parent_comment_id: apiComment.parent_comment_id,
    root_comment_id: apiComment.root_comment_id,
    message: apiComment.message,
    photo_url: apiComment.photo_url,
    video_url: apiComment.video_url,
    facebook_created_time: apiComment.facebook_created_time,
    like_count: apiComment.like_count ?? 0,
    reply_count: apiComment.reply_count ?? 0,
    reactions_fetched_at: apiComment.reactions_fetched_at ?? null,
    is_hidden: apiComment.is_hidden,
    page_seen_at: apiComment.page_seen_at,
    deleted_at: apiComment.deleted_at,
    created_at: apiComment.created_at,
    updated_at: apiComment.updated_at,
    is_from_page,
    author_kind,
    fpsu_id,
    fpsu_name,
    fpsu_profile_pic,
    metadata: apiComment.metadata ?? undefined,
  };
};

export const mapRootCommentToStore = (apiRoot: CommentApi): RootComment => {
  const { fpsu_id, fpsu_name, fpsu_profile_pic, author_kind } =
    parseUserInfo(apiRoot);

  return {
    id: apiRoot.id,
    message: apiRoot.message,
    photo_url: apiRoot.photo_url,
    video_url: apiRoot.video_url,
    facebook_created_time: apiRoot.facebook_created_time,
    like_count: apiRoot.like_count ?? 0,
    reply_count: apiRoot.reply_count ?? 0,
    reactions_fetched_at: apiRoot.reactions_fetched_at ?? null,
    is_hidden: apiRoot.is_hidden,
    deleted_at: apiRoot.deleted_at,
    created_at: apiRoot.created_at,
    updated_at: apiRoot.updated_at,
    author_kind,
    page_name: apiRoot.page_name,
    page_avatar: apiRoot.page_avatar,
    fpsu_id,
    fpsu_name,
    fpsu_profile_pic,
  };
};

export const mapLatestCommentToStore = (
  latest: CommentApi | null,
): LatestComment | null => {
  if (!latest) return null;

  const { fpsu_id, fpsu_name, fpsu_profile_pic, author_kind, is_from_page } =
    parseUserInfo(latest);

  return {
    id: latest.id,
    message: latest.message,
    photo_url: latest.photo_url,
    video_url: latest.video_url,
    facebook_created_time: latest.facebook_created_time,
    like_count: latest.like_count ?? 0,
    reply_count: latest.reply_count ?? 0,
    reactions_fetched_at: latest.reactions_fetched_at ?? null,
    is_from_page,
    author_kind,
    fpsu_id,
    fpsu_name,
    fpsu_profile_pic,
  };
};

/**
 * Maps CommentThreadSummary to RootCommentItemStore
 */
export const mapCommentThreadSummaryToStore = (
  item: CommentThreadSummary,
): RootCommentItemStore => ({
  conversation_id: item.conversation_id,
  root_comment_id: item.root_comment_id,
  fan_page_id: item.fan_page_id,
  post_id: item.post_id,
  total_comments: item.total_comments,
  unread_count: item.unread_count,
  mark_as_read: item.mark_as_read,
  has_page_reply: item.has_page_reply,
  latest_comment_is_from_page: item.latest_comment_is_from_page,
  page: item.page,
  post: item.post,
  root_comment: mapRootCommentToStore(item.root_comment),
  latest_comment: mapLatestCommentToStore(item.latest_comment),
  participants: item.participants,
});

/**
 * Maps RootCommentsResponse to normalized store data (cursor-based)
 */
export const mapRootCommentsResponseToStore = (
  response: RootCommentsResponse,
) => ({
  hasMore: response.has_more,
  nextCursor: response.next_cursor,
  rootComments: response.items.map(mapCommentThreadSummaryToStore),
});

export const mapCommentThreadResponseToStore = (
  response: CommentThreadResponse,
): CommentThread => {
  const comments = response.comments.map(mapApiCommentToStore);
  comments.sort((a, b) => {
    const aTime = a.facebook_created_time ?? a.created_at ?? 0;
    const bTime = b.facebook_created_time ?? b.created_at ?? 0;
    return aTime - bTime; // oldest -> newest
  });

  const commentIdsToIndex: Record<string, number> = {};
  comments.forEach((c, idx) => {
    commentIdsToIndex[c.id] = idx;
  });

  return {
    comment_ids_to_index: commentIdsToIndex,
    comments,
    page: response.page,
    post: response.post,
    total_count: response.total_count,
    hasMore: response.has_more,
    nextCursor: response.next_cursor,
  };
};
