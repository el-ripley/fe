"use client";

import React, { useCallback, useMemo, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectSelectedItemInfo } from "../../../../lib/store/selectors/content";
import { AgentChatMessagesArea } from "./agent-chat-messages-area";
import { AgentChatReplyInput } from "./agent-chat-reply-input";
import { HistoryPanel } from "./history-panel";
import { ConversationTabs } from "./conversation-tabs";
import { AgentQuestionProvider } from "./agent-question-context";
import { useContextInfo } from "../../../../lib/socketio/hooks";
import { useAgentChatWindowApi } from "./useAgentChatWindowApi";
import {
  useAgentSocketEmitters,
  useRefetchContext,
  useBranchCreatedEvent,
} from "../../../../lib/socketio/hooks";
import {
  OpenAIConversation,
} from "../../../../types";
import type { RootState } from "../../../../lib/store/store";
import type { AgentRunTimeline } from "../../../../types/store";
import { setActiveAgentConversationId } from "../../../../lib/store/slice/openaiConversationsSlice";
import type { FBRefTag } from "./add-context-menu";

export function AgentChatWindow() {
  const dispatch = useDispatch();
  const { refetchContext } = useRefetchContext();
  const { emitUpdateActiveTab, editHumesRegenerate } = useAgentSocketEmitters();
  
  // Listen for branch.created events
  useBranchCreatedEvent();
  
  const [isHistoryPanelOpen, setIsHistoryPanelOpen] = React.useState(false);
  const timerButtonRef = React.useRef<HTMLButtonElement>(null);
  const [openBranchDropdownId, setOpenBranchDropdownId] = React.useState<string | null>(null);
  const branchButtonRefs = React.useRef<Record<string, HTMLDivElement | null>>({});
  const [editingConversationId, setEditingConversationId] = React.useState<string | null>(null);
  const [editingConversationTitle, setEditingConversationTitle] = React.useState<string>("");
  const [historyConversations, setHistoryConversations] = React.useState<OpenAIConversation[]>([]);
  const [historyNextCursor, setHistoryNextCursor] = React.useState<string | null>(null);
  const [historyHasMore, setHistoryHasMore] = React.useState(false);
  const historyLimit = 10;
  const autoCreateTriggeredRef = React.useRef(false);
  const activeConversationId = useSelector(
    (state: RootState) => state.openaiConversations.activeAgentConversationId,
  );
  const handleAddRefRef = React.useRef<((ref: FBRefTag) => void) | null>(null);

  const {
    conversationsQuery,
    conversationDetailQuery,
    messagesQuery,
    lazy: {
      fetchConversations: fetchConversationsLazy,
      conversationsState: lazyConversationsState,
      fetchMessages: fetchMessagesLazy,
      messagesState: lazyMessagesState,
    },
    mutations: {
      createConversation: createConversationMutation,
      createConversationStatus,
      updateConversation: updateConversationMutation,
    },
    actions: {
      updateBranchName,
    },
  } = useAgentChatWindowApi({
    conversationsParams: { limit: 50 }, // Increased to fetch all conversations
    conversationId: activeConversationId ?? undefined,
    fetchConversationDetail: Boolean(activeConversationId),
    fetchMessages: Boolean(activeConversationId),
  });


  const conversationsData = conversationsQuery.data?.items;
  const conversations = React.useMemo(
    () => {
      const result = conversationsData ?? [];
      return result;
    },
    [conversationsData],
  );

  const pinnedConversations = useMemo(
    () => {
      const result = conversations.slice(0, 3);
      return result;
    },
    [conversations],
  );

  const activeConversation = useMemo(() => {
    if (!activeConversationId) return null;
    return conversations.find((conv) => conv.id === activeConversationId) ?? null;
  }, [conversations, activeConversationId]);

  const tabConversations = useMemo(() => {
    if (!activeConversation) {
      return pinnedConversations;
    }
    const alreadyIncluded = pinnedConversations.some(
      (conv) => conv.id === activeConversation.id,
    );
    if (alreadyIncluded) {
      return pinnedConversations;
    }
    // Add active conversation to the right (end) of the tab bar
    return [...pinnedConversations, activeConversation];
  }, [pinnedConversations, activeConversation]);

  React.useEffect(() => {
    // Reset auto-create trigger ref when conversations exist
    if (conversations.length > 0) {
      autoCreateTriggeredRef.current = false;
    }

    if (conversations.length === 0) {
      if (activeConversationId !== null) {
        dispatch(setActiveAgentConversationId(null));
      }
      return;
    }

    const activeExists = conversations.some(
      (conversation) => conversation.id === activeConversationId,
    );

    if (!activeConversationId || !activeExists) {
      dispatch(setActiveAgentConversationId(conversations[0].id));
    }
  }, [conversations, activeConversationId, dispatch]);

  React.useEffect(() => {
    if (!activeConversationId) return;
    
    const trimmedId = activeConversationId.trim();
    if (!trimmedId) return;
    
    emitUpdateActiveTab({
      target: "agent",
      tab: trimmedId,
    });
  }, [activeConversationId, emitUpdateActiveTab]);

  React.useEffect(() => {
    if (!activeConversationId) return;
    const ref = branchButtonRefs.current[activeConversationId];
    if (ref) {
      ref.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    }
  }, [activeConversationId, tabConversations]);

  React.useEffect(() => {
    if (!isHistoryPanelOpen) {
      setHistoryConversations([]);
      setHistoryNextCursor(null);
      setHistoryHasMore(false);
    }
  }, [isHistoryPanelOpen]);

  // Load initial history conversations when panel opens
  React.useEffect(() => {
    if (!isHistoryPanelOpen || historyConversations.length > 0) {
      return;
    }

    let isMounted = true;

    (async () => {
      try {
        // Get conversations - fetch enough to include all conversations
        // Use a higher limit to ensure we get all conversations, not just first 10
        const result = await fetchConversationsLazy({
          limit: 10, // Fetch all conversations
        }).unwrap();
        
        if (isMounted) {
          // Filter out only the active conversation (if it's not already in pinned)
          // Pinned conversations can still appear in history panel
          const activeConversationIdToFilter = activeConversation && 
            !pinnedConversations.some(c => c.id === activeConversation.id)
              ? activeConversation.id
              : null;
          const items = activeConversationIdToFilter
            ? result.items.filter(item => item.id !== activeConversationIdToFilter)
            : result.items;
          setHistoryConversations(items);
          // Set hasMore based on API response, not item count
          // Only set hasMore=true if API explicitly says there's more (has_more=true or next_cursor exists)
          const hasMore = Boolean(result.has_more || result.next_cursor !== null || conversationsQuery.data?.has_more);
          const nextCursor = conversationsQuery.data?.next_cursor ?? result.next_cursor;
          setHistoryNextCursor(nextCursor);
          setHistoryHasMore(hasMore);
        }
      } catch (error) {
        if (isMounted) {
          console.error("Failed to fetch history conversations", error);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [isHistoryPanelOpen, historyConversations.length, historyLimit, fetchConversationsLazy, conversationsQuery.data, pinnedConversations, activeConversation]);

  const handleCreateConversation = React.useCallback(async () => {
    try {
      const conversation = await createConversationMutation({}).unwrap();
      
      // Wait for conversations query to refetch after invalidation
      await conversationsQuery.refetch?.();
      
      // Now dispatch after refetch completes
      dispatch(setActiveAgentConversationId(conversation.id));
    } catch (error) {
      console.error("Failed to create conversation", error);
      throw error; // Re-throw so caller can handle
    }
  }, [createConversationMutation, conversationsQuery, dispatch]);

  const handleRenameConversation = React.useCallback(
    async (conversationId: string, newTitle: string) => {
      try {
        await updateConversationMutation({
          conversationId,
          payload: { title: newTitle },
        }).unwrap();
        dispatch(setActiveAgentConversationId(conversationId));
        conversationsQuery.refetch?.();
        // Update history conversations if conversation is in the list
        setHistoryConversations((prev) =>
          prev.map((item) =>
            item.id === conversationId ? { ...item, title: newTitle } : item,
          ),
        );
      } catch (error) {
        console.error("Failed to rename conversation", error);
      }
    },
    [
      updateConversationMutation,
      conversationsQuery,
      dispatch,
    ],
  );

  const handleLoadMoreHistory = React.useCallback(async () => {
    // Use conversationsQuery cursor if historyNextCursor is null but conversationsQuery has one
    const cursorToUse = historyNextCursor || conversationsQuery.data?.next_cursor;
    const hasMoreToUse = historyHasMore || conversationsQuery.data?.has_more;
    
    if (!hasMoreToUse || !cursorToUse) {
      return;
    }

    try {
      const result = await fetchConversationsLazy({
        limit: historyLimit,
        cursor: cursorToUse,
      }).unwrap();
      
      // When loading more, we get conversations from cursor, so no need to slice
      setHistoryConversations((prev) => {
        // Filter out duplicates by checking if item.id already exists
        const existingIds = new Set(prev.map(item => item.id));
        const newItems = result.items.filter(item => !existingIds.has(item.id));
        const updated = [...prev, ...newItems];
        return updated;
      });
      // Update cursor: if result has next_cursor, use it; otherwise set to null to stop loading
      // Don't fallback to conversationsQuery cursor as it might be stale
      const nextCursor = result.next_cursor ?? null;
      const hasMore = Boolean(result.has_more || (result.next_cursor !== null));
      setHistoryNextCursor(nextCursor);
      setHistoryHasMore(hasMore);
    } catch (error) {
      console.error("Failed to load more history conversations", error);
    }
  }, [historyHasMore, historyNextCursor, historyLimit, fetchConversationsLazy, conversationsQuery.data]);

  const handleSelectBranch = React.useCallback(
    async (conversationId: string, branchId: string) => {
      try {
        await updateConversationMutation({
          conversationId,
          payload: { branch_id: branchId },
        }).unwrap();
      } catch (error) {
        console.error("Failed to switch branch", error);
      }
    },
    [updateConversationMutation],
  );

  const handleUpdateBranchName = React.useCallback(
    async (conversationId: string, branchId: string, branchName: string | null) => {
      try {
        await updateBranchName(conversationId, branchId, branchName);
        conversationsQuery.refetch?.();
      } catch (error) {
        console.error("Failed to update branch name", error);
      }
    },
    [updateBranchName, conversationsQuery],
  );

  // Handle drag and drop for fb_ref tags and files - drop zone is entire window
  const handleDragOver = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    // Check if dragging files
    if (e.dataTransfer.types.includes("Files")) {
      e.dataTransfer.dropEffect = "copy";
    } else {
      e.dataTransfer.dropEffect = "move";
    }
  }, []);

  const handleDrop = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    
    // Handle file drops - only process if we have an active conversation
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0 && activeConversationId) {
      // Find the file input in the agent chat reply input component
      // Look for the input within the agent chat window context
      const agentChatWindow = e.currentTarget as HTMLElement;
      const fileInput = agentChatWindow.querySelector('input[type="file"][accept="image/*"]') as HTMLInputElement;
      if (fileInput) {
        const dataTransfer = new DataTransfer();
        Array.from(e.dataTransfer.files).forEach(file => {
          if (file.type.startsWith("image/")) {
            dataTransfer.items.add(file);
          }
        });
        if (dataTransfer.files.length > 0) {
          fileInput.files = dataTransfer.files;
          fileInput.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      return;
    }
    
    // Handle fb_ref tag drops
    try {
      const data = JSON.parse(e.dataTransfer.getData("application/json"));
      if (data.type === "fb_ref" && data.data && handleAddRefRef.current) {
        const refData = data.data;
        const refType = refData.type;
        
        // Only accept inbox and comment_thread; add single tag only (no fan_page, user, post)
        if (refType === "inbox" || refType === "comment_thread") {
          const ref: FBRefTag = {
            type: refType,
            id: refData.id,
            displayName: refData.displayName,
            displayAvatar: refData.displayAvatar,
          };
          handleAddRefRef.current(ref);
        }
        // Other drag types (user, fan_page, post from elsewhere) are ignored
      }
    } catch {
      // Not a JSON drop, ignore silently
    }
  }, [activeConversationId]);

  const handleDoubleClickConversation = React.useCallback(
    (conversation: OpenAIConversation, event: React.MouseEvent) => {
      event.stopPropagation();
      setEditingConversationId(conversation.id);
      setEditingConversationTitle(conversation.title || "");
    },
    [],
  );

  const handleCancelEditConversation = React.useCallback(() => {
    setEditingConversationId(null);
    setEditingConversationTitle("");
  }, []);

  const handleSaveEditConversation = React.useCallback(
    async (conversationId: string) => {
      try {
        await handleRenameConversation(conversationId, editingConversationTitle.trim() || "");
        setEditingConversationId(null);
        setEditingConversationTitle("");
      } catch (error) {
        console.error("Failed to update conversation title", error);
      }
    },
    [editingConversationTitle, handleRenameConversation],
  );

  const handleSelectConversation = (conversation: OpenAIConversation) => {
    dispatch(setActiveAgentConversationId(conversation.id));
  };


  const conversationDetail = conversationDetailQuery.data;
  const activeBranchId = React.useMemo(() => {
    if (!conversationDetail) return undefined;
    return (
      conversationDetail.current_branch_id ??
      conversationDetail.branches?.find((branch) => branch.is_active)?.id ??
      undefined
    );
  }, [conversationDetail]);

  // Only use messagesQuery.data if it matches the current conversation and branch
  // This prevents using cursor/data from a different conversation when switching
  // We track the conversationId and branchId that the query was called with
  const prevQueryKeyRef = React.useRef<string | null>(null);
  const messagesQueryData = React.useMemo(() => {
    // Create a key from current conversationId and branchId
    const currentKey = activeConversationId && activeBranchId 
      ? `${activeConversationId}-${activeBranchId}` 
      : null;
    
    // If query is skipped, don't use data (it might be from a different conversation)
    if (!currentKey || !messagesQuery.data) {
      prevQueryKeyRef.current = currentKey;
      return null;
    }
    
    // Only use data if we have a valid key and query is not skipped
    // When conversationId or branchId changes, the query will be skipped first,
    // then a new query will be made. So we only use data when key is stable.
    if (prevQueryKeyRef.current === currentKey) {
      return messagesQuery.data;
    }
    
    // Key changed, reset and don't use old data
    prevQueryKeyRef.current = currentKey;
    return null;
  }, [messagesQuery.data, activeConversationId, activeBranchId]);

  const messagesHasMore = messagesQueryData?.has_more ?? false;
  const messagesNextCursor = messagesQueryData?.next_cursor ?? null;

  // Map conversation details for tabs (currently only active conversation has details)
  const conversationDetailsMap = React.useMemo(() => {
    const map: Record<string, {
      branches?: Array<{ id: string; branch_name?: string | null; is_active: boolean }>;
      current_branch_id?: string | null;
    }> = {};
    if (activeConversationId && conversationDetail) {
      map[activeConversationId] = {
        branches: conversationDetail.branches,
        current_branch_id: conversationDetail.current_branch_id,
      };
    }
    return map;
  }, [activeConversationId, conversationDetail]);

  // Get context info for tools panel (currently unused but may be needed in future)
  useContextInfo({
    conversationId: activeConversationId ?? null,
    branchId: activeBranchId ?? null,
    autoFetch: true,
    includeContext: true,
    includeTokens: true,
  });

  // Refetch context when active tab (selected Facebook conversation) changes
  const selectedItemInfo = useSelector(selectSelectedItemInfo);
  const prevSelectedItemIdRef = useRef<string | null>(null);
  useEffect(() => {
    // Only refetch if selectedItemInfo.id changed (active tab changed)
    if (
      selectedItemInfo.id &&
      selectedItemInfo.id !== prevSelectedItemIdRef.current &&
      activeConversationId &&
      activeBranchId
    ) {
      prevSelectedItemIdRef.current = selectedItemInfo.id;
      // Delay to allow server to update state
      refetchContext(activeConversationId, activeBranchId, {
        delay: 500,
      });
    }
  }, [selectedItemInfo.id, activeConversationId, activeBranchId, refetchContext]);

  // Refetch messages after summarization completes
  const agentRun = useSelector<RootState, AgentRunTimeline | null>((state) => {
    if (!activeConversationId || !activeBranchId) return null;
    const branchStore =
      state.agentRuns.runsByConversationId[activeConversationId]?.[activeBranchId];
    if (!branchStore) return null;

    const latestRunId = branchStore.latestRunId;
    if (!latestRunId) return null;

    return branchStore.runsById[latestRunId] ?? null;
  });

  const prevSummarizationCompletedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!agentRun || !agentRun.events || !activeConversationId || !activeBranchId) {
      return;
    }

    const completedEvent = agentRun.events.find(
      (e) => e.eventName === "summarization.completed"
    );

    if (!completedEvent) {
      return;
    }

    const eventId = completedEvent.id;
    if (prevSummarizationCompletedRef.current === eventId) {
      return; // Already processed
    }

    prevSummarizationCompletedRef.current = eventId;

    // Refetch messages after a short delay to allow DB to be updated
    setTimeout(() => {
      messagesQuery.refetch?.();
    }, 1000);
  }, [agentRun, activeConversationId, activeBranchId, messagesQuery]);

  const handleLoadMoreMessages = useCallback(async () => {
    if (!activeConversationId || !activeBranchId || !messagesHasMore || !messagesNextCursor) {
      return;
    }

    try {
      await fetchMessagesLazy({
        conversationId: activeConversationId,
        branchId: activeBranchId,
        limit: 50,
        cursor: messagesNextCursor,
      }).unwrap();
    } catch (error) {
      console.error("Failed to load more messages", error);
    }
  }, [activeConversationId, activeBranchId, messagesHasMore, messagesNextCursor, fetchMessagesLazy]);

  const handleEditHumesRegenerate = useCallback(
    ({
      conversationId,
      branchId,
      messageId,
      editedContent,
      imageUrls,
      activeTab,
    }: {
      conversationId: string;
      branchId: string;
      messageId: string;
      editedContent: string;
      imageUrls?: string[];
      activeTab?: { type: "conv_messages" | "conv_comments"; id: string };
    }) => {
      const hasText = Boolean(editedContent?.trim());
      const hasImages = Boolean(imageUrls?.length);
      const bail = !conversationId || !branchId || !messageId || (!hasText && !hasImages);
      if (bail) {
        console.warn("Invalid edit_humes_regenerate parameters", {
          conversationId,
          branchId,
          messageId,
          editedContent,
          imageUrls,
        });
        return;
      }

      editHumesRegenerate({
        conversation_id: conversationId,
        branch_id: branchId,
        message_id: messageId,
        edited_content: editedContent?.trim() ?? "",
        image_urls: hasImages ? imageUrls : undefined,
        active_tab: activeTab,
      });
    },
    [editHumesRegenerate],
  );

  // Auto-create conversation if user has no conversations
  React.useEffect(() => {
    // Only auto-create if:
    // 1. Conversations query has finished loading (not loading, not fetching)
    // 2. There are no conversations
    // 3. We're not currently creating a conversation
    // 4. We haven't already triggered auto-create (use ref to track)
    const shouldAutoCreate = 
      !conversationsQuery.isLoading && 
      !conversationsQuery.isFetching &&
      conversations.length === 0 &&
      !createConversationStatus.isLoading &&
      activeConversationId === null &&
      !autoCreateTriggeredRef.current;

    if (shouldAutoCreate) {
      autoCreateTriggeredRef.current = true;
      handleCreateConversation().catch((error) => {
        console.error("Failed to auto-create conversation", error);
        // Reset ref on error so user can retry
        autoCreateTriggeredRef.current = false;
      });
    }
  }, [
    conversationsQuery.isLoading,
    conversationsQuery.isFetching,
    conversations.length,
    createConversationStatus.isLoading,
    activeConversationId,
    handleCreateConversation,
  ]);

  return (
    <div 
      className="flex flex-col h-full w-full border-l border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/30 relative"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Conversation Tabs with Actions */}
      <ConversationTabs
        conversations={tabConversations}
        activeConversationId={activeConversationId}
        openBranchDropdownId={openBranchDropdownId}
        branchButtonRefs={branchButtonRefs}
        editingConversationId={editingConversationId}
        editingConversationTitle={editingConversationTitle}
        conversationDetails={conversationDetailsMap}
        isHistoryDropdownOpen={isHistoryPanelOpen}
        timerButtonRef={timerButtonRef}
        createConversationStatus={createConversationStatus}
        onSelectConversation={handleSelectConversation}
        onDoubleClickConversation={handleDoubleClickConversation}
        onSaveEditConversation={handleSaveEditConversation}
        onCancelEditConversation={handleCancelEditConversation}
        onSetEditingConversationTitle={setEditingConversationTitle}
        onSetOpenBranchDropdownId={setOpenBranchDropdownId}
        onSelectBranch={handleSelectBranch}
        onUpdateBranchName={handleUpdateBranchName}
        onToggleHistoryDropdown={() => setIsHistoryPanelOpen(!isHistoryPanelOpen)}
        onCreateConversation={handleCreateConversation}
      />

      {/* Middle Section: Split View */}
      <AgentQuestionProvider>
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Left Panel: Message Timeline */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            <AgentChatMessagesArea
              conversationId={activeConversationId ?? undefined}
              branchId={activeBranchId}
              isLoading={messagesQuery.isLoading}
              isFetching={messagesQuery.isFetching}
              isMutating={false}
              onEditHumesRegenerate={handleEditHumesRegenerate}
              hasMoreMessages={messagesHasMore}
              onLoadMoreMessages={handleLoadMoreMessages}
            />
          </div>
        </div>

        {/* Reply Input */}
        <AgentChatReplyInput
          conversationId={activeConversationId ?? undefined}
          branchId={activeBranchId}
          onRegisterAddRefHandler={(handler) => {
            handleAddRefRef.current = handler;
          }}
        />
      </AgentQuestionProvider>

      {/* History Panel (Dropdown) */}
      <HistoryPanel
        isOpen={isHistoryPanelOpen}
        onClose={() => setIsHistoryPanelOpen(false)}
        onSelectConversation={(conversationId) => {
          dispatch(setActiveAgentConversationId(conversationId));
        }}
        onRenameConversation={handleRenameConversation}
        onSelectBranch={handleSelectBranch}
        onUpdateBranchName={handleUpdateBranchName}
        conversations={historyConversations}
        isLoading={lazyConversationsState.isFetching}
        hasMore={historyHasMore}
        onLoadMore={handleLoadMoreHistory}
        buttonRef={timerButtonRef}
      />
    </div>
  );
}

