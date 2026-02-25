export interface AllowedModelPricing {
  name: string;
  input_cost: number;
  output_cost: number;
  context_window: number;
}

export interface UserConversationSettingsUpdate {
  context_token_limit?: number | null;
  context_buffer_percent?: number | null;
  summarizer_model?: string | null;
  vision_model?: string | null;
}

export interface UserConversationSettingsResponse {
  context_token_limit: number;
  context_buffer_percent: number;
  summarizer_model: string;
  vision_model: string;
}


