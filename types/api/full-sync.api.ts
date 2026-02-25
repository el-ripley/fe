// ============================================================================
// FULL SYNC REQUEST
// ============================================================================

export interface FullSyncRequest {
  page_id: string;
  posts_limit?: number; // 1-200, default 50
  comments_per_post?: number; // 1-50, default 20
}

// ============================================================================
// FULL SYNC RESULT
// ============================================================================

export interface FullSyncResult {
  fan_page_id: string;
  status: "completed" | "error";
  total_posts_synced: number;
  total_comments_synced: number;
  posts_with_comments?: number | null;
  total_root_comments?: number | null;
  error?: string | null;
}

// ============================================================================
// FULL SYNC STATUS
// ============================================================================

export type PostsSyncStatusType = "idle" | "in_progress" | "completed" | "error";
export type CommentsSyncStatusType = "completed" | "pending";
export type OverallSyncStatusType = "completed" | "pending";

export interface PostsSyncStatus {
  status: PostsSyncStatusType;
  posts_cursor: string | null;
  total_synced_posts: number;
  last_sync_at: number | null;
}

export interface CommentsSyncStatus {
  status: CommentsSyncStatusType;
  has_posts_needing_sync: boolean;
}

export interface FullSyncStatusResponse {
  fan_page_id: string;
  posts_sync: PostsSyncStatus;
  comments_sync: CommentsSyncStatus;
  overall_status: OverallSyncStatusType;
  needs_initial_sync?: boolean; // True if page has never been synced. False if synced at least once (even if empty).
}

// ============================================================================
// ASYNC JOB API (NEW)
// ============================================================================

export type JobStatus = "queued" | "processing" | "completed" | "failed" | "cancelled";

export interface JobResponse {
  job_id: string;
  status: string;
  message: string;
}

export interface JobStatusResponse {
  job_id: string;
  type: string;
  status: JobStatus;
  progress: number; // 0-100
  created_at: string;
  updated_at: string;
  result: {
    fan_page_id?: string;
    posts_synced?: number;
    comments_synced?: number;
    overall_status?: string;
  } | null;
  error: string | null;
}
