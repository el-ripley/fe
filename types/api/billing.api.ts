export interface CreditBalanceResponse {
  balance_usd: string;
  lifetime_earned_usd?: string | null;
  lifetime_spent_usd?: string | null;
}

/** Transaction status when API supports it (e.g. pending, completed, failed) */
export type CreditTransactionStatus =
  | "pending"
  | "completed"
  | "failed"
  | "cancelled";

export interface CreditTransaction {
  id: string;
  transaction_type: "ai_usage" | "topup" | "subscription_credit" | "adjustment";
  amount_usd: string; // Negative = debit, Positive = credit
  balance_before_usd: string;
  balance_after_usd: string;
  source_type?: string | null;
  source_id?: string | null;
  description?: string | null;
  created_at: number; // Unix timestamp (milliseconds)
  /** Optional status when API supports filtering by status */
  status?: CreditTransactionStatus | null;
}

export interface CreditTransactionsResponse {
  transactions: CreditTransaction[];
  total: number;
}

export interface CheckoutResponse {
  checkout_url: string;
}

export interface TopupCheckoutRequest {
  amount_usd: string; // Decimal as string
  success_url: string;
  cancel_url: string;
}

export interface SePayTopupInfoResponse {
  topup_code: string;
  bank_code: string;
  account_number: string;
  account_name: string;
  transfer_content: string;
  exchange_rate_vnd_per_usd: number;
  min_amount_vnd: number;
  max_amount_vnd: number;
}

