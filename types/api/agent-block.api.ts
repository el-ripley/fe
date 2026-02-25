/** Agent block (block suggest_response agent per conversation/thread). */

export interface AgentBlockResponse {
  id: string | null;
  is_blocked: boolean;
  blocked_by: "suggest_response_agent" | "general_agent" | "user" | null;
  reason: string | null;
  created_at: number | null;
}

export interface AgentBlockUpsertRequest {
  is_active: boolean; // true = block, false = unblock
  reason?: string | null;
}
