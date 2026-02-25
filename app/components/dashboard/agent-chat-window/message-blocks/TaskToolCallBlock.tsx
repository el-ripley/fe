"use client";

import React, { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useSocket } from "@/lib/socketio/hooks/useSocket";
import type { AgentEventPayload } from "@/lib/socketio/types";
import type { OpenAIMessageStore } from "@/types";
import {
  getMessageCategory,
  isAISummary,
  isAIMessage,
  getMessageLabel,
} from "../message-type-utils";
import { extractTextFromContent } from "../message-content-renderer";
import type { MessageStatus } from "./MessageBlock";
import {
  AssistantMessageBlock,
  ThinkingBlock,
  ToolCallBlock,
  SqlQueryBlock,
  ManagePlaybookBlock,
  GetSkillBlock,
  TodoWriteBlock,
  WebSearchBlock,
  SummaryMessageBlock,
} from "./index";

interface TaskToolCallBlockProps {
  callId: string;
  toolName: string;
  arguments?: Record<string, unknown> | null;
  result?: unknown | null;
  status?: MessageStatus;
  timestamp?: string;
  isHidden?: boolean;
  conversationId: string;
}

// Normalize timestamp to milliseconds (handles both seconds and milliseconds)
const normalizeTimestamp = (timestamp: number | null | undefined): number => {
  if (!timestamp || timestamp === 0) return 0;
  return timestamp < 1_000_000_000_000 ? timestamp * 1000 : timestamp;
};

const formatTimestampMs = (timestampMs?: number): string => {
  if (!timestampMs) return "";
  return new Date(timestampMs).toLocaleTimeString();
};

const getMessageStatus = (message: OpenAIMessageStore): MessageStatus => {
  const status = message.agentMetadata?.status ?? message.status;
  if (status === "in_progress") return "streaming";
  if (status === "completed" || status === "idle") return "completed";
  if (status === "failed") return "failed";
  return "completed";
};

type SubagentGroupType =
  | "thinking"
  | "tool_pair"
  | "web_search"
  | "assistant"
  | "unknown";

type SubagentMessageGroup = {
  id: string;
  type: SubagentGroupType;
  messages: OpenAIMessageStore[];
  timestamp: number;
};

const groupSubagentMessages = (messages: OpenAIMessageStore[]): SubagentMessageGroup[] => {
  const groups: SubagentMessageGroup[] = [];
  const processedIds = new Set<string>();

  // Sort by created_at
  const sorted = [...messages].sort((a, b) => {
    const aCreated = normalizeTimestamp(
      typeof a.created_at === "number" ? a.created_at : Number(a.created_at) || 0,
    );
    const bCreated = normalizeTimestamp(
      typeof b.created_at === "number" ? b.created_at : Number(b.created_at) || 0,
    );
    return aCreated - bCreated;
  });

  // First pass: create tool pairs (function_call + function_call_output)
  sorted.forEach((message) => {
    const messageId = typeof message.id === "string" ? message.id : "";
    if (!messageId || processedIds.has(messageId)) return;

    const messageType =
      message.agentMetadata?.messageType ??
      (typeof message.type === "string" ? message.type : null);

    const isTool =
      messageType === "function_call" || messageType === "function_call_output";
    if (!isTool) return;

    const callId =
      typeof message.call_id === "string"
        ? message.call_id
        : message.agentMetadata?.rawItem &&
            typeof message.agentMetadata.rawItem === "object" &&
            "call_id" in message.agentMetadata.rawItem &&
            typeof (message.agentMetadata.rawItem as { call_id?: unknown }).call_id ===
              "string"
          ? ((message.agentMetadata.rawItem as { call_id?: unknown }).call_id as string)
          : null;

    if (!callId) return;

    // Find the matching pair - must be different message and opposite type
    const pair = sorted.find((m) => {
      const mId = typeof m.id === "string" ? m.id : "";
      if (!mId || processedIds.has(mId)) return false;
      if (mId === messageId) return false; // Must be different message
      const mt =
        m.agentMetadata?.messageType ?? (typeof m.type === "string" ? m.type : null);
      // Must be opposite type: if current is function_call, pair must be function_call_output and vice versa
      if (messageType === "function_call" && mt !== "function_call_output") return false;
      if (messageType === "function_call_output" && mt !== "function_call") return false;
      return m.call_id === callId;
    });

    // If we only found ourselves, just group as a single tool entry (still tool_pair)
    const items: OpenAIMessageStore[] = pair && pair !== message ? [message, pair] : [message];

    groups.push({
      id: `tool-${callId}`,
      type: "tool_pair",
      messages: items,
      timestamp: normalizeTimestamp(
        typeof message.created_at === "number" ? message.created_at : Number(message.created_at) || 0,
      ),
    });

    items.forEach((m) => {
      const id = typeof m.id === "string" ? m.id : "";
      if (id) processedIds.add(id);
    });
  });

  // Second pass: everything else
  sorted.forEach((message) => {
    const messageId = typeof message.id === "string" ? message.id : "";
    if (!messageId || processedIds.has(messageId)) return;

    const messageType =
      message.agentMetadata?.messageType ??
      (typeof message.type === "string" ? message.type : null);

    const messageCategory = getMessageCategory(message);

    const timestampSource =
      typeof message.created_at === "number"
        ? message.created_at
        : Number(message.created_at) || 0;

    let groupType: SubagentGroupType = "unknown";

    if (messageType === "reasoning") {
      groupType = "thinking";
    } else if (messageType === "web_search_call") {
      groupType = "web_search";
    } else if (messageCategory === "ai_summary" || messageType === "summary") {
      groupType = "assistant";
    } else if (message.role === "assistant") {
      groupType = "assistant";
    } else if (messageType === "function_call" || messageType === "function_call_output") {
      // Fallback (unpaired tools)
      groupType = "tool_pair";
    }

    groups.push({
      id: messageId,
      type: groupType,
      messages: [message],
      timestamp: normalizeTimestamp(timestampSource),
    });

    processedIds.add(messageId);
  });

  return groups.sort((a, b) => a.timestamp - b.timestamp);
};

const parseMaybeJsonObject = (value: unknown): Record<string, unknown> | null => {
  if (!value) return null;
  if (typeof value === "object") return value as Record<string, unknown>;
  if (typeof value !== "string") return null;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
};

const mapMsgItemToStore = (
  msgItem: Record<string, unknown>,
  messageType: string | null,
): OpenAIMessageStore => {
  const id = typeof msgItem.id === "string" ? msgItem.id : String(Date.now());
  const role = typeof msgItem.role === "string" ? msgItem.role : "assistant";

  const createdAtRaw =
    typeof msgItem.created_at === "number" ? msgItem.created_at : Math.floor(Date.now() / 1000);

  // Parse function arguments if possible
  const rawArgs = msgItem.function_arguments;
  const parsedArgsObj = parseMaybeJsonObject(rawArgs);

  const functionArguments =
    parsedArgsObj && typeof parsedArgsObj === "object" ? parsedArgsObj : null;

  const functionName =
    typeof msgItem.function_name === "string" ? msgItem.function_name : null;

  const functionOutput = msgItem.function_output ?? null;

  const rawContent = (msgItem as { content?: unknown }).content ?? null;
  const rawModifiedContent = (msgItem as { modified_content?: unknown }).modified_content ?? null;

  // For reasoning messages, extract from reasoning_summary instead of content
  // Reasoning messages from BE have content=null and content in reasoning_summary array
  const isReasoning = messageType === "reasoning";
  let normalizedContent: string | null = null;
  let normalizedModifiedContent: string | null = null;

  if (isReasoning) {
    // Extract from reasoning_summary array
    const reasoningSummary = (msgItem as { reasoning_summary?: unknown }).reasoning_summary;
    if (Array.isArray(reasoningSummary) && reasoningSummary.length > 0) {
      const textParts = reasoningSummary
        .map((part) => {
          if (typeof part === "object" && part !== null && "text" in part) {
            return typeof part.text === "string" ? part.text : "";
          }
          return "";
        })
        .filter((text) => text.length > 0);
      normalizedContent = textParts.length > 0 ? textParts.join("\n") : null;
    }
    
    // For modified_content, use extractTextFromContent as fallback
    if (rawModifiedContent !== null && rawModifiedContent !== undefined) {
      normalizedModifiedContent = extractTextFromContent(rawModifiedContent);
    }
  } else {
    // For non-reasoning messages, use extractTextFromContent
    normalizedContent = extractTextFromContent(rawContent);
    normalizedModifiedContent = extractTextFromContent(rawModifiedContent);
  }

  const resolvedStatusRaw = typeof msgItem.status === "string" ? msgItem.status : null;
  const resolvedAgentStatus =
    resolvedStatusRaw === "in_progress" ||
    resolvedStatusRaw === "completed" ||
    resolvedStatusRaw === "idle"
      ? (resolvedStatusRaw as "in_progress" | "completed" | "idle")
      : "completed";

  return {
    ...(msgItem as unknown as OpenAIMessageStore),
    id,
    role,
    type:
      typeof msgItem.type === "string"
        ? (msgItem.type as string)
        : (messageType ?? "message"),
    created_at: createdAtRaw,
    updated_at:
      typeof msgItem.updated_at === "number" ? msgItem.updated_at : createdAtRaw,
    // ensure these exist for blocks that use them
    // For reasoning, keep null if no content (will be populated by deltas)
    // For others, use normalized content
    content: normalizedContent !== null && normalizedContent !== "" ? normalizedContent : (isReasoning ? null : normalizedContent),
    modified_content: normalizedModifiedContent ? normalizedModifiedContent : null,
    agentMetadata: {
      messageType: messageType ?? (typeof msgItem.type === "string" ? (msgItem.type as string) : null),
      status: resolvedAgentStatus,
      functionName,
      functionArguments,
      functionOutput,
      rawItem: {
        ...msgItem,
        // preserve original content for rich rendering
        __rawContent: rawContent,
        __rawModifiedContent: rawModifiedContent,
      } as Record<string, unknown>,
    },
    function_name: functionName,
    function_arguments: functionArguments,
    function_output: functionOutput,
  };
};

export function TaskToolCallBlock({
  callId,
  arguments: args,
  result,
  status = "completed",
  timestamp,
  isHidden,
  conversationId,
}: TaskToolCallBlockProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [subagentMessages, setSubagentMessages] = useState<OpenAIMessageStore[]>([]);
  const { socket } = useSocket();


  // Extract subagent_type and description from arguments
  const subagentType = useMemo(() => {
    if (args && typeof args === "object" && args !== null) {
      if ("subagent_type" in args && typeof args.subagent_type === "string") {
        return args.subagent_type;
      }
    }
    return null;
  }, [args]);

  const description = useMemo(() => {
    if (args && typeof args === "object" && args !== null) {
      if ("description" in args && typeof args.description === "string") {
        return args.description;
      }
      if ("prompt" in args && typeof args.prompt === "string") {
        return args.prompt;
      }
    }
    return "Task";
  }, [args]);

  // Extract prompt and model from arguments
  const promptText = useMemo(() => {
    if (args && typeof args === "object" && args !== null) {
      if ("prompt" in args && typeof args.prompt === "string") {
        return args.prompt;
      }
    }
    return null;
  }, [args]);

  const modelName = useMemo(() => {
    if (args && typeof args === "object" && args !== null) {
      if ("model" in args && typeof args.model === "string") {
        return args.model;
      }
    }
    return null;
  }, [args]);

  // Extract resume (agent_id) from arguments
  const agentId = useMemo(() => {
    if (args && typeof args === "object" && args !== null) {
      if ("resume" in args && typeof args.resume === "string" && args.resume.trim() !== "") {
        return args.resume;
      }
    }
    return null;
  }, [args]);

  // Extract and format result text
  const resultText = useMemo(() => {
    if (!result) return null;
    
    // If result is a string, try to parse as JSON first
    if (typeof result === "string") {
      try {
        const parsed = JSON.parse(result);
        // If parsed is still a string, use it
        if (typeof parsed === "string") {
          return parsed;
        }
        // If parsed is an object, try to extract text content
        if (parsed && typeof parsed === "object") {
          // Try common fields
          if ("content" in parsed && typeof parsed.content === "string") {
            return parsed.content;
          }
          if ("text" in parsed && typeof parsed.text === "string") {
            return parsed.text;
          }
          if ("result" in parsed && typeof parsed.result === "string") {
            return parsed.result;
          }
          // If no text field, stringify
          return JSON.stringify(parsed, null, 2);
        }
        return parsed;
      } catch {
        // If parsing fails, use original string
        return result;
      }
    }
    
    // If result is an object, try to extract text or stringify
    if (result && typeof result === "object") {
      const resultObj = result as Record<string, unknown>;
      if ("content" in resultObj && typeof resultObj.content === "string") {
        return resultObj.content;
      }
      if ("text" in resultObj && typeof resultObj.text === "string") {
        return resultObj.text;
      }
      if ("result" in resultObj && typeof resultObj.result === "string") {
        return resultObj.result;
      }
      // Fallback: stringify the object
      return JSON.stringify(result, null, 2);
    }
    
    return String(result);
  }, [result]);


  const subagentGroups = useMemo(() => groupSubagentMessages(subagentMessages), [subagentMessages]);

  // Listen for subagent events
  useEffect(() => {
    if (!socket) return;

    const handleAgentEvent = (payload: AgentEventPayload) => {
      // Only handle subagent events for this task call
      if (!payload.is_subagent || payload.task_call_id !== callId) {
        return;
      }

      // Handle streaming deltas (can come without msg_item, just msg_id)
      if (payload.delta && payload.msg_id) {
        setSubagentMessages((prev) => {
          const updated = [...prev];
          const msgIndex = updated.findIndex((m) => m.id === payload.msg_id);
          if (msgIndex >= 0) {
            // Message exists, append delta
            const current = updated[msgIndex];
            
            // Append delta to message (similar to appendDeltaToMessage in outer agent)
            const existingContent =
              current.content ??
              (Array.isArray(current.agentMetadata?.reasoningParts) && current.agentMetadata.reasoningParts.length > 0
                ? current.agentMetadata.reasoningParts[current.agentMetadata.reasoningParts.length - 1] ?? ""
                : "");
            const newContent = `${existingContent}${payload.delta}`;
            
            const isReasoning = current.agentMetadata?.messageType === "reasoning";
            const currentReasoningSummary = Array.isArray(current.reasoning_summary) ? current.reasoning_summary : null;
            
            updated[msgIndex] = {
              ...current,
              content: newContent,
              reasoning_summary: isReasoning
                ? (currentReasoningSummary && currentReasoningSummary.length > 0
                    ? currentReasoningSummary.map((part, idx) => 
                        idx === currentReasoningSummary.length - 1
                          ? { ...(typeof part === "object" && part !== null ? part : {}), text: newContent, type: "summary_text" }
                          : part
                      )
                    : [{ text: newContent, type: "summary_text" }])
                : current.reasoning_summary,
              agentMetadata: {
                ...(current.agentMetadata ?? {}),
                status: "in_progress",
                reasoningParts: isReasoning ? [newContent] : current.agentMetadata?.reasoningParts,
              },
              status: "in_progress",
              updated_at: Math.floor(Date.now() / 1000),
            };
          } else {
            // Message doesn't exist yet - this shouldn't happen normally (part.added should come first)
            // But handle it as fallback for edge cases
            const messageType = typeof payload.type === "string" ? payload.type : null;
            const isReasoning = messageType === "reasoning";
            const initialContent = typeof payload.delta === "string" ? payload.delta : "";
            
            const newMessage: OpenAIMessageStore = {
              id: payload.msg_id,
              conversation_id: conversationId,
              role: "assistant",
              type: messageType ?? "message",
              content: initialContent ? initialContent : null,
              modified_content: null,
              reasoning_summary: isReasoning && initialContent ? [{ text: initialContent, type: "summary_text" }] : null,
              created_at: Math.floor(Date.now() / 1000),
              updated_at: Math.floor(Date.now() / 1000),
              is_modified: false,
              is_hidden: false,
              status: "in_progress",
              agentMetadata: {
                messageType: messageType,
                status: "in_progress",
                reasoningParts: isReasoning && initialContent ? [initialContent] as string[] : undefined,
                functionName: null,
                functionArguments: null,
                functionOutput: null,
                rawItem: {},
              },
            };
            updated.push(newMessage);
          }
          return updated;
        });
        return;
      }

      // Handle events with msg_item (part.added, output_item.done, etc.)
      if (payload.msg_item) {
        const msgItem = payload.msg_item as unknown as Record<string, unknown>;
        const mapped = mapMsgItemToStore(msgItem, typeof payload.type === "string" ? payload.type : null);

        setSubagentMessages((prev) => {
          const idx = prev.findIndex((m) => m.id === mapped.id);
          if (idx >= 0) {
            // Update existing message
            const next = [...prev];
            const existing = next[idx];
            
            // Merge message (similar to outer agent logic)
            const eventName = payload.event_name;
            const shouldComplete = 
              eventName === "part.done" || 
              eventName === "output_item.done";
            
            // Preserve accumulated content from streaming if mapped content is empty/null
            const finalContent = 
              mapped.content !== undefined && mapped.content !== null
                ? mapped.content
                : existing.content;
            
            // Merge reasoning_summary properly
            const finalReasoningSummary = 
              mapped.reasoning_summary !== undefined
                ? mapped.reasoning_summary
                : existing.reasoning_summary;
            
            next[idx] = {
              ...existing,
              ...mapped,
              content: finalContent,
              reasoning_summary: finalReasoningSummary,
              agentMetadata: {
                ...(existing.agentMetadata ?? {}),
                ...(mapped.agentMetadata ?? {}),
                status: shouldComplete ? "completed" : (mapped.agentMetadata?.status ?? existing.agentMetadata?.status ?? "in_progress"),
                reasoningParts: mapped.agentMetadata?.reasoningParts ?? existing.agentMetadata?.reasoningParts,
              },
              status: shouldComplete ? "completed" : (mapped.status ?? existing.status ?? "in_progress"),
            };
            return next;
          }
          // Add new message
          return [...prev, mapped];
        });
      }
    };

    socket.on("agent.event", handleAgentEvent);
    return () => {
      socket.off("agent.event", handleAgentEvent);
    };
  }, [socket, callId, conversationId]);


  if (isHidden) return null;

  const hasResult = result !== null && result !== undefined;
  const isExecuting = status === "in_progress" || status === "streaming";

  return (
    <div className="rounded bg-gray-100 dark:bg-slate-700/20 transition-colors">
      {/* Header - always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between py-2 px-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-slate-700/30 transition-colors rounded"
        type="button"
      >
        <div className="flex items-center gap-2">
          {/* Task assign icon */}
          <svg
            className="h-4 w-4 text-gray-600 dark:text-slate-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
            />
          </svg>
          <div className="flex items-center gap-2">
            {subagentType ? (
              <>
                <span className="text-sm font-medium text-gray-800 dark:text-slate-200">
                  {subagentType}
                </span>
                {description && (
                  <>
                    <span className="text-gray-500 dark:text-slate-500">•</span>
                    <span className="text-sm text-gray-600 dark:text-slate-400">{description}</span>
                  </>
                )}
              </>
            ) : (
              <span className="text-sm text-gray-700 dark:text-slate-300">
                Task: {description}
              </span>
            )}
          </div>
          {isExecuting && (
            <span className="flex items-center gap-1.5 text-amber-400">
              <svg
                className="h-3.5 w-3.5 animate-spin"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span className="text-xs">Running...</span>
            </span>
          )}
          {timestamp && (
            <span className="text-[11px] text-gray-500 dark:text-slate-500">{timestamp}</span>
          )}
        </div>
        <svg
          className={`h-4 w-4 text-gray-500 dark:text-slate-400 transition-transform ${
            isExpanded ? "" : "rotate-90"
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </button>

      {/* Expanded view with subagent activity */}
      {isExpanded && (
        <div className="px-3 pb-3">
          <div className="border-t border-gray-300 dark:border-slate-600/30 pt-3">
            <div className="space-y-3">
              {/* In Progress State */}
              {isExecuting && (
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-300">
                  <svg
                    className="h-4 w-4 animate-spin"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    ></path>
                  </svg>
                  <span>Executing task...</span>
                </div>
              )}

              {/* Prompt Text */}
              {promptText && (
                <div className="mt-2">
                  <p className="text-xs text-gray-600 dark:text-slate-400 mb-1">
                    {modelName || "Prompt"}
                    {agentId && (
                      <span className="ml-2 text-gray-500 dark:text-slate-500">
                        • agent_id: {agentId}
                      </span>
                    )}
                  </p>
                  <div className="w-full max-h-[200px] overflow-y-auto rounded-md border border-gray-300 dark:border-slate-700/60 bg-gray-100 dark:bg-slate-900/70 p-3 text-sm leading-relaxed text-gray-800 dark:text-slate-200 whitespace-pre-wrap break-words">
                    {promptText}
                  </div>
                </div>
              )}

              {/* Subagent Activity Section - Only show when task is executing (streaming) */}
              {isExecuting && subagentGroups.length > 0 && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-gray-600 dark:text-slate-400 mb-2">
                    Subagent Activity
                  </div>
                  <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
                    {subagentGroups.map((group, index) => {
                      const first = group.messages[0];
                      const ts = formatTimestampMs(group.timestamp);
                      const keyBase = `${group.id}-${group.timestamp}-${index}`;

                      if (group.type === "thinking") {
                        const content = first.modified_content ?? first.content ?? "";
                        const contentStr =
                          typeof content === "string" ? content : String(content);
                        return (
                          <ThinkingBlock
                            key={keyBase}
                            content={contentStr}
                            status={getMessageStatus(first)}
                            timestamp={ts}
                            isHidden={Boolean(first.is_hidden)}
                            defaultCollapsed={true}
                          />
                        );
                      }

                      if (group.type === "tool_pair") {
                        // Identify which message is the call and which is the result
                        let callMessage: OpenAIMessageStore;
                        let resultMessage: OpenAIMessageStore | null = null;
                        
                        if (group.messages.length === 1) {
                          // Only one message - use it as call
                          callMessage = group.messages[0];
                        } else {
                          // Find function_call and function_call_output
                          const callMsg = group.messages.find(
                            (m) =>
                              (m.agentMetadata?.messageType ?? m.type) === "function_call"
                          );
                          const resultMsg = group.messages.find(
                            (m) =>
                              (m.agentMetadata?.messageType ?? m.type) === "function_call_output"
                          );
                          
                          callMessage = callMsg ?? group.messages[0];
                          resultMessage = resultMsg ?? null;
                        }

                        // Get function_name from function_call message (not function_call_output)
                        const toolNameResolved =
                          callMessage.agentMetadata?.functionName ??
                          callMessage.function_name ??
                          // Fallback: try to get from resultMessage if callMessage doesn't have it
                          (resultMessage
                            ? resultMessage.agentMetadata?.functionName ??
                              resultMessage.function_name ??
                              null
                            : null) ??
                          "Unknown Tool";

                        const toolArgs =
                          callMessage.agentMetadata?.functionArguments ??
                          (callMessage.function_arguments as Record<string, unknown> | null) ??
                          null;

                        const toolResult =
                          resultMessage
                            ? resultMessage.agentMetadata?.functionOutput ??
                              resultMessage.function_output ??
                              null
                            : null;

                        const statusResolved = resultMessage
                          ? getMessageStatus(resultMessage)
                          : "streaming";

                        // sql_query: render SqlQueryBlock (Read/Write badges like parent agent)
                        if (String(toolNameResolved) === "sql_query") {
                          return (
                            <SqlQueryBlock
                              key={keyBase}
                              arguments={toolArgs}
                              result={toolResult}
                              status={statusResolved}
                              timestamp={ts}
                              isHidden={Boolean(callMessage.is_hidden)}
                              defaultCollapsed={true}
                            />
                          );
                        }

                        // todo_write: render TodoWriteBlock (todo list style like parent agent)
                        if (String(toolNameResolved) === "todo_write") {
                          return (
                            <TodoWriteBlock
                              key={keyBase}
                              toolName={String(toolNameResolved)}
                              arguments={toolArgs}
                              result={toolResult}
                              status={statusResolved}
                              timestamp={ts}
                              isHidden={Boolean(callMessage.is_hidden)}
                            />
                          );
                        }

                        // get_skill / get_skills: render GetSkillBlock (skill_name as title, formatted content)
                        if (
                          String(toolNameResolved) === "get_skill" ||
                          String(toolNameResolved) === "get_skills"
                        ) {
                          return (
                            <GetSkillBlock
                              key={keyBase}
                              arguments={toolArgs}
                              result={toolResult}
                              status={statusResolved}
                              timestamp={ts}
                              isHidden={Boolean(callMessage.is_hidden)}
                              defaultCollapsed={true}
                            />
                          );
                        }

                        // manage_playbook: render ManagePlaybookBlock (mode, success/fail, title/situation/content)
                        if (String(toolNameResolved) === "manage_playbook") {
                          return (
                            <ManagePlaybookBlock
                              key={keyBase}
                              arguments={toolArgs}
                              result={toolResult}
                              status={statusResolved}
                              timestamp={ts}
                              isHidden={Boolean(callMessage.is_hidden)}
                              defaultCollapsed={true}
                            />
                          );
                        }

                        return (
                          <ToolCallBlock
                            key={keyBase}
                            toolName={String(toolNameResolved)}
                            arguments={toolArgs}
                            result={toolResult}
                            status={statusResolved}
                            timestamp={ts}
                            isHidden={Boolean(callMessage.is_hidden)}
                            defaultCollapsed={true}
                          />
                        );
                      }

                      if (group.type === "web_search") {
                        const msg = first;
                        const statusResolved = getMessageStatus(msg);
                        const action = msg.web_search_action as
                          | { type?: string; query?: string; domains?: string[] }
                          | undefined;
                        return (
                          <WebSearchBlock
                            key={keyBase}
                            action={action}
                            status={statusResolved}
                            timestamp={ts}
                            isHidden={Boolean(msg.is_hidden)}
                            defaultCollapsed={true}
                          />
                        );
                      }

                      if (group.type === "assistant") {
                        const msg = first;
                        const statusResolved = getMessageStatus(msg);
                        const rawItem = (msg.agentMetadata?.rawItem ?? {}) as Record<string, unknown>;
                        const rawContent =
                          rawItem.__rawModifiedContent ?? rawItem.__rawContent ?? msg.modified_content ?? msg.content ?? "";
                        const label = getMessageLabel(msg);

                        if (isAISummary(msg)) {
                          return (
                            <SummaryMessageBlock
                              key={keyBase}
                              content={extractTextFromContent(rawContent)}
                              status={statusResolved}
                              timestamp={ts}
                              isHidden={Boolean(msg.is_hidden)}
                              defaultCollapsed={true}
                            />
                          );
                        }

                        return (
                          <AssistantMessageBlock
                            key={keyBase}
                            content={rawContent}
                            status={statusResolved}
                            timestamp={ts}
                            isHidden={Boolean(msg.is_hidden)}
                            label={isAIMessage(msg) ? undefined : label}
                            subagentType={subagentType}
                          />
                        );
                      }

                      // Unknown fallback
                      const fallback = first;
                      const fallbackText = extractTextFromContent(
                        fallback.modified_content ?? fallback.content ?? "",
                      );
                      return (
                        <AssistantMessageBlock
                          key={keyBase}
                          content={fallbackText}
                          status={getMessageStatus(fallback)}
                          timestamp={ts}
                          isHidden={Boolean(fallback.is_hidden)}
                          subagentType={subagentType}
                        />
                      );
                      })}
                  </div>
                </div>
              )}

              {/* Result - Only show when completed */}
              {hasResult && status === "completed" && resultText && (
                <div className="mt-2">
                  <p className="text-xs text-gray-600 dark:text-slate-400 mb-1">Result</p>
                  <div className="w-full max-h-[200px] overflow-y-auto rounded-md border border-gray-300 dark:border-slate-700/60 bg-gray-100 dark:bg-slate-900/70 p-3 text-xs md:text-sm leading-relaxed text-gray-800 dark:text-slate-200">
                    <div className="prose prose-sm max-w-none text-xs md:text-sm text-gray-800 dark:text-slate-200">
                      <ReactMarkdown
                        components={{
                          h1: ({ children }) => <h1 className="text-lg font-bold text-gray-900 dark:text-slate-100 mt-4 mb-2">{children}</h1>,
                          h2: ({ children }) => <h2 className="text-base font-bold text-gray-900 dark:text-slate-100 mt-3 mb-2">{children}</h2>,
                          h3: ({ children }) => <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100 mt-2 mb-1">{children}</h3>,
                          p: ({ children }) => <p className="text-gray-800 dark:text-slate-100 mb-2 leading-relaxed">{children}</p>,
                          strong: ({ children }) => <strong className="font-semibold text-gray-900 dark:text-slate-100">{children}</strong>,
                          em: ({ children }) => <em className="italic text-gray-700 dark:text-slate-200">{children}</em>,
                          ul: ({ children }) => <ul className="list-disc list-inside mb-2 text-gray-800 dark:text-slate-100 space-y-1">{children}</ul>,
                          ol: ({ children }) => <ol className="list-decimal list-inside mb-2 text-gray-800 dark:text-slate-100 space-y-1">{children}</ol>,
                          li: ({ children }) => <li className="text-gray-800 dark:text-slate-100">{children}</li>,
                          code: ({ children, className }) => {
                            const isInline = !className;
                            return isInline ? (
                              <code className="bg-gray-200 dark:bg-slate-800/50 px-1.5 py-0.5 rounded text-xs font-mono text-blue-700 dark:text-blue-300">{children}</code>
                            ) : (
                              <code className="block bg-gray-200 dark:bg-slate-900/70 p-3 rounded-md text-xs font-mono text-gray-800 dark:text-slate-200 overflow-x-auto mb-2">{children}</code>
                            );
                          },
                          pre: ({ children }) => <pre className="mb-2">{children}</pre>,
                          blockquote: ({ children }) => <blockquote className="border-l-4 border-gray-400 dark:border-slate-600 pl-4 italic text-gray-700 dark:text-slate-300 mb-2">{children}</blockquote>,
                          a: ({ children, href }) => <a href={href} className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 underline" target="_blank" rel="noopener noreferrer">{children}</a>,
                        }}
                      >
                        {resultText}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
