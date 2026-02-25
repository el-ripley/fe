export interface PaginationParams {
  page?: number;
  page_size?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// Cursor-based pagination types
export interface CursorPaginationParams {
  limit?: number;
  cursor?: string;
}

export interface CursorPaginatedResponse<T> {
  items: T[];
  has_more: boolean;
  next_cursor: string | null;
}

/** Message metadata: distinguishes AI vs admin-sent messages; optimistic_id for webhook dedupe */
export interface MessageMetadata {
  sent_by?: "ai_agent" | "admin";
  history_id?: string;
  /** BE echoes FE optimistic id for replacing optimistic bubble when webhook arrives */
  optimistic_id?: string;
}
