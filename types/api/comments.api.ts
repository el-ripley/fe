import { CursorPaginatedResponse } from "../shared";

export interface PageInfo {
  id: string;
  name: string | null;
  avatar: string | null;
  category: string | null;
  created_at: number;
  updated_at: number;
}

export interface PostInfo {
  id: string;
  fan_page_id: string;
  message: string | null;
  video_link: string | null;
  photo_link: string | null;
  facebook_created_time: number | null;
  // Engagement aggregate counts
  reaction_total_count: number;
  reaction_like_count: number;
  reaction_love_count: number;
  reaction_haha_count: number;
  reaction_wow_count: number;
  reaction_sad_count: number;
  reaction_angry_count: number;
  reaction_care_count: number;
  share_count: number;
  comment_count: number;
  // Additional metadata
  full_picture: string | null;
  permalink_url: string | null;
  status_type: string | null;
  is_published: boolean;
  // Tracking timestamps
  reactions_fetched_at: number | null;
  engagement_fetched_at: number | null;
  created_at: number;
  updated_at: number;
}

/** Comment metadata: who sent the comment (AI vs admin) for display badges */
export interface CommentMetadata {
  sent_by?: "ai_agent" | "admin";
  history_id?: string;
}

export interface Comment {
  id: string;
  post_id: string;
  fan_page_id: string;
  parent_comment_id: string | null;
  root_comment_id: string | null;
  is_from_page: boolean;
  facebook_page_scope_user_id: string | null;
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
  author_kind: "user" | "page";
  fpsu_id: string | null;
  fpsu_name: string | null;
  fpsu_profile_pic: string | null;
  page_name: string | null;
  page_avatar: string | null;
  page_category: string | null;
  post_message?: string | null;
  /** Who sent this comment: ai_agent, admin, or null (user/legacy) */
  metadata?: CommentMetadata | null;
}

export interface Commenter {
  fpsu_id: string | null;
  fpsu_name: string | null;
  fpsu_profile_pic: string | null;
  author_kind: "user" | "page";
}

export interface ConversationParticipant {
  facebook_page_scope_user_id: string | null;
  name: string | null;
  avatar?: string | null;
  last_comment_id: string | null;
  last_comment_time: number | null;
}

// New: CommentThreadSummary for root comments list (matches backend schema)
export interface CommentThreadSummary {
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
  root_comment: Comment;
  latest_comment: Comment | null;
  participants: ConversationParticipant[];
}

// Cursor-based response for root comments list
export type RootCommentsResponse = CursorPaginatedResponse<CommentThreadSummary>;

// Response for single comment thread with pagination
export interface CommentThreadResponse {
  comments: Comment[];
  page: PageInfo;
  post: PostInfo;
  total_count: number;
  has_more: boolean;
  next_cursor: string | null;
}

export interface MarkCommentAsReadRequest {
  mark_as_read: boolean;
}

export interface MarkCommentAsReadResponse {
  success: boolean;
  comment_id: string;
  conversation_id: string | null;
  mark_as_read: boolean;
  message: string;
  updated_count: number | null;
  unread_count: number | null;
}

export interface CommentInteractionRequest {
  comment_id: string;
  action: "reply" | "hide" | "unhide" | "delete";
  message?: string;
  attachment_url?: string;
}

export interface CommentInteractionResponse {
  success: boolean;
  comment_id: string;
  action: string;
  message: string;
  api_response: Record<string, unknown> | null;
  /** When action is "reply", ID of the new comment from Facebook (for instant/optimistic display) */
  new_comment_id?: string;
}

export interface SendMessageToCommenterRequest {
  comment_id: string;
  message: string;
}

export interface SendMessageToCommenterResponse {
  success: boolean;
  comment_id: string;
  commenter_id: string | null;
  message: string;
  api_response: Record<string, unknown> | null;
}
