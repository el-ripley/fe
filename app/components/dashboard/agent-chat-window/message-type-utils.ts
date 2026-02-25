import type { OpenAIMessageStore } from "@/types";

/**
 * Message category types based on the message-types-for-fe.md guide
 */
export type MessageCategory =
  | "user_message" // User Messages: type="user_input", role="user", metadata.source="user"
  | "system_injected_human" // System-Injected Human Messages: type="message", role="user", metadata.source="system"
  | "ai_message" // AI Messages: type="message", role="assistant", metadata.source="assistant"
  | "ai_summary" // AI Summary Messages: type="summary", role="assistant", metadata.source="summarization"
  | "unknown"; // Unknown or other message types

/**
 * Get the message category based on type, role, and metadata.source
 * Following the guide in message-types-for-fe.md
 */
export function getMessageCategory(message: OpenAIMessageStore): MessageCategory {
  const role = message.role;
  const messageType =
    message.agentMetadata?.messageType ??
    (typeof message.type === "string" ? message.type : null);
  
  // Get metadata.source from message.metadata (API response) or rawItem
  const metadataSource =
    (message.metadata && typeof message.metadata === "object" && "source" in message.metadata
      ? (message.metadata.source as string | undefined)
      : undefined) ??
    (message.agentMetadata?.rawItem &&
    typeof message.agentMetadata.rawItem === "object" &&
    "metadata" in message.agentMetadata.rawItem &&
    message.agentMetadata.rawItem.metadata &&
    typeof message.agentMetadata.rawItem.metadata === "object" &&
    "source" in message.agentMetadata.rawItem.metadata
      ? (message.agentMetadata.rawItem.metadata.source as string | undefined)
      : undefined);

  // Human Messages (HuMes)
  if (role === "user") {
    // User Messages: type="user_input", role="user", metadata.source="user"
    if (messageType === "user_input" && metadataSource === "user") {
      return "user_message";
    }
    
    // System-Injected Human Messages: type="message", role="user", metadata.source="system"
    // IMPORTANT: Only classify as system_injected_human if metadata.source is explicitly "system"
    if (messageType === "message" && metadataSource === "system") {
      return "system_injected_human";
    }
    
    // Fallback for legacy messages without metadata.source
    if (messageType === "user_input") {
      return "user_message";
    }
    // If type="message" but metadata.source is not "system" (or missing),
    // treat it as user_message (not system_injected_human)
    // This handles cases where backend sends type="message" for user messages
    // but doesn't include metadata.source="system"
    if (messageType === "message" && role === "user" && metadataSource !== "system") {
      return "user_message";
    }
  }

  // AI Messages (AI Mes)
  if (role === "assistant") {
    // AI Summary Messages: type="summary", role="assistant", metadata.source="summarization"
    if (messageType === "summary" && metadataSource === "summarization") {
      return "ai_summary";
    }
    
    // AI Messages: type="message", role="assistant", metadata.source="assistant"
    if (messageType === "message" && metadataSource === "assistant") {
      return "ai_message";
    }
    
    // Fallback for legacy messages without metadata.source
    if (messageType === "summary") {
      return "ai_summary";
    }
    if (messageType === "message" && role === "assistant") {
      return "ai_message";
    }
  }

  return "unknown";
}

/**
 * Check if message is a User Message (user_input from user)
 */
export function isUserMessage(message: OpenAIMessageStore): boolean {
  return getMessageCategory(message) === "user_message";
}

/**
 * Check if message is a System-Injected Human Message
 */
export function isSystemInjectedHuman(message: OpenAIMessageStore): boolean {
  return getMessageCategory(message) === "system_injected_human";
}

/**
 * Check if message is an AI Message (regular assistant response)
 */
export function isAIMessage(message: OpenAIMessageStore): boolean {
  return getMessageCategory(message) === "ai_message";
}

/**
 * Check if message is an AI Summary Message
 */
export function isAISummary(message: OpenAIMessageStore): boolean {
  return getMessageCategory(message) === "ai_summary";
}

/**
 * Check if message is a HuMes (Human Message) - either user_message or system_injected_human
 */
export function isHumes(message: OpenAIMessageStore): boolean {
  const category = getMessageCategory(message);
  return category === "user_message" || category === "system_injected_human";
}

/**
 * Get display label for a message based on its category
 */
export function getMessageLabel(message: OpenAIMessageStore): string {
  const category = getMessageCategory(message);
  
  switch (category) {
    case "user_message":
      return "User Message";
    case "system_injected_human":
      return "System-Injected Message";
    case "ai_message":
      return "AI Message";
    case "ai_summary":
      return "Summary";
    default:
      return "Message";
  }
}

