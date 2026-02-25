export type SyncStatus = "idle" | "in_progress" | "completed" | "error";

// ============================================================================
// COMMENTS SYNC
// ============================================================================

export interface CommentsSyncRequest {
  page_id: string;
  post_id: string;
  limit?: number;
  continue_from_cursor?: boolean;
}

export interface CommentsSyncResult {
  fan_page_id: string;
  post_id: string;
  synced_root_comments: number;
  synced_total_comments: number;
  has_more: boolean;
  cursor: string | null;
  status: SyncStatus;
  cursor_was_reset?: boolean | null;
  error?: string | null;
}

// ============================================================================
// SYNC STATUS
// ============================================================================

export interface CommentSyncStatusResponse {
  post_id: string;
  status: SyncStatus;
  comments_cursor: string | null;
  total_synced_root_comments: number;
  total_synced_comments: number;
  last_sync_at: number | null;
}

