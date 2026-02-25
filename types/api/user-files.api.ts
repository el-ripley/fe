// Removed FileUploadItem and FileUploadRequest as we now use FormData directly

export interface FileUploadResult {
  success: boolean;
  filename: string;
  file_id?: string;
  url?: string;
  file_type?: "image" | "video";
  file_size?: number;
  description?: string; // Description for the media
  error?: string;
}

export interface FileUploadResponse {
  success: boolean;
  results: FileUploadResult[];
  successful_uploads: number;
  total_files: number;
  message: string;
}

export interface FileInfo {
  id: string;
  filename: string;
  display_name: string;
  file_type: "image" | "video";
  file_extension: string;
  mime_type: string;
  file_size: number;
  s3_url: string;
  metadata?: Record<string, unknown>;
  created_at: number;
  updated_at: number;
}

export interface StorageUsage {
  total_size: number;
  file_count: number;
  image_count: number;
  video_count: number;
  available_space: number;
  quota_limit: number;
}

export interface PaginationInfo {
  limit?: number;
  offset?: number;
  returned_count: number;
}

export interface GetFilesResponse {
  success: boolean;
  files: FileInfo[];
  storage_usage: StorageUsage;
  pagination: PaginationInfo;
  error?: string;
}

export interface GetFilesParams {
  file_type?: "image" | "video";
  limit?: number;
  offset?: number;
}

export interface BatchDeleteRequest {
  file_ids: string[];
}

export interface BatchDeleteResponse {
  success: boolean;
  message: string;
  deleted_count: number;
  failed_count: number;
  storage_freed?: number;
  s3_cleanup_failures?: number;
  error?: string;
}

export interface UpdateMetadataRequest {
  display_name: string;
}

export interface UpdateMetadataResponse {
  success: boolean;
  message: string;
  file?: FileInfo;
  error?: string;
}

// Media API types
export interface PromptReference {
  prompt_type: string; // 'page_prompt' or 'page_scope_user_prompt'
  prompt_id: string; // Prompt UUID
  display_order: number; // Display order in the prompt
}

export interface MediaItemResponse {
  id: string; // Media asset UUID
  s3_url: string; // S3 URL of the media
  description?: string | null; // Description for the media
  media_type: string; // 'image', 'video', or 'audio'
  mime_type?: string | null; // MIME type
  file_size_bytes: number; // File size in bytes
  retention_policy: string; // Retention policy
  expires_at?: number | null; // Expiration timestamp (milliseconds)
  created_at: number; // Creation timestamp (milliseconds)
  updated_at: number; // Last update timestamp (milliseconds)
  prompts: PromptReference[]; // List of prompts that use this media
}

export interface ListMediaResponse {
  media: MediaItemResponse[]; // List of media items
  total: number; // Total number of media items
  limit: number; // Limit per page
  offset: number; // Offset for pagination
}

export interface ListMediaParams {
  dangling?: boolean | null; // Filter for orphaned media: true=only orphaned, false=only with prompts, null=both
  page?: number; // Page number (default: 1)
  limit?: number; // Items per page (default: 20)
}

export interface DeleteMediaResponse {
  deleted_count: number; // Number of media items deleted
  media_ids: string[]; // List of deleted media IDs
  quota_decreased_bytes: number; // Quota decreased in bytes (for permanent media)
}


