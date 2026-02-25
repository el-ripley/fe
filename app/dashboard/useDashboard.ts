import { useCallback, useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useComments } from "../../lib/hooks/useComments";
import { useConversations } from "../../lib/hooks/useConversations";
import { selectSelectedItemInfo } from "../../lib/store/selectors/content";
import { setSelectedItem, clearSelectedItem } from "../../lib/store/slice";
import { handleErrorWithCustomToast } from "../../lib/utils/errorHandler";
import type { UnifiedItem } from "../../lib/store/selectors/unifiedFeed";
import { useAgentSocketEmitters } from "../../lib/socketio/hooks";
import type { RootState } from "../../lib/store/store";

export function useDashboard() {
  const dispatch = useDispatch();

  // Hooks
  const comments = useComments();
  const conversations = useConversations();
  const { emitUpdateActiveTab } = useAgentSocketEmitters();

  // Selectors - only keep what's actually used in dashboard logic
  const selectedItemInfo = useSelector(selectSelectedItemInfo);
  const activeAgentConversationId = useSelector(
    (state: RootState) => state.openaiConversations.activeAgentConversationId,
  );

  // Modal state management
  const [isSendMessageModalOpen, setIsSendMessageModalOpen] = useState(false);
  const [sendMessageModalData, setSendMessageModalData] = useState<{
    commentId: string;
    commenterName: string;
    commenterAvatar: string | null;
    commentText: string;
  } | null>(null);

  // Granular loading states for specific UI components
  const loadingStates = useMemo(
    () => ({
      // Feed loading - only affects the conversation list
      feed:
        comments.isLoading.rootComments ||
        conversations.isLoading.conversations,

      // Chat window loading - only affects the conversation view
      chatWindow:
        comments.isLoading.commentThread ||
        conversations.isLoading.conversationMessages,

      // Interact loading - small display in bottom left of chat window
      chatInteract:
        comments.isLoading.interact || conversations.isLoading.sendMessage,

      // Mark as read loading - display in conversation header
      markAsRead:
        comments.isLoading.markAsRead || conversations.isLoading.markAsRead,

      // Send direct message loading - display in send-direct-message-modal
      sendDirectMessage: comments.isLoading.sendMessage,
    }),
    [comments.isLoading, conversations.isLoading],
  );

  // Granular error states for specific UI components
  const errorStates = useMemo(
    () => ({
      // Feed errors - only affects the conversation list
      feed: comments.error.rootComments || conversations.error.conversations,

      // Chat window errors - only affects the conversation view
      chatWindow:
        comments.error.commentThread ||
        conversations.error.conversationMessages,

      // Interact errors - small display in bottom left of chat window
      chatInteract: comments.error.interact || conversations.error.sendMessage,

      // Mark as read errors - display in conversation header
      markAsRead: comments.error.markAsRead || conversations.error.markAsRead,

      // Send direct message errors - display in send-direct-message-modal
      sendDirectMessage: comments.error.sendMessage,
    }),
    [comments.error, conversations.error],
  );

  const handleMarkAsUnread = useCallback(async () => {
    if (!selectedItemInfo.id || !selectedItemInfo.type) return;

    try {
      if (selectedItemInfo.type === "conversation") {
        await conversations.markAsRead(selectedItemInfo.id, false);
      } else if (selectedItemInfo.type === "comment") {
        await comments.markAsRead(selectedItemInfo.id, false);
      }
    } catch (error) {
      handleErrorWithCustomToast(error, "markAsUnread");
    }
  }, [selectedItemInfo, conversations, comments]);

  const selectItem = useCallback(
    async (item: UnifiedItem) => {
      let hasExistingData = false;

      if (item.type === "conversation") {
        const existingMessages =
          conversations.messagesByConversationId[item.id];
        hasExistingData =
          existingMessages && existingMessages.messages.length > 0;
      } else if (item.type === "comment") {
        const existingThread = comments.commentThreadsByRootId[item.id];
        hasExistingData = existingThread && existingThread.comments.length > 0;
      }

      // Mark as read when selecting an item (if it's currently unread)
      // Don't await - let it run in background for better UX
      if (item.display.unread) {
        if (item.type === "conversation") {
          conversations.markAsRead(item.id, true).catch((error) => {
            console.error("Failed to mark conversation as read:", error);
          });
        } else if (item.type === "comment") {
          comments.markAsRead(item.id, true).catch((error) => {
            console.error("Failed to mark comment as read:", error);
          });
        }
      }

      if (hasExistingData) {
        dispatch(setSelectedItem({ id: item.id, type: item.type }));
      } else {
        dispatch(setSelectedItem({ id: item.id, type: item.type }));

        if (item.type === "conversation") {
          await conversations.fetchConversationMessages(item.id);
        } else if (item.type === "comment") {
          await comments.fetchCommentThread(item.id);
        }
      }

      emitUpdateActiveTab({
        target: "customer",
        tab: {
          type:
            item.type === "conversation" ? "conv_messages" : "conv_comments",
          id: item.id,
        },
      });

      if (activeAgentConversationId) {
        emitUpdateActiveTab({
          target: "agent",
          tab: activeAgentConversationId,
        });
      }
    },
    [dispatch, conversations, comments, emitUpdateActiveTab, activeAgentConversationId],
  );

  const clearSelection = useCallback(() => {
    dispatch(clearSelectedItem());
  }, [dispatch]);

  // Modal handlers
  const openSendMessageModal = useCallback(
    (data: {
      commentId: string;
      commenterName: string;
      commenterAvatar: string | null;
      commentText: string;
    }) => {
      setSendMessageModalData(data);
      setIsSendMessageModalOpen(true);
    },
    [],
  );

  const closeSendMessageModal = useCallback(() => {
    setIsSendMessageModalOpen(false);
    setSendMessageModalData(null);
  }, []);

  return useMemo(
    () => ({
      // State - only what's needed for dashboard logic
      selectedItemInfo,

      // Granular loading states for specific UI components
      loadingStates,
      errorStates,

      // Modal state
      isSendMessageModalOpen,
      sendMessageModalData,

      // Actions
      selectItem,
      clearSelection,
      handleMarkAsUnread,

      // Modal handlers
      openSendMessageModal,
      closeSendMessageModal,
    }),
    [
      selectedItemInfo,
      loadingStates,
      errorStates,
      isSendMessageModalOpen,
      sendMessageModalData,
      selectItem,
      clearSelection,
      handleMarkAsUnread,
      openSendMessageModal,
      closeSendMessageModal,
    ],
  );
}
