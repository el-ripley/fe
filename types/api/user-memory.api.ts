/** Current user memory (GET /users/memory, DELETE /users/memory). */

export interface MemoryBlockItem {
  id: string;
  block_key: string;
  title: string;
  content: string;
  display_order: number;
  created_at: number;
  created_by_type: string;
}

export interface UserMemoryResponse {
  id: string | null;
  is_active: boolean;
  created_at: number | null;
  created_by_type: string | null;
  blocks: MemoryBlockItem[];
}
