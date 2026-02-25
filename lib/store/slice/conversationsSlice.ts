import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type {
  ConversationsState,
  ConversationItemStore,
  MessageStore,
  ConversationMessagesStore,
} from "@/types/store";

// Normalize message time to milliseconds for consistent sorting
const getMessageTimeMs = (msg: MessageStore): number => {
  const ts = msg.facebook_timestamp ?? msg.created_at ?? 0;
  return ts < 1000000000000 ? ts * 1000 : ts; // convert seconds to ms if needed
};

const initialState: ConversationsState = {
  hasMoreConversations: true,
  nextConversationCursor: null,
  conversationLimit: 20,
  conversationIdsToIndex: {},
  conversations: [],
  messagesByConversationId: {},
};

const conversationsSlice = createSlice({
  name: "conversations",
  initialState,
  reducers: {
    /**
     * Updates conversations pagination info (cursor-based)
     */
    updateConversationsPaginate: (
      state,
      action: PayloadAction<{
        hasMore: boolean;
        nextCursor: string | null;
        limit?: number;
      }>,
    ) => {
      const { hasMore, nextCursor, limit } = action.payload;

      state.hasMoreConversations = hasMore;
      state.nextConversationCursor = nextCursor;

      if (limit !== undefined) state.conversationLimit = limit;
    },

    /**
     * Updates conversations directly from ConversationItemStore array
     * Handles deduplication - updates existing or adds new conversations
     */
    updateConversations: (
      state,
      action: PayloadAction<ConversationItemStore[]>,
    ) => {
      const newConversations = action.payload;

      newConversations.forEach((newConversation) => {
        const existingIndex =
          state.conversationIdsToIndex[newConversation.conversation.id];

        if (existingIndex !== undefined) {
          // Update existing conversation, preserving user_seen_at if not provided
          const existing = state.conversations[existingIndex];
          state.conversations[existingIndex] = {
            ...newConversation,
            conversation: {
              ...newConversation.conversation,
              user_seen_at:
                newConversation.conversation.user_seen_at ??
                existing.conversation.user_seen_at,
            },
          };
        } else {
          // Add new conversation at the beginning
          state.conversations.unshift(newConversation);
        }
      });

      // Sort by latest message timestamp (most recent first)
      state.conversations.sort((a, b) => {
        const aTime = a.latest_message
          ? getMessageTimeMs(a.latest_message)
          : 0;
        const bTime = b.latest_message
          ? getMessageTimeMs(b.latest_message)
          : 0;
        return bTime - aTime;
      });

      // Rebuild the index
      state.conversationIdsToIndex = {};
      state.conversations.forEach(
        (conv: ConversationItemStore, index: number) => {
          state.conversationIdsToIndex[conv.conversation.id] = index;
        },
      );
    },

    /**
     * Updates a single conversation without re-sorting the list
     * Use this for updates that don't affect the sort order (like mark_as_read)
     */
    updateSingleConversation: (
      state,
      action: PayloadAction<ConversationItemStore>,
    ) => {
      const updatedConversation = action.payload;
      const existingIndex =
        state.conversationIdsToIndex[updatedConversation.conversation.id];

      if (existingIndex !== undefined) {
        // Update existing conversation without re-sorting
        state.conversations[existingIndex] = updatedConversation;
      }
    },

    /**
     * Updates user_seen_at for a conversation when message_read event is received
     */
    updateConversationUserSeen: (
      state,
      action: PayloadAction<{
        conversationId: string;
        userSeenAt: number | null;
      }>,
    ) => {
      const { conversationId, userSeenAt } = action.payload;
      const existingIndex = state.conversationIdsToIndex[conversationId];

      if (existingIndex !== undefined) {
        state.conversations[existingIndex].conversation.user_seen_at =
          userSeenAt;
      }
    },

    /**
     * Upserts ConversationMessagesStore for a specific conversation
     * Handles nested pagination and message deduplication
     */
    upsertConversationMessages: (
      state,
      action: PayloadAction<{
        conversationId: string;
        conversationMessages: ConversationMessagesStore;
      }>,
    ) => {
      const { conversationId, conversationMessages } = action.payload;

      // If conversation messages don't exist, insert directly (keep chronological)
      if (!state.messagesByConversationId[conversationId]) {
        const sorted = [...conversationMessages.messages].sort(
          (a, b) => getMessageTimeMs(a) - getMessageTimeMs(b),
        );

        const messageIdsToIndex: Record<string, number> = {};
        sorted.forEach((msg: MessageStore, index: number) => {
          messageIdsToIndex[msg.id] = index;
        });

        state.messagesByConversationId[conversationId] = {
          ...conversationMessages,
          messages: sorted,
          messageIdsToIndex,
        };
        return;
      }

      const existing = state.messagesByConversationId[conversationId];

      // Update pagination info
      existing.hasMore = conversationMessages.hasMore;
      existing.nextCursor = conversationMessages.nextCursor;
      existing.limit = conversationMessages.limit;

      // Process new messages with deduplication
      conversationMessages.messages.forEach((newMessage) => {
        const existingIndex = existing.messageIdsToIndex[newMessage.id];

        if (existingIndex !== undefined) {
          // Update existing message
          existing.messages[existingIndex] = newMessage;
        } else {
          // Add new message
          existing.messages.push(newMessage);
        }
      });

      // Sort by timestamp (oldest first)
      existing.messages.sort(
        (a, b) => getMessageTimeMs(a) - getMessageTimeMs(b),
      );

      // Rebuild index
      existing.messageIdsToIndex = {};
      existing.messages.forEach((msg: MessageStore, index: number) => {
        existing.messageIdsToIndex[msg.id] = index;
      });
    },

    /**
     * Updates a single message in conversation messages
     * Adds new message to the beginning of the list
     * Throws error if conversation messages don't exist
     */
    updateConversationMessage: (
      state,
      action: PayloadAction<{
        conversationId: string;
        message: MessageStore;
      }>,
    ) => {
      const { conversationId, message } = action.payload;

      // Check if conversation messages exist
      if (!state.messagesByConversationId[conversationId]) {
        throw new Error(
          `Conversation messages for conversationId "${conversationId}" do not exist. Please call getConversationMessages and upsertConversationMessages first.`,
        );
      }

      const conversationMessages =
        state.messagesByConversationId[conversationId];

      // Check if message already exists
      const existingIndex = conversationMessages.messageIdsToIndex[message.id];

      if (existingIndex !== undefined) {
        // Update existing message
        conversationMessages.messages[existingIndex] = message;
      } else {
        // Add new message to the end (chronological)
        conversationMessages.messages.push(message);
      }

      // Keep chronological order (oldest -> newest)
      conversationMessages.messages.sort(
        (a, b) => getMessageTimeMs(a) - getMessageTimeMs(b),
      );

      // Rebuild index
      conversationMessages.messageIdsToIndex = {};
      conversationMessages.messages.forEach(
        (msg: MessageStore, index: number) => {
          conversationMessages.messageIdsToIndex[msg.id] = index;
        },
      );
    },

    /**
     * Clears messages cache for a specific conversation
     */
    clearConversationMessages: (state, action: PayloadAction<string>) => {
      const conversationId = action.payload;
      delete state.messagesByConversationId[conversationId];
    },

    /**
     * Clears all cached data
     */
    clearAllCache: (state) => {
      state.hasMoreConversations = true;
      state.nextConversationCursor = null;
      state.conversationIdsToIndex = {};
      state.conversations = [];
      state.messagesByConversationId = {};
    },

    /**
     * Refreshes conversations data (clears and resets pagination)
     * Use this when you want to fetch fresh data from the API
     */
    refreshConversations: (state) => {
      state.hasMoreConversations = true;
      state.nextConversationCursor = null;
      state.conversationIdsToIndex = {};
      state.conversations = [];
    },

    /**
     * Adds an optimistic message to conversation messages
     * Use this when sending a message before server confirmation
     */
    addOptimisticMessage: (
      state,
      action: PayloadAction<{
        conversationId: string;
        message: MessageStore;
      }>,
    ) => {
      const { conversationId, message } = action.payload;

      if (!state.messagesByConversationId[conversationId]) {
        return; // Can't add optimistic message if conversation doesn't exist
      }

      const conversationMessages =
        state.messagesByConversationId[conversationId];

      // Ensure optimistic message has timestamp greater than the last message
      // This prevents it from being sorted to the top
      let messageToAdd = message;
      if (conversationMessages.messages.length > 0) {
        const lastMessage = conversationMessages.messages[conversationMessages.messages.length - 1];
        const lastMessageTime = getMessageTimeMs(lastMessage);
        const currentMessageTime = getMessageTimeMs(message);
        
        // If optimistic message timestamp is not greater than last message, adjust it
        if (currentMessageTime <= lastMessageTime) {
          // Set timestamp to be at least 1ms after the last message
          const adjustedTimestamp = lastMessageTime + 1;
          messageToAdd = {
            ...message,
            facebook_timestamp: adjustedTimestamp,
            created_at: adjustedTimestamp,
            updated_at: adjustedTimestamp,
            ...(message.optimisticTimestamp && {
              optimisticTimestamp: adjustedTimestamp,
            }),
          };
        }
      }

      // Add optimistic message at the end to keep chronological order
      conversationMessages.messages.push(messageToAdd);

      // Sort to ensure proper order (optimistic message should now be at the end)
      conversationMessages.messages.sort(
        (a, b) => getMessageTimeMs(a) - getMessageTimeMs(b),
      );

      // Rebuild index
      conversationMessages.messageIdsToIndex = {};
      conversationMessages.messages.forEach(
        (msg: MessageStore, index: number) => {
          conversationMessages.messageIdsToIndex[msg.id] = index;
        },
      );
    },

    /**
     * Replaces an optimistic message with the real message from server
     * Matches by optimisticMetadata field
     */
    replaceOptimisticMessage: (
      state,
      action: PayloadAction<{
        conversationId: string;
        optimisticMetadata: string;
        realMessage: MessageStore;
      }>,
    ) => {
      const { conversationId, optimisticMetadata, realMessage } =
        action.payload;

      if (!state.messagesByConversationId[conversationId]) {
        return;
      }

      const conversationMessages =
        state.messagesByConversationId[conversationId];

      // Find optimistic message by metadata
      const optimisticIndex = conversationMessages.messages.findIndex(
        (msg) => msg.optimisticMetadata === optimisticMetadata,
      );


      if (optimisticIndex !== -1) {
        // Replace optimistic message with real one
        // Since we now split messages with both text and image into separate optimistic messages,
        // we can directly replace without merging
        const replacedMessage: MessageStore = {
          ...realMessage,
          // Clear optimistic flags since message is now confirmed
          isPending: false,
          optimisticMetadata: undefined,
          optimisticTimestamp: undefined,
        };
        
        conversationMessages.messages[optimisticIndex] = replacedMessage;

        // Keep chronological order after replacement
        conversationMessages.messages.sort(
          (a, b) => getMessageTimeMs(a) - getMessageTimeMs(b),
        );

        // Rebuild index
        conversationMessages.messageIdsToIndex = {};
        conversationMessages.messages.forEach(
          (msg: MessageStore, index: number) => {
            conversationMessages.messageIdsToIndex[msg.id] = index;
          },
        );
      } else {
        // Optimistic message not found - might have been already replaced or doesn't exist
        // Check if message with same ID already exists
        const existingMessageIndex = conversationMessages.messageIdsToIndex[realMessage.id];
        
        if (existingMessageIndex !== undefined) {
          // Message already exists, update it and clear optimistic flags
          const updatedMessage: MessageStore = {
            ...conversationMessages.messages[existingMessageIndex],
            ...realMessage,
            // Clear optimistic flags
            isPending: false,
            optimisticMetadata: undefined,
            optimisticTimestamp: undefined,
          };
          
          conversationMessages.messages[existingMessageIndex] = updatedMessage;

          // Rebuild index (ID might have changed)
          conversationMessages.messageIdsToIndex = {};
          conversationMessages.messages.forEach(
            (msg: MessageStore, index: number) => {
              conversationMessages.messageIdsToIndex[msg.id] = index;
            },
          );
        } else {
          // Add as new message if we can't find it anywhere
          const newMessage: MessageStore = {
            ...realMessage,
            isPending: false,
            optimisticMetadata: undefined,
            optimisticTimestamp: undefined,
          };
          conversationMessages.messages.push(newMessage);
          conversationMessages.messages.sort(
            (a, b) => getMessageTimeMs(a) - getMessageTimeMs(b),
          );
          conversationMessages.messageIdsToIndex = {};
          conversationMessages.messages.forEach(
            (msg: MessageStore, index: number) => {
              conversationMessages.messageIdsToIndex[msg.id] = index;
            },
          );
        }
      }
    },

    /**
     * Rolls back optimistic messages (removes all with matching metadata)
     * Use this when message sending fails or times out
     * Note: Can remove multiple messages if message was split (text + image)
     */
    rollbackOptimisticMessage: (
      state,
      action: PayloadAction<{
        conversationId: string;
        optimisticMetadata: string;
      }>,
    ) => {
      const { conversationId, optimisticMetadata } = action.payload;

      if (!state.messagesByConversationId[conversationId]) {
        return;
      }

      const conversationMessages =
        state.messagesByConversationId[conversationId];

      // Remove all optimistic messages with matching metadata
      // (in case message was split into text + image)
      const initialLength = conversationMessages.messages.length;
      conversationMessages.messages = conversationMessages.messages.filter(
        (msg) => msg.optimisticMetadata !== optimisticMetadata,
      );

      // Only rebuild index if messages were actually removed
      if (conversationMessages.messages.length !== initialLength) {
        conversationMessages.messageIdsToIndex = {};
        conversationMessages.messages.forEach(
          (msg: MessageStore, index: number) => {
            conversationMessages.messageIdsToIndex[msg.id] = index;
          },
        );
      }
    },
  },
});

export const {
  updateConversationsPaginate,
  updateConversations,
  updateSingleConversation,
  updateConversationUserSeen,
  upsertConversationMessages,
  updateConversationMessage,
  clearConversationMessages,
  clearAllCache,
  refreshConversations,
  addOptimisticMessage,
  replaceOptimisticMessage,
  rollbackOptimisticMessage,
} = conversationsSlice.actions;

export default conversationsSlice.reducer;
