"use client";

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import {
  type OpenAIConversationMessagesState,
  type OpenAIBranchMessagesStore,
  type OpenAIMessageStore,
  type AgentMessageMetadata,
} from "@/types/store";
import type { MessageResponse, OpenAIMessage } from "@/types";
import { openaiConversationsApiSlice } from "../api/openaiConversationsApiSlice";

const initialState: OpenAIConversationMessagesState = {
  messagesByConversationId: {},
  activeAgentConversationId: null,
};

const safeJsonParse = (
  value: unknown,
): Record<string, unknown> | string | number | boolean | null => {
  if (typeof value !== "string") return (value as Record<string, unknown>) ?? null;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

const normalizeContentValue = (value: unknown): string | null => {
  if (typeof value === "string") {
    return value;
  }
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value === "object") {
    // Extract text from array format with output_text type
    if (Array.isArray(value) && value.length > 0 && typeof value[0] === "object" && value[0] !== null && "type" in value[0] && value[0].type === "output_text" && "text" in value[0] && typeof value[0].text === "string") {
      return value[0].text;
    }
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
};

const normalizeMessage = (
  message: OpenAIMessage | OpenAIMessageStore,
): OpenAIMessageStore => {
  const normalizedContent = normalizeContentValue(message.content);
  const normalizedModifiedContent = normalizeContentValue(
    message.modified_content,
  );

  return {
    ...message,
    content: normalizedContent,
    modified_content: normalizedModifiedContent,
  };
};

const ensureBranchStore = (
  state: OpenAIConversationMessagesState,
  conversationId: string,
  branchId: string,
): OpenAIBranchMessagesStore => {
  if (!state.messagesByConversationId[conversationId]) {
    state.messagesByConversationId[conversationId] = {};
  }

  if (!state.messagesByConversationId[conversationId][branchId]) {
    state.messagesByConversationId[conversationId][branchId] = {
      messageIdsToIndex: {},
      messages: [],
    };
  }

  return state.messagesByConversationId[conversationId][branchId];
};

const recomputeIndexes = (branchStore: OpenAIBranchMessagesStore) => {
  branchStore.messageIdsToIndex = {};
  branchStore.messages.forEach((message, index) => {
    const messageId = typeof message.id === "string" ? message.id : null;
    if (!messageId) return;
    branchStore.messageIdsToIndex[messageId] = index;
  });
};

// Normalize timestamp to milliseconds (handles both seconds and milliseconds)
const normalizeTimestamp = (timestamp: number | null | undefined): number => {
  if (!timestamp || timestamp === 0) return 0;
  // If timestamp is less than year 3000 in seconds, it's in seconds, convert to milliseconds
  // Otherwise assume it's already in milliseconds
  return timestamp < 1_000_000_000_000 ? timestamp * 1000 : timestamp;
};

const sortBranchMessages = (branchStore: OpenAIBranchMessagesStore) => {
  branchStore.messages.sort((a, b) => {
    // Primary sort: created_at (ascending - oldest first)
    // Normalize timestamps to milliseconds for consistent comparison
    const aCreated = normalizeTimestamp(
      typeof a.created_at === "number" ? a.created_at : Number(a.created_at) || 0
    );
    const bCreated = normalizeTimestamp(
      typeof b.created_at === "number" ? b.created_at : Number(b.created_at) || 0
    );
    
    if (aCreated !== bCreated) {
      return aCreated - bCreated;
    }

    // Secondary sort: sequence_number if available (ascending)
    const aSeq =
      typeof a.sequence_number === "number" ? a.sequence_number : null;
    const bSeq =
      typeof b.sequence_number === "number" ? b.sequence_number : null;
    
    if (aSeq !== null && bSeq !== null && aSeq !== bSeq) {
      return aSeq - bSeq;
    }

    // Tertiary sort: updated_at (ascending) as tie-breaker
    // Normalize timestamps to milliseconds for consistent comparison
    const aUpdated = normalizeTimestamp(
      typeof a.updated_at === "number" ? a.updated_at : Number(a.updated_at) || 0
    );
    const bUpdated = normalizeTimestamp(
      typeof b.updated_at === "number" ? b.updated_at : Number(b.updated_at) || 0
    );
    
    return aUpdated - bUpdated;
  });
  recomputeIndexes(branchStore);
};

const mergeAgentMetadata = (
  existing?: AgentMessageMetadata,
  incoming?: AgentMessageMetadata,
): AgentMessageMetadata | undefined => {
  if (!existing) return incoming;
  if (!incoming) return existing;

  return {
    ...existing,
    ...incoming,
    messageType: incoming.messageType ?? existing.messageType,
    status: incoming.status ?? existing.status,
    reasoningParts: incoming.reasoningParts ?? existing.reasoningParts,
    functionName: incoming.functionName ?? existing.functionName,
    functionArguments:
      incoming.functionArguments ?? existing.functionArguments,
    functionOutput: incoming.functionOutput ?? existing.functionOutput,
    agentResponseId:
      incoming.agentResponseId ?? existing.agentResponseId ?? null,
    rawItem: incoming.rawItem ?? existing.rawItem,
  };
};

const appendDeltaToMessage = (
  target: OpenAIMessageStore,
  delta: string,
  messageType?: string | null,
) => {
  if (!delta) return;

  const metadata: AgentMessageMetadata = {
    messageType: messageType ?? target.agentMetadata?.messageType ?? null,
    status: "in_progress",
    ...target.agentMetadata,
  };

  const existingContent =
    target.content ??
    (Array.isArray(metadata.reasoningParts) && metadata.reasoningParts.length > 0
      ? metadata.reasoningParts[metadata.reasoningParts.length - 1] ?? ""
      : "");
  const newContent = `${existingContent}${delta}`;

  target.content = newContent;
  metadata.reasoningParts = [newContent];
  target.agentMetadata = metadata;
  target.status = metadata.status ?? target.status;
  target.updated_at = Date.now();
};

const markMessageCompleted = (
  target: OpenAIMessageStore,
  messageType?: string | null,
) => {
  const metadata: AgentMessageMetadata = {
    ...target.agentMetadata,
    messageType: messageType ?? target.agentMetadata?.messageType ?? null,
    status: "completed",
  };
  target.agentMetadata = metadata;
  target.status = "completed";
  target.updated_at = Date.now();
};

const mapAgentMsgItemToStore = (
  msgItem: MessageResponse,
  options: {
    conversationId: string;
    messageType?: string | null;
    agentResponseId?: string | null;
  },
): OpenAIMessageStore => {
  const { conversationId, messageType, agentResponseId } = options;
  const resolvedConversationId =
    typeof msgItem.conversation_id === "string" &&
    msgItem.conversation_id !== "temp"
      ? (msgItem.conversation_id as string)
      : conversationId;

  // Parse reasoning_summary to extract text content
  const reasoningParts = Array.isArray(msgItem.reasoning_summary)
    ? (msgItem.reasoning_summary as Array<Record<string, unknown>>).map((part) =>
        typeof part?.text === "string" ? part.text : "",
      )
    : undefined;

  // Also check if content is in array format (for reasoning messages loaded from API)
  let contentTextFromArray: string | null = null;
  if (Array.isArray(msgItem.content) && msgItem.content.length > 0) {
    const firstItem = msgItem.content[0];
    if (
      firstItem &&
      typeof firstItem === "object" &&
      "type" in firstItem &&
      firstItem.type === "output_text" &&
      "text" in firstItem &&
      typeof firstItem.text === "string"
    ) {
      contentTextFromArray = firstItem.text;
    }
  }
  // Also check if content is a JSON string that needs parsing
  if (typeof msgItem.content === "string") {
    try {
      const parsed = JSON.parse(msgItem.content);
      if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === "object" && parsed[0] !== null && "type" in parsed[0] && parsed[0].type === "output_text" && "text" in parsed[0] && typeof parsed[0].text === "string") {
        contentTextFromArray = parsed[0].text;
      }
    } catch {}
  }

  const parsedArgsRaw =
    msgItem.function_arguments !== undefined
      ? safeJsonParse(msgItem.function_arguments)
      : null;
  const parsedFunctionArgs =
    parsedArgsRaw && typeof parsedArgsRaw === "object"
      ? (parsedArgsRaw as Record<string, unknown>)
      : null;

  const modifiedArgsRaw =
    msgItem.modified_function_arguments !== undefined
      ? safeJsonParse(msgItem.modified_function_arguments)
      : null;
  const parsedModifiedFunctionArgs =
    modifiedArgsRaw && typeof modifiedArgsRaw === "object"
      ? (modifiedArgsRaw as Record<string, unknown>)
      : null;

  const createdAt =
    typeof msgItem.created_at === "number"
      ? (msgItem.created_at as number)
      : Math.floor(Date.now() / 1000);
  const updatedAt =
    typeof msgItem.updated_at === "number"
      ? (msgItem.updated_at as number)
      : createdAt;

  const baseMessage: OpenAIMessage = {
    id: typeof msgItem.id === "string" ? (msgItem.id as string) : "",
    conversation_id: resolvedConversationId,
    sequence_number:
      typeof msgItem.sequence_number === "number"
        ? (msgItem.sequence_number as number)
        : null,
    role:
      typeof msgItem.role === "string"
        ? (msgItem.role as string)
        : messageType === "user"
          ? "user"
          : "assistant",
    type:
      typeof msgItem.type === "string"
        ? (msgItem.type as string)
        : messageType ?? "message",
    content:
      typeof msgItem.content === "string"
        ? (msgItem.content as string)
        : contentTextFromArray !== null
          ? contentTextFromArray
          : reasoningParts && reasoningParts.length > 0
            ? reasoningParts.join("\n")
            : msgItem.content ?? null,
    reasoning_summary: Array.isArray(msgItem.reasoning_summary)
      ? (msgItem.reasoning_summary as Array<Record<string, unknown>>)
      : reasoningParts
        ? reasoningParts.map((text) => ({ text }))
        : null,
    encrypted_content:
      typeof msgItem.encrypted_content === "string"
        ? (msgItem.encrypted_content as string)
        : null,
    call_id:
      typeof msgItem.call_id === "string"
        ? (msgItem.call_id as string)
        : null,
    function_name:
      typeof msgItem.function_name === "string"
        ? (msgItem.function_name as string)
        : null,
    function_arguments:
      parsedFunctionArgs ??
      ((typeof msgItem.function_arguments === "object" &&
        msgItem.function_arguments !== null)
        ? (msgItem.function_arguments as Record<string, unknown>)
        : null),
    function_output: msgItem.function_output ?? null,
    status:
      typeof msgItem.status === "string"
        ? (msgItem.status as string)
        : null,
    created_at: createdAt,
    updated_at: updatedAt,
    is_modified: Boolean(msgItem.is_modified),
    modified_content:
      typeof msgItem.modified_content === "string"
        ? (msgItem.modified_content as string)
        : msgItem.modified_content !== undefined
          ? (msgItem.modified_content as string | null)
          : null,
    modified_reasoning_summary: Array.isArray(msgItem.modified_reasoning_summary)
      ? (msgItem.modified_reasoning_summary as Array<Record<string, unknown>>)
      : null,
    modified_function_arguments:
      parsedModifiedFunctionArgs ??
      ((typeof msgItem.modified_function_arguments === "object" &&
        msgItem.modified_function_arguments !== null)
        ? (msgItem.modified_function_arguments as Record<string, unknown>)
        : null),
    modified_function_output: msgItem.modified_function_output ?? null,
    is_hidden: Boolean(msgItem.is_hidden),
    recipient:
      (typeof msgItem.recipient === "string"
        ? (msgItem.recipient as string)
        : null) ?? null,
    settings:
      (msgItem.settings as Record<string, unknown> | null | undefined) ?? null,
    end_turn:
      typeof msgItem.end_turn === "boolean"
        ? (msgItem.end_turn as boolean)
        : undefined,
    metadata:
      msgItem.metadata && typeof msgItem.metadata === "object"
        ? (msgItem.metadata as Record<string, unknown>)
        : null,
    web_search_action: msgItem.web_search_action ?? undefined,
    // Note: annotations are now inside content[].annotations, not at message level
  };

  const base = normalizeMessage(baseMessage);

  const msgItemWithLegacy = msgItem as unknown as { msg_id?: unknown };
  const legacyMsgId =
    typeof msgItemWithLegacy.msg_id === "string"
      ? (msgItemWithLegacy.msg_id as string)
      : null;

  if (!base.id) {
    base.id =
      (typeof msgItem.id === "string" && (msgItem.id as string)) ||
      legacyMsgId ||
      `${agentResponseId ?? "agent"}-${Date.now()}`;
  }

  const effectiveMessageType =
    messageType ?? (typeof base.type === "string" ? base.type : null);
  const resolvedStatus =
    baseMessage.status === "in_progress" ||
    baseMessage.status === "completed" ||
    baseMessage.status === "idle"
      ? (baseMessage.status as "in_progress" | "completed" | "idle")
      : effectiveMessageType && ["reasoning", "message"].includes(effectiveMessageType)
        ? "in_progress"
        : "completed";

  const incomingMetadata: AgentMessageMetadata = {
    messageType: effectiveMessageType ?? null,
    status: resolvedStatus,
    reasoningParts,
    functionName:
      typeof msgItem.function_name === "string"
        ? (msgItem.function_name as string)
        : null,
    functionArguments: parsedFunctionArgs,
    functionOutput: msgItem.function_output ?? null,
    agentResponseId: agentResponseId ?? null,
    rawItem: msgItem,
  };

  base.agentMetadata = incomingMetadata;

  if (incomingMetadata.reasoningParts && incomingMetadata.reasoningParts.length) {
    base.content = incomingMetadata.reasoningParts.join("\n");
  }

  return base;
};

interface AgentEventReducerPayload {
  conversationId: string;
  branchId: string;
  agentResponseId?: string | null;
  messageType?: string | null;
  eventName?: string | null;
  msgItem?: MessageResponse | null;
  msgId?: string | null;
  delta?: string | null;
  // Subagent metadata
  isSubagent?: boolean;
  parentConversationId?: string;
  taskCallId?: string;
}

const upsertBranchMessages = (
  branchStore: OpenAIBranchMessagesStore,
  messages: OpenAIMessage[],
  append: boolean = false,
) => {
  // Map messages to store format with full metadata extraction
  const mappedMessages = messages.map((message) => {
    // First normalize the message
    const normalized = normalizeMessage(message);
    
    // Preserve metadata from API response - normalizeMessage preserves it via spread, but ensure it's set
    if (message.metadata && typeof message.metadata === "object") {
      normalized.metadata = message.metadata as Record<string, unknown>;
    }
    
    // Extract reasoning parts if available
    const reasoningParts = Array.isArray(message.reasoning_summary)
      ? (message.reasoning_summary as Array<Record<string, unknown>>).map((part) =>
          typeof part?.text === "string" ? part.text : "",
        )
      : undefined;
    
    // Determine message type
    const messageType = 
      message.type && typeof message.type === "string" 
        ? message.type 
        : message.role === "user" 
          ? "user" 
          : "message";
    
    // Determine status - don't default to "in_progress" for completed messages
    // For reasoning messages loaded from API: if content/reasoning_summary exists,
    // the reasoning is already done even if DB still says "in_progress"
    const hasReasoningContent =
      messageType === "reasoning" &&
      (
        (Array.isArray(message.reasoning_summary) && message.reasoning_summary.length > 0) ||
        (typeof message.content === "string" && message.content.trim().length > 0)
      );
    const resolvedStatus =
      hasReasoningContent
        ? "completed" as const
        : message.status === "in_progress" ||
          message.status === "completed" ||
          message.status === "idle"
          ? (message.status as "in_progress" | "completed" | "idle")
          : "completed"; // Default to completed, not in_progress
    
    // Set agentMetadata if not already set
    if (!normalized.agentMetadata) {
      normalized.agentMetadata = {
        messageType: messageType === "reasoning" ? "reasoning" : messageType,
        status: resolvedStatus,
        reasoningParts,
        functionName: message.function_name ?? null,
        functionArguments: message.function_arguments && typeof message.function_arguments === "object" ? message.function_arguments as Record<string, unknown> : null,
        functionOutput: message.function_output ?? null,
        rawItem: message as Record<string, unknown>,
      };
    } else {
      // Merge existing metadata
      normalized.agentMetadata = {
        ...normalized.agentMetadata,
        messageType: normalized.agentMetadata.messageType ?? (messageType === "reasoning" ? "reasoning" : messageType),
        status: normalized.agentMetadata.status ?? resolvedStatus,
        reasoningParts: normalized.agentMetadata.reasoningParts ?? reasoningParts,
        functionName: normalized.agentMetadata.functionName ?? (message.function_name ?? null),
        functionArguments: normalized.agentMetadata.functionArguments ?? (message.function_arguments && typeof message.function_arguments === "object" ? message.function_arguments as Record<string, unknown> : null),
        functionOutput: normalized.agentMetadata.functionOutput ?? (message.function_output ?? null),
        rawItem: normalized.agentMetadata.rawItem ?? (message as Record<string, unknown>),
      };
    }
    
    // If we have reasoningParts but no content, use reasoningParts
    if (reasoningParts && reasoningParts.length > 0 && (!normalized.content || normalized.content.trim().length === 0)) {
      normalized.content = reasoningParts.join("\n");
    }
    
    // Set status on message
    normalized.status = resolvedStatus;
    
    return normalized;
  });
  
  if (append) {
    // Append new messages, avoiding duplicates
    const existingIds = new Set(
      branchStore.messages.map((msg) => 
        typeof msg.id === "string" ? msg.id : null
      ).filter((id): id is string => id !== null)
    );
    
    const newMessages = mappedMessages.filter((msg) => {
      const msgId = typeof msg.id === "string" ? msg.id : null;
      return msgId && !existingIds.has(msgId);
    });
    
    branchStore.messages = [...branchStore.messages, ...newMessages];
  } else {
    // Replace all messages (initial load)
    branchStore.messages = mappedMessages;
  }
  
  sortBranchMessages(branchStore);
};

const openaiConversationsSlice = createSlice({
  name: "openaiConversations",
  initialState,
  reducers: {
    setActiveAgentConversationId: (
      state,
      action: PayloadAction<string | null>,
    ) => {
      state.activeAgentConversationId = action.payload ?? null;
    },
    ingestAgentEvent: (
      state,
      action: PayloadAction<AgentEventReducerPayload>,
    ) => {
      const {
        conversationId,
        branchId,
        agentResponseId,
        messageType,
        eventName,
        msgItem,
        msgId,
        delta,
      } = action.payload;

      if (!conversationId || !branchId) return;

      const branchStore = ensureBranchStore(state, conversationId, branchId);

      // Handle summarization events - these need special processing
      if (eventName && eventName.startsWith("summarization.")) {
        try {
          // For completed summarization, hide old messages
          if (eventName === "summarization.completed" && msgItem) {
            const payload = msgItem as unknown as {
              hidden_message_ids?: string[];
              summary_message_id?: string;
            };

            const hiddenIds = Array.isArray(payload.hidden_message_ids)
              ? payload.hidden_message_ids.filter((id): id is string => typeof id === "string")
              : [];

            if (hiddenIds.length > 0) {
              branchStore.messages = branchStore.messages.map((message) => {
                const messageId =
                  typeof message.id === "string" ? message.id : null;
                
                if (messageId && hiddenIds.includes(messageId)) {
                  return {
                    ...message,
                    is_hidden: true,
                  };
                }
                return message;
              });

              sortBranchMessages(branchStore);
            }
          }
        } catch (error) {
          console.error("Error processing summarization event:", error);
        }
        
        // Summarization events are metadata-only, don't create message items
        return;
      }

      if (eventName === "obsolete_previous") {
        const payload = (msgItem ?? {}) as {
          hidden_human_message_ids?: unknown;
          updated_tool_results?: unknown;
        };

        const hiddenHumanIds = Array.isArray(payload.hidden_human_message_ids)
          ? (payload.hidden_human_message_ids as unknown[])
              .filter((value) => typeof value === "string") as string[]
          : [];

        const updatedToolResults = Array.isArray(payload.updated_tool_results)
          ? (payload.updated_tool_results as unknown[])
              .filter(
                (item): item is { id: string; output?: unknown } =>
                  typeof item === "object" &&
                  item !== null &&
                  typeof (item as { id?: unknown }).id === "string",
              )
          : [];

        if (hiddenHumanIds.length > 0 || updatedToolResults.length > 0) {
          const updatedToolResultsById = new Map(
            updatedToolResults.map((item) => [item.id, item]),
          );

          branchStore.messages = branchStore.messages.map((message) => {
            const messageId =
              typeof (message as OpenAIMessageStore).id === "string"
                ? ((message as OpenAIMessageStore).id as string)
                : null;

            if (!messageId) return message;

            let nextMessage = message;

            if (hiddenHumanIds.includes(messageId)) {
              nextMessage = {
                ...nextMessage,
                is_hidden: true,
              };
            }

            const toolUpdate = updatedToolResultsById.get(messageId);
            if (toolUpdate) {
              const resolvedOutput =
                toolUpdate.output !== undefined ? toolUpdate.output : null;
              const resolvedOutputString =
                typeof resolvedOutput === "string"
                  ? resolvedOutput
                  : resolvedOutput !== null && resolvedOutput !== undefined
                    ? JSON.stringify(resolvedOutput)
                    : null;
              const existingMetadata = nextMessage.agentMetadata ?? {};

              nextMessage = {
                ...nextMessage,
                content: resolvedOutputString ?? nextMessage.content ?? null,
                function_output: resolvedOutput ?? null,
                agentMetadata: {
                  ...existingMetadata,
                  functionOutput: resolvedOutput ?? null,
                  rawItem:
                    existingMetadata.rawItem && typeof existingMetadata.rawItem === "object"
                      ? {
                          ...(existingMetadata.rawItem as Record<string, unknown>),
                          ...toolUpdate,
                          output: resolvedOutput,
                        }
                      : { ...toolUpdate, output: resolvedOutput },
                },
              };
            }

            return nextMessage;
          });

          sortBranchMessages(branchStore);
        }

        // This event only mutates existing messages; it does not add a new one.
        return;
      }

      const incomingItem = msgItem ?? null;
      const incomingWithLegacy = incomingItem as unknown as { msg_id?: unknown };
      const resolvedMessageId =
        (incomingItem && typeof incomingItem.id === "string"
          ? incomingItem.id
          : null) ??
        (incomingItem &&
        typeof incomingWithLegacy?.msg_id === "string"
          ? (incomingWithLegacy.msg_id as string)
          : null) ??
        (typeof msgId === "string" ? msgId : null);

      if (incomingItem) {
        const mappedMessage = mapAgentMsgItemToStore(incomingItem, {
          conversationId,
          messageType: messageType ?? null,
          agentResponseId: agentResponseId ?? null,
        });

        const mappedMessageId =
          typeof mappedMessage.id === "string" ? mappedMessage.id : null;
        if (!mappedMessageId) {
          return;
        }

        const targetIndex = branchStore.messageIdsToIndex[mappedMessageId];
        if (targetIndex !== undefined) {
          const existingMessage = branchStore.messages[targetIndex];
          // Preserve metadata - use mappedMessage.metadata if it exists, otherwise keep existing
          const mergedMetadata = 
            mappedMessage.metadata && typeof mappedMessage.metadata === "object"
              ? mappedMessage.metadata
              : existingMessage.metadata;
          
          const mergedMessage = normalizeMessage({
            ...existingMessage,
            ...mappedMessage,
            metadata: mergedMetadata,
            content:
              mappedMessage.content !== undefined &&
              mappedMessage.content !== null
                ? mappedMessage.content
                : existingMessage.content,
            modified_content:
              mappedMessage.modified_content !== undefined
                ? mappedMessage.modified_content
                : existingMessage.modified_content,
            agentMetadata: mergeAgentMetadata(
              existingMessage.agentMetadata,
              mappedMessage.agentMetadata,
            ),
            status: mappedMessage.status ?? existingMessage.status,
            type: mappedMessage.type ?? existingMessage.type,
            call_id: mappedMessage.call_id ?? existingMessage.call_id,
            function_name:
              mappedMessage.function_name ?? existingMessage.function_name,
            function_arguments:
              (mappedMessage.function_arguments as Record<string, unknown> | null) ??
              existingMessage.function_arguments,
            modified_function_arguments:
              (mappedMessage.modified_function_arguments as Record<
                string,
                unknown
              > | null) ?? existingMessage.modified_function_arguments,
            function_output:
              mappedMessage.function_output ?? existingMessage.function_output,
            modified_function_output:
              mappedMessage.modified_function_output ??
              existingMessage.modified_function_output,
            reasoning_summary:
              mappedMessage.reasoning_summary ?? existingMessage.reasoning_summary,
            modified_reasoning_summary:
              mappedMessage.modified_reasoning_summary ??
              existingMessage.modified_reasoning_summary,
            encrypted_content:
              mappedMessage.encrypted_content ?? existingMessage.encrypted_content,
            updated_at: mappedMessage.updated_at ?? existingMessage.updated_at,
            is_hidden:
              mappedMessage.is_hidden !== undefined
                ? mappedMessage.is_hidden
                : existingMessage.is_hidden,
            is_modified:
              mappedMessage.is_modified !== undefined
                ? mappedMessage.is_modified
                : existingMessage.is_modified,
            sequence_number:
              mappedMessage.sequence_number ?? existingMessage.sequence_number,
          });
          branchStore.messages[targetIndex] = mergedMessage;
        } else {
          branchStore.messages.push(mappedMessage);
        }

        const updatedIndex = branchStore.messageIdsToIndex[mappedMessageId];
        if (updatedIndex !== undefined) {
          const target = branchStore.messages[updatedIndex];
          target.agentMetadata = mergeAgentMetadata(target.agentMetadata, {
            messageType:
              messageType ?? target.agentMetadata?.messageType ?? null,
            agentResponseId:
              agentResponseId ?? target.agentMetadata?.agentResponseId ?? null,
          });

          if (
            messageType === "function_call" ||
            messageType === "function_call_output" ||
            messageType === "user" ||
            eventName === "user.message.appended" ||
            eventName === "output_item.done" ||
            eventName === "part.done"
          ) {
            markMessageCompleted(target, messageType);
          }
        }

        // Sort messages after any update to ensure correct order
        sortBranchMessages(branchStore);
        return;
      }

      if (!resolvedMessageId) return;

      const existingIndex = branchStore.messageIdsToIndex[resolvedMessageId];
      if (existingIndex === undefined) return;

      const target = branchStore.messages[existingIndex];

      if (delta) {
        appendDeltaToMessage(target, delta, messageType);
      }

      target.agentMetadata = mergeAgentMetadata(target.agentMetadata, {
        messageType: messageType ?? target.agentMetadata?.messageType ?? null,
        agentResponseId:
          agentResponseId ?? target.agentMetadata?.agentResponseId ?? null,
      });

      if (
        eventName === "part.done" ||
        eventName === "output_item.done" ||
        !eventName
      ) {
        markMessageCompleted(target, messageType);
      }

      // Sort messages after delta updates to ensure correct order
      // This is especially important when updated_at changes during streaming
      sortBranchMessages(branchStore);
    },
  },
  extraReducers: (builder) => {
    builder.addMatcher(
      openaiConversationsApiSlice.endpoints.getOpenAIConversationMessages.matchFulfilled,
      (state, action) => {
        const {
          conversationId,
          branchId,
          cursor,
        } = action.meta.arg.originalArgs;

        if (!conversationId || !branchId) return;

        if (!state.messagesByConversationId[conversationId]) {
          state.messagesByConversationId[conversationId] = {};
        }

        const branchStore =
          state.messagesByConversationId[conversationId][branchId] ?? {
            messageIdsToIndex: {},
            messages: [],
          };

        // If cursor is provided, append messages; otherwise replace (initial load)
        const append = cursor !== undefined && cursor !== null;
        upsertBranchMessages(branchStore, action.payload.items, append);

        state.messagesByConversationId[conversationId][branchId] = branchStore;
      },
    );

  },
});

export const {
  ingestAgentEvent,
  setActiveAgentConversationId,
} = openaiConversationsSlice.actions;

export const openaiConversationsReducer = openaiConversationsSlice.reducer;

