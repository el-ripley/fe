"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useSelector } from "react-redux";

import type { RootState } from "@/lib/store/store";
import { selectSelectedItemInfo } from "@/lib/store/selectors/content";
import { useSocket } from "@/lib/socketio/hooks";
import { customToast } from "@/lib/utils/toast";
import type {
  OpenAIMessageStore,
} from "@/types";
import type { AgentRunTimeline } from "@/types/store";
import type {
  EditHumesRegenerateAcknowledgedPayload,
  AgentErrorPayload,
} from "@/lib/socketio/types";
import { useAgentRunStage } from "./agent-run-progress";
import {
  UserMessageBlock,
  ThinkingBlock,
  ToolCallBlock,
  TodoWriteBlock,
  TaskToolCallBlock,
  SqlQueryBlock,
  ManagePlaybookBlock,
  GetSkillBlock,
  PreviewSuggestResponseContextBlock,
  WebSearchBlock,
  AssistantMessageBlock,
  SummarizationBlock,
  SummaryMessageBlock,
  SystemMessageBlock,
  ErrorWarningBlock,
} from "./message-blocks";
import { QuestionAnswerBlock } from "./message-blocks/QuestionAnswerBlock";
import type { MessageStatus } from "./message-blocks";
import {
  getMessageCategory,
  isSystemInjectedHuman,
  isAIMessage,
  isAISummary,
  isHumes,
  getMessageLabel,
} from "./message-type-utils";
import {
  extractTextFromContent,
  extractImagesFromContent,
  parseMessageContent,
} from "./message-content-renderer";

interface AgentChatMessagesAreaProps {
  conversationId?: string;
  branchId?: string;
  isLoading: boolean;
  isFetching: boolean;
  isMutating?: boolean;
  onEditHumesRegenerate?: (args: {
    conversationId: string;
    branchId: string;
    messageId: string;
    editedContent: string;
    imageUrls?: string[];
    activeTab?: { type: "conv_messages" | "conv_comments"; id: string };
  }) => void;
  hasMoreMessages?: boolean;
  onLoadMoreMessages?: () => Promise<void> | void;
}

// Normalize timestamp to milliseconds for consistent sorting
const normalizeTimestamp = (timestamp: number | null | undefined): number => {
  if (!timestamp || timestamp === 0) return 0;
  return timestamp < 1_000_000_000_000 ? timestamp * 1000 : timestamp;
};

const formatTimestamp = (value: number | null | undefined): string => {
  if (!value) return "";
  const ms = value > 1_000_000_000_000 ? value : value * 1000;
  return new Date(ms).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Helper to group tool calls with their results
interface MessageGroup {
  id: string;
  type: "user" | "thinking" | "tool_pair" | "web_search" | "assistant" | "summarization" | "error" | "warning";
  messages: OpenAIMessageStore[];
  timestamp: number;
}

const groupMessages = (messages: OpenAIMessageStore[]): MessageGroup[] => {
  const groups: MessageGroup[] = [];
  const processedIds = new Set<string>();

  messages.forEach((message, index) => {
    const messageId = typeof message.id === "string" ? message.id : `msg-${index}`;
    
    if (processedIds.has(messageId)) {
      return;
    }

    const messageType =
      message.agentMetadata?.messageType ??
      (typeof message.type === "string" ? message.type : message.role === "user" ? "user" : "message");

    const timestampSource =
      typeof message.updated_at === "number"
        ? message.updated_at
        : typeof message.created_at === "number"
          ? message.created_at
          : null;

    // Skip ephemeral web_search_call messages without action
    if (
      (messageType === "web_search_call" || message.type === "web_search_call") &&
      !message.web_search_action
    ) {
      processedIds.add(messageId);
      return;
    }

    // Handle function_call - pair with result if available
    if (messageType === "function_call") {
      const callId = message.call_id;
      const resultIndex = messages.findIndex(
        (m, idx) =>
          idx > index &&
          (m.agentMetadata?.messageType === "function_call_output" || m.type === "function_call_output") &&
          m.call_id === callId &&
          !processedIds.has(typeof m.id === "string" ? m.id : `msg-${idx}`)
      );

      if (resultIndex !== -1) {
        const resultMessage = messages[resultIndex];
        const resultId = typeof resultMessage.id === "string" ? resultMessage.id : `msg-${resultIndex}`;
        
        groups.push({
          id: `tool-pair-${messageId}`,
          type: "tool_pair",
          messages: [message, resultMessage],
          timestamp: normalizeTimestamp(timestampSource),
        });

        processedIds.add(messageId);
        processedIds.add(resultId);
        return;
      }
    }

    // Map message type to group type
    // Use message category to properly distinguish between different message types
    const messageCategory = getMessageCategory(message);
    let groupType: MessageGroup["type"] = "assistant";
    
    if (message.role === "user") {
      // Both user_message and system_injected_human are rendered as "user" type
      groupType = "user";
    } else if (messageType === "reasoning") {
      groupType = "thinking";
    } else if (messageType === "function_call" || messageType === "function_call_output") {
      groupType = "tool_pair";
    } else if (messageType === "web_search_call") {
      groupType = "web_search";
    } else if (messageCategory === "ai_summary" || messageType === "summary") {
      // Summary messages are rendered as assistant messages
      groupType = "assistant";
    } else if (message.role === "assistant") {
      // AI messages (both regular and summary) are rendered as assistant
      groupType = "assistant";
    }

    groups.push({
      id: messageId,
      type: groupType,
      messages: [message],
      timestamp: normalizeTimestamp(timestampSource),
    });

    processedIds.add(messageId);
  });

  return groups;
};

// Get status for a message
const getMessageStatus = (message: OpenAIMessageStore): MessageStatus => {
  const status = message.agentMetadata?.status ?? message.status;
  if (status === "in_progress") return "streaming";
  if (status === "completed" || status === "idle") return "completed";
  if (status === "failed") return "failed";
  return "completed";
};

export function AgentChatMessagesArea({
  conversationId,
  branchId,
  isLoading,
  isFetching,
  isMutating = false,
  onEditHumesRegenerate,
  hasMoreMessages = false,
  onLoadMoreMessages,
}: AgentChatMessagesAreaProps) {
  const branchStore = useSelector((state: RootState) =>
    conversationId && branchId
      ? state.openaiConversations.messagesByConversationId[conversationId]?.[
          branchId
        ]
      : undefined,
  );

  const agentRunStage = useAgentRunStage(conversationId, branchId);

  // Get agent run timeline for errors/warnings
  const agentRun = useSelector<RootState, AgentRunTimeline | null>((state) => {
    if (!conversationId || !branchId) return null;
    const branchStore =
      state.agentRuns.runsByConversationId[conversationId]?.[branchId];
    if (!branchStore) return null;

    const latestRunId = branchStore.latestRunId;
    if (!latestRunId) return null;

    return branchStore.runsById[latestRunId] ?? null;
  });

  const [hiddenSummarizationEvents, setHiddenSummarizationEvents] = useState<Set<string>>(new Set());

  // Sort messages by created_at
  const messages = useMemo(() => {
    const msgs = branchStore?.messages ?? [];
    return [...msgs].sort((a, b) => {
      const aCreated = normalizeTimestamp(
        typeof a.created_at === "number" ? a.created_at : Number(a.created_at) || 0
      );
      const bCreated = normalizeTimestamp(
        typeof b.created_at === "number" ? b.created_at : Number(b.created_at) || 0
      );
      
      if (aCreated !== bCreated) {
        return aCreated - bCreated;
      }

      const aSeq = typeof a.sequence_number === "number" ? a.sequence_number : null;
      const bSeq = typeof b.sequence_number === "number" ? b.sequence_number : null;
      
      if (aSeq !== null && bSeq !== null && aSeq !== bSeq) {
        return aSeq - bSeq;
      }

      const aUpdated = normalizeTimestamp(
        typeof a.updated_at === "number" ? a.updated_at : Number(a.updated_at) || 0
      );
      const bUpdated = normalizeTimestamp(
        typeof b.updated_at === "number" ? b.updated_at : Number(b.updated_at) || 0
      );
      
      return aUpdated - bUpdated;
    });
  }, [branchStore?.messages]);

  // Get summarization events from agent run with auto-hide logic
  const summarizationEvents = useMemo(() => {
    if (!agentRun || !agentRun.events) return [];
    
    const allSummarizationEvents = agentRun.events
      .filter((event) => event.eventName && event.eventName.startsWith("summarization."))
      .filter((event) => event.eventName !== "summarization.skipped") // Don't show skipped events
      .map((event) => ({
        id: event.id,
        eventName: event.eventName,
        timestamp: event.timestamp,
        hasMessageItem: event.hasMessageItem,
      }))
      .filter((event) => !hiddenSummarizationEvents.has(event.id)); // Filter out hidden events

    // If we have a completed event, only show it (hide started)
    const completedEvent = allSummarizationEvents.find(
      (e) => e.eventName === "summarization.completed"
    );
    
    if (completedEvent) {
      // Check if summary message is already rendered in messages
      const hasSummaryMessage = messages.some((msg) => {
        const msgType = msg.agentMetadata?.messageType ?? (typeof msg.type === "string" ? msg.type : null);
        return msgType === "summary" && !msg.is_hidden;
      });

      // If summary message is already rendered, hide the block immediately
      if (hasSummaryMessage) {
        return []; // Hide the block
      }

      // Only show completed event, not started
      return [completedEvent];
    }

    // If run is still active, show all summarization events
    return allSummarizationEvents;
  }, [agentRun, hiddenSummarizationEvents, messages]);

  const messageGroups = useMemo(() => groupMessages(messages), [messages]);

  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [draftContent, setDraftContent] = useState<string>("");
  const [draftImageUrls, setDraftImageUrls] = useState<string[]>([]);
  const [pendingMessageId, setPendingMessageId] = useState<string | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const { socket } = useSocket();
  
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const isNearBottomRef = useRef(true);
  const previousConversationIdRef = useRef<string | undefined>(undefined);
  const previousBranchIdRef = useRef<string | undefined>(undefined);
  const previousMessageCountRef = useRef<number>(messageGroups.length);
  const isLoadingOlderRef = useRef(false);
  const prevHeightRef = useRef(0);
  const prevTopRef = useRef(0);
  const lastScrollTopRef = useRef(0);
  const lastLoadScrollTopRef = useRef<number | null>(null);
  const isFirstMessagesLoadRef = useRef(false);

  const scrollToBottom = useCallback(
    (behavior: ScrollBehavior = "smooth") => {
      const container = scrollContainerRef.current;
      if (!container) return;
      const targetScrollTop = container.scrollHeight;
      container.scrollTo({
        top: targetScrollTop,
        behavior,
      });
    },
    [],
  );

  const tryLoadOlder = useCallback(async () => {
    if (isLoadingOlderRef.current) return;
    if (!hasMoreMessages || !onLoadMoreMessages) return;
    
    const container = scrollContainerRef.current;
    if (!container) return;

    isLoadingOlderRef.current = true;
    prevHeightRef.current = container.scrollHeight;
    prevTopRef.current = container.scrollTop;
    lastLoadScrollTopRef.current = container.scrollTop;

    await onLoadMoreMessages();

    if (scrollContainerRef.current) {
      const delta = scrollContainerRef.current.scrollHeight - prevHeightRef.current;
      const newScrollTop = prevTopRef.current + delta;
      scrollContainerRef.current.scrollTop = newScrollTop;
    }

    isLoadingOlderRef.current = false;
  }, [hasMoreMessages, onLoadMoreMessages]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const distanceToBottom = scrollHeight - (scrollTop + clientHeight);
      isNearBottomRef.current = distanceToBottom < 160;
      const scrollDirection = scrollTop > lastScrollTopRef.current ? 'down' : scrollTop < lastScrollTopRef.current ? 'up' : 'none';
      
      // Check if we're near the top (within 120px)
      const isNearTop = scrollTop <= 120;
      
      // If we're at the top (scrollTop is 0 or very small), allow loading even if scrollDirection is 'none'
      // This handles the case where user is already at the top and there are more messages
      const isAtTop = scrollTop <= 10;
      
      // Check if we've scrolled up enough since last load, or if we're at the top
      const hasScrolledUpEnough = lastLoadScrollTopRef.current === null || 
        (lastScrollTopRef.current - lastLoadScrollTopRef.current) > 50 ||
        isAtTop;
      
      // Allow loading if:
      // 1. We're near the top AND (scrolling up OR already at top)
      // 2. We've scrolled up enough since last load OR we're at the top
      // 3. Not currently loading
      const shouldLoad = isNearTop && 
        (scrollDirection === 'up' || (isAtTop && scrollDirection === 'none')) && 
        !isLoadingOlderRef.current && 
        hasScrolledUpEnough;
      
      lastScrollTopRef.current = scrollTop;

      if (shouldLoad) {
        void tryLoadOlder();
      }
    };

    container.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
  }, [tryLoadOlder]);

  // Check if we're at the top and have more messages to load
  useEffect(() => {
    if (!hasMoreMessages || !onLoadMoreMessages || isLoadingOlderRef.current) {
      return;
    }

    const container = scrollContainerRef.current;
    if (!container) return;

    // Check if we're at the top (within 10px)
    const isAtTop = container.scrollTop <= 10;
    
    if (isAtTop) {
      // Small delay to avoid race conditions
      const timeoutId = setTimeout(() => {
        if (scrollContainerRef.current && scrollContainerRef.current.scrollTop <= 10) {
          void tryLoadOlder();
        }
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [hasMoreMessages, onLoadMoreMessages, tryLoadOlder, messageGroups.length]);

  useEffect(() => {
    const conversationChanged =
      previousConversationIdRef.current !== conversationId ||
      previousBranchIdRef.current !== branchId;
    const messageCountChanged =
      previousMessageCountRef.current !== messageGroups.length;

    if (conversationChanged) {
      previousConversationIdRef.current = conversationId;
      previousBranchIdRef.current = branchId;
      previousMessageCountRef.current = messageGroups.length;
      isNearBottomRef.current = true;
      lastLoadScrollTopRef.current = null;
      isFirstMessagesLoadRef.current = true;
      return;
    }

    if (isFirstMessagesLoadRef.current && messageGroups.length > 0) {
      isFirstMessagesLoadRef.current = false;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => scrollToBottom("auto"));
        });
      });
      return;
    }

    if (messageCountChanged) {
      previousMessageCountRef.current = messageGroups.length;

      if (isNearBottomRef.current && !isLoadingOlderRef.current) {
        requestAnimationFrame(() => scrollToBottom());
      }
    }
  }, [conversationId, branchId, messageGroups.length, scrollToBottom]);

  useEffect(() => {
    setEditingMessageId(null);
    setDraftContent("");
    setDraftImageUrls([]);
    setPendingMessageId(null);
    setIsRegenerating(false);
  }, [conversationId, branchId]);

  // Listen for edit_humes_regenerate.acknowledged event
  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleAcknowledged = (payload: EditHumesRegenerateAcknowledgedPayload) => {
      // Only handle if it's for the current conversation and branch
      if (
        payload.conversation_id === conversationId &&
        payload.branch_id === branchId &&
        payload.message_id === pendingMessageId
      ) {
        setIsRegenerating(true);
        customToast.success(payload.message || "Creating new branch and regenerating...");
      }
    };

    socket.on("edit_humes_regenerate.acknowledged", handleAcknowledged);

    return () => {
      socket.off("edit_humes_regenerate.acknowledged", handleAcknowledged);
    };
  }, [socket, conversationId, branchId, pendingMessageId]);

  // Listen for agent.error: clear pending edit state on edit-related errors (H4)
  useEffect(() => {
    if (!socket || !conversationId || !branchId) return;
    const editRelatedCodes = ["MESSAGE_NO_TEXT", "INVALID_EDITED_CONTENT", "MISSING_MESSAGE_ID", "MISSING_BRANCH_ID", "MISSING_CONVERSATION_ID"];
    const handleAgentError = (payload: AgentErrorPayload) => {
      const convMatch = payload.conv_id === conversationId;
      const branchMatch = !payload.branch_id || payload.branch_id === branchId;
      const match = convMatch && branchMatch;
      const editRelated = editRelatedCodes.includes(payload.code);
      if (match && editRelated) {
        setPendingMessageId(null);
        setIsRegenerating(false);
      }
    };
    socket.on("agent.error", handleAgentError);
    return () => {
      socket.off("agent.error", handleAgentError);
    };
  }, [socket, conversationId, branchId]);

  // Reset isRegenerating when branch changes (new branch created)
  useEffect(() => {
    if (isRegenerating) {
      // Reset after a delay to allow branch.created event to be processed
      const timer = setTimeout(() => {
        setIsRegenerating(false);
        setPendingMessageId(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [branchId, isRegenerating]);

  // Auto-hide summarization blocks when summary message is rendered or after 5 seconds
  useEffect(() => {
    if (!agentRun || !agentRun.events) {
      return;
    }

    const completedEvent = agentRun.events.find(
      (e) => e.eventName === "summarization.completed"
    );

    if (!completedEvent || hiddenSummarizationEvents.has(completedEvent.id)) {
      return;
    }

    // Check if summary message is already rendered
    const hasSummaryMessage = messages.some((msg) => {
      const msgType = msg.agentMetadata?.messageType ?? (typeof msg.type === "string" ? msg.type : null);
      return msgType === "summary" && !msg.is_hidden;
    });

    // If summary message is already rendered, hide immediately
    if (hasSummaryMessage) {
      setHiddenSummarizationEvents((prev) => {
        const next = new Set(prev);
        agentRun.events?.forEach((e) => {
          if (e.eventName?.startsWith("summarization.")) {
            next.add(e.id);
          }
        });
        return next;
      });
      return;
    }

    // Otherwise, use timer-based auto-hide (5 seconds)
    const timeSinceCompletion = Date.now() - completedEvent.timestamp;
    const delay = Math.max(0, 5000 - timeSinceCompletion);

    if (delay > 0) {
      const timer = setTimeout(() => {
        // Hide both started and completed events
        setHiddenSummarizationEvents((prev) => {
          const next = new Set(prev);
          agentRun.events?.forEach((e) => {
            if (e.eventName?.startsWith("summarization.")) {
              next.add(e.id);
            }
          });
          return next;
        });
      }, delay);

      return () => clearTimeout(timer);
    } else {
      // Already past 5 seconds, hide immediately
      setHiddenSummarizationEvents((prev) => {
        const next = new Set(prev);
        agentRun.events?.forEach((e) => {
          if (e.eventName?.startsWith("summarization.")) {
            next.add(e.id);
          }
        });
        return next;
      });
    }
  }, [agentRun, hiddenSummarizationEvents, messages]);

  const showPlaceholder = !conversationId || !branchId;

  const statusMessage = useMemo(() => {
    if (showPlaceholder) {
      return {
        title: "Agent chat messages will appear here",
        subtitle: "Select a conversation and branch to start replying",
      };
    }

    if (isLoading) {
      return {
        title: "Loading messages...",
        subtitle: "Fetching latest conversation data",
      };
    }

    if (messageGroups.length === 0) {
      return {
        title: "No messages yet",
        subtitle: "Trigger the agent or send a message to start",
      };
    }

    return null;
  }, [showPlaceholder, isLoading, messageGroups.length]);

  // Helper to check if message is a HuMes with editable content (text and/or images)
  const isHumesWithTextOrImages = useCallback((message: OpenAIMessageStore): boolean => {
    if (!isHumes(message)) return false;
    const content = message.modified_content ?? message.content ?? "";
    const { textParts, images } = parseMessageContent(content);
    const hasText = textParts.length > 0 && textParts.some((t) => t.trim());
    const hasImages = images.length > 0;
    return hasText || hasImages;
  }, []);

  // Get active tab from selectedItemInfo (same as agent-chat-reply-input)
  const selectedItemInfo = useSelector(selectSelectedItemInfo);
  
  const getActiveTab = useCallback((): { type: "conv_messages" | "conv_comments"; id: string } | undefined => {
    if (!selectedItemInfo?.id) return undefined;
    return {
      type: selectedItemInfo.type === "comment" ? "conv_comments" : "conv_messages",
      id: selectedItemInfo.id,
    };
  }, [selectedItemInfo]);

  // Handle click on user message to start editing
  const handleUserMessageClick = useCallback(
    (message: OpenAIMessageStore) => {
      const messageId = typeof message.id === "string" ? message.id : null;
      if (!messageId) return;
      const messageIsHumes = isHumesWithTextOrImages(message);
      const canEditHumes = messageIsHumes && Boolean(conversationId && branchId && onEditHumesRegenerate);
      if (!canEditHumes) return;
      if (pendingMessageId === messageId || isRegenerating || isMutating) return;
      const effectiveContent = message.modified_content ?? message.content ?? "";
      const textContent = extractTextFromContent(effectiveContent);
      const imageUrls = extractImagesFromContent(effectiveContent);
      setEditingMessageId(messageId);
      setDraftContent(textContent);
      setDraftImageUrls(imageUrls);
    },
    [
      conversationId,
      branchId,
      onEditHumesRegenerate,
      isHumesWithTextOrImages,
      pendingMessageId,
      isRegenerating,
      isMutating,
    ],
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto p-2 md:p-4 space-y-2 md:space-y-4"
      >
        {messageGroups.map((group) => {
          const firstMessage = group.messages[0];
          const timestamp = formatTimestamp(group.timestamp);

          if (group.type === "user") {
            const message = firstMessage;
            const content = message.modified_content ?? message.content ?? "";
            const isHidden = Boolean(message.is_hidden);
            const messageId = typeof message.id === "string" ? message.id : null;
            
            // Get message category to determine label
            const label = getMessageLabel(message);
            const isSystemInjected = isSystemInjectedHuman(message);
            const isEditing = editingMessageId === messageId;

            // If it's a system-injected message, render with SystemMessageBlock (collapsed by default)
            if (isSystemInjected && !isEditing) {
              return (
                <SystemMessageBlock
                  key={group.id}
                  content={content}
                  timestamp={timestamp}
                  isHidden={isHidden}
                  defaultCollapsed={true}
                />
              );
            }

            const messageIsHumes = isHumesWithTextOrImages(message);
            const canEditHumes = messageIsHumes && 
              Boolean(conversationId && branchId && onEditHumesRegenerate);

            const hasDraftText = Boolean(draftContent?.trim());
            const hasDraftImages = draftImageUrls.length > 0;
            const canSave = hasDraftText || hasDraftImages;

            return (
              <div key={group.id}>
                {isEditing ? (
                  <div className="rounded-lg border border-blue-700/40 bg-blue-900/25 p-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-gray-500 dark:text-slate-400 mb-2">
                      <span className="font-medium text-gray-700 dark:text-slate-200">{label} (Editing)</span>
                      {timestamp && <span>{timestamp}</span>}
                    </div>
                    {draftImageUrls.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {draftImageUrls.map((imageUrl, idx) => (
                          <div
                            key={`edit-img-${idx}`}
                            className="relative rounded overflow-hidden border border-gray-200 dark:border-slate-700"
                          >
                            <Image
                              src={imageUrl}
                              alt={`Image ${idx + 1}`}
                              width={48}
                              height={48}
                              className="w-12 h-12 object-cover"
                              unoptimized
                            />
                          </div>
                        ))}
                      </div>
                    )}
                    <textarea
                      value={draftContent}
                      onChange={(event) => setDraftContent(event.target.value)}
                      rows={4}
                      className="w-full rounded-md border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/70 px-3 py-2 text-sm text-gray-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="Update message content (or keep images only)"
                      disabled={pendingMessageId === messageId || isMutating}
                    />
                    <div className="mt-3 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMessageId(null);
                          setDraftContent("");
                          setDraftImageUrls([]);
                        }}
                        className="rounded-md border border-transparent px-3 py-1 text-xs text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700/60 disabled:opacity-50"
                        disabled={pendingMessageId === messageId || isMutating}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!conversationId || !branchId || !messageId || !onEditHumesRegenerate || !canSave) {
                            return;
                          }
                          const edited = draftContent?.trim() ?? "";
                          const imgs = draftImageUrls.length > 0 ? draftImageUrls : undefined;
                          setPendingMessageId(messageId);
                          onEditHumesRegenerate({
                            conversationId,
                            branchId,
                            messageId,
                            editedContent: edited,
                            imageUrls: imgs,
                            activeTab: getActiveTab(),
                          });
                          setEditingMessageId(null);
                          setDraftContent("");
                          setDraftImageUrls([]);
                        }}
                        className="rounded-md bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={
                          !branchId ||
                          !conversationId ||
                          !messageId ||
                          !canSave ||
                          pendingMessageId === messageId ||
                          isRegenerating ||
                          isMutating
                        }
                      >
                        {isRegenerating && pendingMessageId === messageId ? (
                          <span className="flex items-center gap-2">
                            <svg
                              className="h-3 w-3 animate-spin text-white"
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
                            <span>Regenerating...</span>
                          </span>
                        ) : (
                          "Save & Regenerate"
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <UserMessageBlock
                    content={content}
                    timestamp={timestamp}
                    isHidden={isHidden}
                    label={isSystemInjected ? label : undefined}
                    onClick={canEditHumes ? () => handleUserMessageClick(message) : undefined}
                  />
                )}
              </div>
            );
          }

          if (group.type === "thinking") {
            const message = firstMessage;
            const status = getMessageStatus(message);
            const content = message.modified_content ?? message.content ?? "";
            const contentStr = typeof content === "string" ? content : String(content);
            const isHidden = Boolean(message.is_hidden);

            return (
              <ThinkingBlock
                key={group.id}
                content={contentStr}
                status={status}
                timestamp={timestamp}
                isHidden={isHidden}
                defaultCollapsed={true}
              />
            );
          }

          if (group.type === "tool_pair") {
            const callMessage = group.messages[0];
            const resultMessage = group.messages.length > 1 ? group.messages[1] : null;
            
            const toolName =
              callMessage.agentMetadata?.functionName ??
              callMessage.function_name ??
              "Unknown Tool";
            
            // Check if this is ask_user_question - render QuestionAnswerBlock instead
            if (toolName === "ask_user_question") {
              const args =
                callMessage.agentMetadata?.functionArguments ??
                callMessage.function_arguments ??
                null;
              
              // Always render if we have valid question data (with or without result)
              if (
                args &&
                typeof args === "object" &&
                "questions" in args
              ) {
                const questionData = args as {
                  questions: Array<{
                    question: string;
                    header: string;
                    options: Array<{
                      label: string;
                      description: string;
                    }>;
                    multiSelect: boolean;
                  }>;
                  metadata?: {
                    source?: string;
                  };
                };
                
                const callId = callMessage.call_id;
                const messageId = typeof callMessage.id === "string" ? callMessage.id : "";
                
                // Parse user_selections from resultMessage.metadata if available
                let userSelections: Array<{
                  question_index: number;
                  question: string;
                  header: string;
                  selected: {
                    label: string;
                    description: string;
                    is_custom: boolean;
                  } | Array<{
                    label: string;
                    description: string;
                    is_custom: boolean;
                  }>;
                }> | null = null;
                
                if (resultMessage) {
                  // Try to get metadata from multiple sources
                  let metadata: Record<string, unknown> | null = null;
                  
                  // First try direct metadata
                  if (resultMessage.metadata && typeof resultMessage.metadata === "object") {
                    metadata = resultMessage.metadata as Record<string, unknown>;
                  }
                  // Then try from rawItem
                  else if (
                    resultMessage.agentMetadata?.rawItem &&
                    typeof resultMessage.agentMetadata.rawItem === "object" &&
                    "metadata" in resultMessage.agentMetadata.rawItem &&
                    resultMessage.agentMetadata.rawItem.metadata &&
                    typeof resultMessage.agentMetadata.rawItem.metadata === "object"
                  ) {
                    metadata = resultMessage.agentMetadata.rawItem.metadata as Record<string, unknown>;
                  }
                  
                  if (metadata) {
                    // Check if metadata has source="ask_user_question" and user_selections
                    if (
                      "source" in metadata &&
                      metadata.source === "ask_user_question" &&
                      "user_selections" in metadata &&
                      Array.isArray(metadata.user_selections)
                    ) {
                      userSelections = metadata.user_selections as Array<{
                        question_index: number;
                        question: string;
                        header: string;
                        selected: {
                          label: string;
                          description: string;
                          is_custom: boolean;
                        } | Array<{
                          label: string;
                          description: string;
                          is_custom: boolean;
                        }>;
                      }>;
                    }
                  }
                }
                
                return (
                  <QuestionAnswerBlock
                    key={group.id}
                    questionData={questionData}
                    conversationId={conversationId ?? ""}
                    callId={typeof callId === "string" ? callId : ""}
                    messageId={messageId}
                    timestamp={timestamp}
                    userSelections={userSelections}
                  />
                );
              }
              
              // If no valid question data, skip rendering
              return null;
            }
            
            // Check if this is todo_write - render TodoWriteBlock instead
            if (toolName === "todo_write") {
              const args =
                callMessage.agentMetadata?.functionArguments ??
                callMessage.function_arguments ??
                null;
              const result = resultMessage
                ? resultMessage.agentMetadata?.functionOutput ??
                  resultMessage.function_output ??
                  null
                : null;
              
              const status = resultMessage ? getMessageStatus(resultMessage) : "in_progress";
              const isHidden = Boolean(callMessage.is_hidden);

              return (
                <TodoWriteBlock
                  key={group.id}
                  toolName={String(toolName)}
                  arguments={args as Record<string, unknown> | null}
                  result={result}
                  status={status}
                  timestamp={timestamp}
                  isHidden={isHidden}
                />
              );
            }
            
            // Check if this is get_skill / get_skills - render GetSkillBlock (skill_name as title, formatted content)
            if (toolName === "get_skill" || toolName === "get_skills") {
              const args =
                callMessage.agentMetadata?.functionArguments ??
                callMessage.function_arguments ??
                null;
              const result = resultMessage
                ? resultMessage.agentMetadata?.functionOutput ??
                  resultMessage.function_output ??
                  null
                : null;
              const status = resultMessage ? getMessageStatus(resultMessage) : "in_progress";
              const isHidden = Boolean(callMessage.is_hidden);

              return (
                <GetSkillBlock
                  key={group.id}
                  arguments={args as Record<string, unknown> | null}
                  result={result}
                  status={status}
                  timestamp={timestamp}
                  isHidden={isHidden}
                  defaultCollapsed={true}
                />
              );
            }

            // Check if this is sql_query - render SqlQueryBlock instead (distinct item, not generic tool_call)
            if (toolName === "sql_query") {
              const args =
                callMessage.agentMetadata?.functionArguments ??
                callMessage.function_arguments ??
                null;
              const result = resultMessage
                ? resultMessage.agentMetadata?.functionOutput ??
                  resultMessage.function_output ??
                  null
                : null;
              const status = resultMessage ? getMessageStatus(resultMessage) : "in_progress";
              const isHidden = Boolean(callMessage.is_hidden);

              return (
                <SqlQueryBlock
                  key={group.id}
                  arguments={args as Record<string, unknown> | null}
                  result={result}
                  status={status}
                  timestamp={timestamp}
                  isHidden={isHidden}
                  defaultCollapsed={true}
                />
              );
            }

            // Check if this is manage_playbook - render dedicated block
            if (toolName === "manage_playbook") {
              const args =
                callMessage.agentMetadata?.functionArguments ??
                callMessage.function_arguments ??
                null;
              const result = resultMessage
                ? resultMessage.agentMetadata?.functionOutput ??
                  resultMessage.function_output ??
                  null
                : null;
              const status = resultMessage ? getMessageStatus(resultMessage) : "in_progress";
              const isHidden = Boolean(callMessage.is_hidden);

              return (
                <ManagePlaybookBlock
                  key={group.id}
                  arguments={args as Record<string, unknown> | null}
                  result={result}
                  status={status}
                  timestamp={timestamp}
                  isHidden={isHidden}
                  defaultCollapsed={true}
                />
              );
            }

            // Check if this is preview_suggest_response_context - render dedicated block
            if (toolName === "preview_suggest_response_context") {
              const args =
                callMessage.agentMetadata?.functionArguments ??
                callMessage.function_arguments ??
                null;
              const result = resultMessage
                ? resultMessage.agentMetadata?.functionOutput ??
                  resultMessage.function_output ??
                  null
                : null;
              const status = resultMessage ? getMessageStatus(resultMessage) : "in_progress";
              const isHidden = Boolean(callMessage.is_hidden);

              return (
                <PreviewSuggestResponseContextBlock
                  key={group.id}
                  arguments={args as Record<string, unknown> | null}
                  result={result}
                  status={status}
                  timestamp={timestamp}
                  isHidden={isHidden}
                  defaultCollapsed={true}
                />
              );
            }

            // Check if this is task - render TaskToolCallBlock instead
            if (toolName === "task") {
              const args =
                callMessage.agentMetadata?.functionArguments ??
                callMessage.function_arguments ??
                null;
              const result = resultMessage
                ? resultMessage.agentMetadata?.functionOutput ??
                  resultMessage.function_output ??
                  null
                : null;
              
              const status = resultMessage ? getMessageStatus(resultMessage) : "in_progress";
              const isHidden = Boolean(callMessage.is_hidden);
              const callId = callMessage.call_id ?? callMessage.id ?? "";

              return (
                <TaskToolCallBlock
                  key={group.id}
                  callId={typeof callId === "string" ? callId : String(callId)}
                  toolName={String(toolName)}
                  arguments={args as Record<string, unknown> | null}
                  result={result}
                  status={status}
                  timestamp={timestamp}
                  isHidden={isHidden}
                  conversationId={conversationId ?? ""}
                />
              );
            }
            
            // For other tools, render normally
            const args =
              callMessage.agentMetadata?.functionArguments ??
              callMessage.function_arguments ??
              null;
            const result = resultMessage
              ? resultMessage.agentMetadata?.functionOutput ??
                resultMessage.function_output ??
                null
              : null;
            
            const status = resultMessage ? getMessageStatus(resultMessage) : "in_progress";
            const isHidden = Boolean(callMessage.is_hidden);

            return (
              <ToolCallBlock
                key={group.id}
                toolName={String(toolName)}
                arguments={args as Record<string, unknown> | null}
                result={result}
                status={status}
                timestamp={timestamp}
                isHidden={isHidden}
                defaultCollapsed={true}
              />
            );
          }

          if (group.type === "web_search") {
            const message = firstMessage;
            const status = getMessageStatus(message);
            const action = message.web_search_action as { type?: string; query?: string; domains?: string[] } | undefined;
            const isHidden = Boolean(message.is_hidden);

            return (
              <WebSearchBlock
                key={group.id}
                action={action}
                status={status}
                timestamp={timestamp}
                isHidden={isHidden}
              />
            );
          }

          if (group.type === "assistant") {
            const message = firstMessage;
            const status = getMessageStatus(message);
            const content = message.modified_content ?? message.content ?? "";
            const isHidden = Boolean(message.is_hidden);
            
            // Use message category to properly identify message type
            const isSummaryMessage = isAISummary(message);
            const isRegularAIMessage = isAIMessage(message);
            const label = getMessageLabel(message);
            
            // Assistant messages can no longer be edited (endpoint removed per API_CHANGES)
            
            // If it's a summary message, render with SummaryMessageBlock (collapsed by default)
            if (isSummaryMessage) {
              return (
                <SummaryMessageBlock
                  key={group.id}
                  content={content}
                  status={status}
                  timestamp={timestamp}
                  isHidden={isHidden}
                  defaultCollapsed={true}
                />
              );
            }

            return (
              <AssistantMessageBlock
                key={group.id}
                content={content}
                status={status}
                timestamp={timestamp}
                isHidden={isHidden}
                label={isSummaryMessage ? label : isRegularAIMessage ? undefined : label}
              />
            );
          }

          return null;
        })}

        {/* Inline Summarization Events */}
        {summarizationEvents.map((eventData) => {
          const eventType = eventData.eventName?.replace("summarization.", "") as "started" | "completed" | "skipped" | "failed" | undefined;
          if (!eventType) return null;

          return (
            <SummarizationBlock
              key={eventData.id}
              eventType={eventType}
              timestamp={formatTimestamp(eventData.timestamp)}
            />
          );
        })}

        {/* Inline Agent Run Progress */}
        {agentRunStage && (
          <div className="mt-3">
            <div className="rounded-lg border border-amber-400/30 bg-gray-50 dark:bg-slate-900/70 px-3 py-2 text-xs text-gray-700 dark:text-slate-200 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-amber-300" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-slate-100">{agentRunStage.label}</p>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400">{agentRunStage.description}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Inline Error/Warning Display */}
        {agentRun?.error && (
          <ErrorWarningBlock
            type="error"
            title={agentRun.error.type === "missing_api_key" ? "Missing API Key" : "Agent Error"}
            message={agentRun.error.message}
            code={agentRun.error.code}
            timestamp={formatTimestamp(agentRun.lastUpdated)}
          />
        )}

        {agentRun?.warning && (
          <ErrorWarningBlock
            type="warning"
            title={agentRun.warning.type === "incomplete" ? "Response Incomplete" : "Response Refused"}
            message={agentRun.warning.reason}
            timestamp={formatTimestamp(agentRun.lastUpdated)}
            hasPartialContent={agentRun.warning.hasPartialContent}
          />
        )}

        {statusMessage ? (
          <div className="flex h-full items-center justify-center py-8 md:py-12">
            <div className="text-center px-2">
              <p className="text-gray-600 dark:text-slate-300 text-xs md:text-sm">{statusMessage.title}</p>
              <p className="text-gray-400 dark:text-slate-500 text-[11px] md:text-xs mt-1.5 md:mt-2">
                {statusMessage.subtitle}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {isFetching && !isLoading && (
        <div className="px-2 md:px-4 py-1.5 md:py-2 text-center text-[11px] md:text-xs text-gray-400 dark:text-slate-500 border-t border-gray-200 dark:border-slate-800">
          Updating messages...
        </div>
      )}
    </div>
  );
}
