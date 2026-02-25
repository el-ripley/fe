export type InboxSyncStatus = "idle" | "in_progress" | "completed" | "error";

export interface FacebookPageInfo {
  page_id: string;
  name: string | null;
  avatar: string | null;
  category: string | null;
  tasks?: unknown | null;
}

export interface FacebookPagesResponse {
  pages: FacebookPageInfo[];
}

export interface InboxSyncRequest {
  page_id: string;
  limit?: number;
  messages_per_conv?: number;
  continue_from_cursor?: boolean;
}

export interface InboxSyncResult {
  fan_page_id: string;
  synced_conversations: number;
  synced_messages: number;
  skipped_conversations: number;
  has_more: boolean;
  cursor: string | null;
  status: InboxSyncStatus;
  cursor_was_reset?: boolean | null;
  error?: string | null;
}

export interface InboxSyncStatusResponse {
  fan_page_id: string;
  status: InboxSyncStatus;
  fb_cursor: string | null;
  total_synced_conversations: number;
  total_synced_messages: number;
  last_sync_at: number | null;
}

export interface PageScopeUserItem {
  id: string;
  fan_page_id: string;
  user_info: unknown | null;
  created_at: number;
  updated_at: number;
}

export interface PageScopeUsersResponse {
  users: PageScopeUserItem[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}

