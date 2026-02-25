import type { PageInfo, PostInfo, ConversationParticipant } from "../api";

// Root comment store (minimal data for list display)
export interface RootComment {
  id: string;
  message: string | null;
  photo_url: string | null;
  video_url: string | null;
  facebook_created_time: number | null;
  like_count: number;
  reply_count: number;
  reactions_fetched_at: number | null;
  is_hidden: boolean;
  deleted_at: string | null;
  created_at: number;
  updated_at: number;
  author_kind: "user" | "page";
  fpsu_id: string | null;
  fpsu_name: string | null;
  fpsu_profile_pic: string | null;
  page_name: string | null;
  page_avatar: string | null;
}

export interface LatestComment {
  id: string;
  message: string | null;
  photo_url: string | null;
  video_url: string | null;
  facebook_created_time: number | null;
  like_count: number;
  reply_count: number;
  reactions_fetched_at: number | null;
  is_from_page: boolean;
  author_kind: "user" | "page";
  fpsu_id: string | null;
  fpsu_name: string | null;
  fpsu_profile_pic: string | null;
}

// Root comment item for the list (matches CommentThreadSummary)
export interface RootCommentItemStore {
  conversation_id: string;
  root_comment_id: string;
  fan_page_id: string;
  post_id: string;
  total_comments: number;
  unread_count: number;
  mark_as_read: boolean;
  has_page_reply: boolean;
  latest_comment_is_from_page: boolean | null;
  page: PageInfo;
  post: PostInfo;
  root_comment: RootComment;
  latest_comment: LatestComment | null;
  participants: ConversationParticipant[];
}

export interface CommentStore {
  id: string;
  parent_comment_id: string | null;
  root_comment_id: string | null;

  message: string | null;
  photo_url: string | null;
  video_url: string | null;

  facebook_created_time: number | null;

  like_count: number;
  reply_count: number;
  reactions_fetched_at: number | null;

  is_hidden: boolean;
  page_seen_at: number | null;
  deleted_at: string | null;
  created_at: number;
  updated_at: number;

  is_from_page: boolean;
  author_kind: "user" | "page";
  fpsu_id: string | null;
  fpsu_name: string | null;
  fpsu_profile_pic: string | null;

  /** Who sent this comment: ai_agent, admin, or null (user/legacy) */
  metadata?: { sent_by?: "ai_agent" | "admin"; history_id?: string } | null;

  // Optimistic update fields
  isPending?: boolean;
  optimisticAction?: "hide" | "unhide" | "delete";
  optimisticTimestamp?: number;
  optimisticPreviousState?: CommentStore;
}

export interface CommentThread {
  comment_ids_to_index: Record<string, number>;
  comments: CommentStore[];
  page: PageInfo;
  post: PostInfo;
  total_count: number;
  hasMore: boolean;
  nextCursor: string | null;
}

export interface CommentsState {
  // Cursor-based pagination for root comments list
  hasMoreRootComments: boolean;
  nextRootCommentCursor: string | null;
  rootCommentLimit: number;

  rootCommentIdsToIndex: Record<string, number>;
  rootComments: RootCommentItemStore[];

  commentThreadsByRootId: Record<string, CommentThread>;
}
