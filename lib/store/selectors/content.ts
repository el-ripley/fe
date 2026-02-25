import type {
  ConversationMessagesStore,
  CommentThread,
  ConversationItemStore,
  RootCommentItemStore,
} from "@/types/store";
import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "../store";

export type SelectedContent =
  | {
      type: "conversation";
      data: ConversationMessagesStore;
      item: ConversationItemStore;
    }
  | {
      type: "comment";
      data: CommentThread;
      item: RootCommentItemStore;
    }
  | null;

// Combined selector - returns content for current selected state
export const selectSelectedContent = createSelector(
  [
    (state: RootState) => state.dashboardUI.selectedItemId,
    (state: RootState) => state.dashboardUI.selectedItemType,
    (state: RootState) => state.conversations.messagesByConversationId,
    (state: RootState) => state.conversations.conversations,
    (state: RootState) => state.comments.commentThreadsByRootId,
    (state: RootState) => state.comments.rootComments,
  ],
  (
    selectedId,
    selectedType,
    messagesByConversationId,
    conversations,
    commentThreadsByRootId,
    rootComments,
  ): SelectedContent => {
    if (!selectedId || !selectedType) return null;

    if (selectedType === "conversation") {
      const messages = messagesByConversationId[selectedId];
      if (!messages) return null;

      // Find the conversation item from conversations array
      const conversationItem = conversations.find(
        (c) => c.conversation.id === selectedId,
      );
      if (!conversationItem) return null;

      return {
        type: "conversation",
        data: messages,
        item: conversationItem,
      };
    } else if (selectedType === "comment") {
      const thread = commentThreadsByRootId[selectedId];
      if (!thread) return null;

      // Find the root comment item from rootComments array (now uses root_comment_id)
      const rootCommentItem = rootComments.find(
        (r) => r.root_comment_id === selectedId,
      );
      if (!rootCommentItem) return null;

      return {
        type: "comment",
        data: thread,
        item: rootCommentItem,
      };
    }

    return null;
  },
);

// Selector for selected item info (no detailed data)
export const selectSelectedItemInfo = createSelector(
  [
    (state: RootState) => state.dashboardUI.selectedItemId,
    (state: RootState) => state.dashboardUI.selectedItemType,
    (state: RootState) => state.dashboardUI.viewMode,
  ],
  (selectedId, selectedType, viewMode) => ({
    id: selectedId,
    type: selectedType,
    viewMode,
    isSelected: !!selectedId,
  }),
);

/**
 * Keys to use when looking up suggest-response cache/thinking/pending for the current selection.
 * For messages: [conversation_id]. For comments: [root_comment_id, conversation_id] so we match
 * both user-triggered (keyed by root_comment_id) and webhook (BE may send conversation_id UUID).
 */
export const selectSuggestResponseLookupIds = createSelector(
  [
    (state: RootState) => state.dashboardUI.selectedItemId,
    (state: RootState) => state.dashboardUI.selectedItemType,
    (state: RootState) => state.comments.rootComments,
  ],
  (selectedId, selectedType, rootComments): { conversationType: "messages" | "comments"; lookupIds: string[] } | null => {
    if (!selectedId || !selectedType) return null;
    if (selectedType === "conversation") {
      return { conversationType: "messages", lookupIds: [selectedId] };
    }
    if (selectedType === "comment") {
      const item = rootComments.find((r) => r.root_comment_id === selectedId);
      const ids = [selectedId]; // root_comment_id
      if (item?.conversation_id && item.conversation_id !== selectedId) {
        ids.push(item.conversation_id); // UUID - BE may send this in suggest_response.event
      }
      return { conversationType: "comments", lookupIds: ids };
    }
    return null;
  },
);

// Selector for search query
export const selectSearchQuery = createSelector(
  [(state: RootState) => state.dashboardUI.searchQuery],
  (searchQuery) => searchQuery,
);

// Selector for feed filter
export const selectFeedFilter = createSelector(
  [(state: RootState) => state.dashboardUI.feedFilter],
  (feedFilter) => feedFilter,
);

// Selector for draft message of current item
export const selectCurrentDraft = createSelector(
  [
    (state: RootState) => state.dashboardUI.selectedItemId,
    (state: RootState) => state.dashboardUI.draftMessages,
  ],
  (selectedId, draftMessages) => {
    if (!selectedId) return { text: "", image_urls: [], video_urls: [], isGeneratingSuggestions: false };
    return draftMessages[selectedId] || { text: "", image_urls: [], video_urls: [], isGeneratingSuggestions: false };
  },
);

// Selector for pagination of selected conversation messages (cursor-based)
export const selectSelectedMessagesPagination = createSelector(
  [
    (state: RootState) => state.dashboardUI.selectedItemId,
    (state: RootState) => state.dashboardUI.selectedItemType,
    (state: RootState) => state.conversations.messagesByConversationId,
  ],
  (selectedId, selectedType, messagesByConversationId) => {
    if (!selectedId || selectedType !== "conversation") {
      return { hasMore: false, isLoading: false };
    }

    const messages = messagesByConversationId[selectedId];
    if (!messages) {
      return { hasMore: true, isLoading: false }; // No messages loaded yet, assume there's more
    }

    return { hasMore: messages.hasMore, isLoading: false }; // TODO: Add loading state from API
  },
);

// Selector for conversation fingerprint (lastMessageId or lastCommentId) - for skipped suggest cache
export const selectConversationFingerprint = createSelector(
  [
    (state: RootState) => state.dashboardUI.selectedItemId,
    (state: RootState) => state.dashboardUI.selectedItemType,
    (state: RootState) => state.conversations.conversations,
    (state: RootState) => state.conversations.messagesByConversationId,
    (state: RootState) => state.comments.rootComments,
    (state: RootState) => state.comments.commentThreadsByRootId,
  ],
  (
    selectedId,
    selectedType,
    conversations,
    messagesByConversationId,
    rootComments,
    commentThreadsByRootId,
  ): string | null => {
    if (!selectedId || !selectedType) return null;
    if (selectedType === "conversation") {
      // Prefer last message from loaded thread; fallback to latest_message from list
      const messages = messagesByConversationId[selectedId];
      if (messages?.messages?.length) {
        const last = messages.messages[messages.messages.length - 1];
        return last?.id ?? null;
      }
      const item = conversations.find((c) => c.conversation.id === selectedId);
      return item?.latest_message?.id ?? null;
    }
    if (selectedType === "comment") {
      // Prefer last comment from loaded thread; fallback to latest_comment from list
      const thread = commentThreadsByRootId[selectedId];
      if (thread?.comments?.length) {
        const sorted = [...thread.comments].sort(
          (a, b) => (b.facebook_created_time ?? 0) - (a.facebook_created_time ?? 0),
        );
        return sorted[0]?.id ?? null;
      }
      const item = rootComments.find((r) => r.root_comment_id === selectedId);
      return item?.latest_comment?.id ?? null;
    }
    return null;
  },
);

// Selector for selected comment for reply
export const selectSelectedCommentForReply = createSelector(
  [
    (state: RootState) => state.dashboardUI.selectedItemId,
    (state: RootState) => state.dashboardUI.selectedCommentIdForReply,
  ],
  (selectedId, selectedCommentIdForReply) => {
    if (!selectedId) return null;
    return selectedCommentIdForReply[selectedId] || null;
  },
);
