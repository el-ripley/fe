export interface OpenAIContextInfo {
  tokens: number;
  context: unknown;
  lastUpdated: number;
  isLoading: boolean;
  error?: string | null;
}

export interface OpenAIContextInfoState {
  contextsByKey: Record<string, OpenAIContextInfo>;
}

