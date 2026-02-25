import type { SyncStatus } from "./facebook-comments-sync.api";

// ============================================================================
// POSTS SYNC
// ============================================================================

export interface PostsSyncRequest {
  page_id: string;
  limit?: number;
  continue_from_cursor?: boolean;
}

export interface PostsSyncResult {
  fan_page_id: string;
  synced_posts: number; // Only new posts (INSERT)
  updated_posts?: number; // Posts that were updated (UPDATE)
  has_more: boolean;
  cursor: string | null;
  status: SyncStatus;
  cursor_was_reset?: boolean | null;
  error?: string | null;
}

// ============================================================================
// SYNC STATUS
// ============================================================================

export interface PostSyncStatus {
  status: SyncStatus;
  posts_cursor: string | null;
  total_synced_posts: number;
  last_sync_at: number | null;
}

export interface PostsSyncStatusResponse {
  fan_page_id: string;
  posts_sync: PostSyncStatus;
}

// ============================================================================
// POSTS LISTING
// ============================================================================

export interface PostListItem {
  id: string;
  fan_page_id: string;
  message: string | null;
  video_link: string | null;
  photo_link: string | null;
  facebook_created_time: number | null;
  full_picture: string | null;
  permalink_url: string | null;
  status_type: string | null;
  is_published: boolean | null;
  reaction_total_count: number;
  share_count: number;
  comment_count: number;
  created_at: number;
  updated_at: number;
  // Comment sync status
  comment_sync_status: SyncStatus | null;
  total_synced_root_comments: number | null;
  total_synced_comments: number | null;
  comment_last_sync_at: number | null;
}

export interface PostsListResponse {
  posts: PostListItem[];
  has_more: boolean;
  cursor: string | null;
}

// ============================================================================
// POST DETAIL
// ============================================================================

export interface PostDetailResponse {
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