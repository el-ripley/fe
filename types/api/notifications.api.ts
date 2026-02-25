export interface NotificationMetadata {
  fan_page_id?: string;
  conversation_type?: "messages" | "comments";
  conversation_id?: string;
  priority?: "normal" | "high" | "urgent";
  subject?: string;
  /** Payment: amount in USD (e.g. payment.credits_added) */
  amount_usd?: number;
  /** Payment: source of credits (e.g. stripe_payment, sepay_payment) */
  source_type?: "stripe_payment" | "sepay_payment";
  [key: string]: unknown;
}

export interface NotificationItem {
  id: string;
  owner_user_id: string;
  type: string;
  title: string;
  body: string | null;
  reference_type: string | null;
  reference_id: string | null;
  metadata: NotificationMetadata | null;
  is_read: boolean;
  read_at: number | null;
  created_at: number;
}

export interface NotificationListResponse {
  items: NotificationItem[];
  total_unread: number;
}

export interface UnreadCountResponse {
  unread_count: number;
}

export interface MarkReadResponse {
  ok: boolean;
}
