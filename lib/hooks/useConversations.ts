import { useCallback, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { type RootState } from "../store/store";
import {
  updateConversationsPaginate,
  updateConversations,
  updateSingleConversation,
  updateConversationUserSeen,
  upsertConversationMessages,
  updateConversationMessage,
  addOptimisticMessage,
  rollbackOptimisticMessage,
} from "../store/slice/conversationsSlice";
import {
  useLazyGetConversationsQuery,
  useLazyGetConversationMessagesQuery,
  useMarkConversationAsReadMutation,
  useMarkAllMessagesSeenMutation,
  useSendMessageMutation,
} from "../store/api/messagesApiSlice";
import {
  mapConversationsResponseToStore,
  mapConversationMessagesResponseToStore,
} from "../../types/mappers/apiToStore";
import type {
  ConversationItemStore,
  ConversationMessagesStore,
  MessageStore,
} from "../../types/store";

export function useConversations() {
  const dispatch = useDispatch();
  const isFetchingNextRef = useRef(false);
  const isFetchingMessagesRef = useRef<Record<string, boolean>>({});
  const listCooldownRef = useRef<number>(0);
  const messagesCooldownRef = useRef<Record<string, number>>({});

  const {
    hasMoreConversations,
    nextConversationCursor,
    conversationLimit,
    conversations,
    conversationIdsToIndex,
    messagesByConversationId,
  } = useSelector((state: RootState) => state.conversations);

  const [
    triggerGetConversations,
    { isLoading: isLoadingConversations, error: conversationsError },
  ] = useLazyGetConversationsQuery();

  const [
    triggerGetConversationMessages,
    {
      isLoading: isLoadingConversationMessages,
      error: conversationMessagesError,
    },
  ] = useLazyGetConversationMessagesQuery();

  const [
    markConversationAsReadMutation,
    { isLoading: isLoadingMarkAsRead, error: markAsReadError },
  ] = useMarkConversationAsReadMutation();

  const [
    markAllMessagesSeenMutation,
    { isLoading: isLoadingMarkAllSeen, error: markAllSeenError },
  ] = useMarkAllMessagesSeenMutation();

  const [
    sendMessageMutation,
    { isLoading: isLoadingSendMessage, error: sendMessageError },
  ] = useSendMessageMutation();

  const fetchNextConversations = useCallback(async () => {
    try {
      if (isFetchingNextRef.current) return;
      const now = Date.now();
      if (now - listCooldownRef.current < 350) return;

      // Check if we have more data to fetch
      const isFirstLoad = conversations.length === 0;
      if (!isFirstLoad && !hasMoreConversations) return;

      isFetchingNextRef.current = true;

      const res = await triggerGetConversations({
        limit: conversationLimit,
        cursor: isFirstLoad ? undefined : nextConversationCursor ?? undefined,
      }).unwrap();

      dispatch(
        updateConversationsPaginate({
          hasMore: res.has_more,
          nextCursor: res.next_cursor,
          limit: conversationLimit,
        }),
      );

      const mapped = mapConversationsResponseToStore(res);
      dispatch(updateConversations(mapped.conversations));
      listCooldownRef.current = now;
    } catch (err) {
      console.error("fetchNextConversations error", err);
    } finally {
      isFetchingNextRef.current = false;
    }
  }, [
    hasMoreConversations,
    nextConversationCursor,
    conversationLimit,
    conversations,
    triggerGetConversations,
    dispatch,
  ]);

  const fetchConversationMessages = useCallback(
    async (conversationId: string) => {
      try {
        if (!conversationId) return;
        if (isFetchingMessagesRef.current[conversationId]) return;
        const now = Date.now();
        const last = messagesCooldownRef.current[conversationId] || 0;
        if (now - last < 350) return;

        const existing = messagesByConversationId[conversationId];

        // Check if we have more data to fetch
        const isFirstLoad = !existing;
        if (!isFirstLoad && !existing.hasMore) return;

        isFetchingMessagesRef.current[conversationId] = true;

        const res = await triggerGetConversationMessages({
          conversationId,
          limit: existing?.limit || 20,
          cursor: isFirstLoad ? undefined : existing?.nextCursor ?? undefined,
        }).unwrap();

        const mapped = mapConversationMessagesResponseToStore(res);

        const conversationMessages: ConversationMessagesStore = {
          hasMore: mapped.hasMore,
          nextCursor: mapped.nextCursor,
          limit: mapped.limit,
          messageIdsToIndex: existing?.messageIdsToIndex || {},
          messages: mapped.messages,
        };

        dispatch(
          upsertConversationMessages({ conversationId, conversationMessages }),
        );
        messagesCooldownRef.current[conversationId] = now;
      } catch (err) {
        console.error("fetchConversationMessages error", err);
      } finally {
        isFetchingMessagesRef.current[conversationId] = false;
      }
    },
    [messagesByConversationId, triggerGetConversationMessages, dispatch],
  );

  const upsertConversationAndMessage = useCallback(
    (payload: {
      conversationItem?: ConversationItemStore;
      message?: { conversationId: string; data: MessageStore };
      metadata?: string;
    }) => {
      try {
        if (payload.conversationItem) {
          dispatch(updateConversations([payload.conversationItem]));
        }
        if (payload.message) {
          const { conversationId, data: message } = payload.message;
          dispatch(updateConversationMessage({ conversationId, message }));
        }
        // TODO: Handle metadata for optimistic UX - can be used to match with pending messages
        if (payload.metadata) {
          console.log("📨 Message received with metadata:", payload.metadata);
          // Here you can implement optimistic UX logic
          // e.g., find and remove pending message with same metadata
        }
      } catch (err) {
        console.error("upsertConversationAndMessage error", err);
      }
    },
    [dispatch],
  );

  /**
   * Handle message_read socket event
   * Updates user_seen_at for the conversation
   */
  const handleMessageReadEvent = useCallback(
    (conversationId: string, userSeenAt: number | null) => {
      dispatch(updateConversationUserSeen({ conversationId, userSeenAt }));
    },
    [dispatch],
  );

  /**
   * Mark as read with combined behavior:
   * - When markAsRead = true: call mark-as-read AND mark-all-seen (user has read everything)
   * - When markAsRead = false: only call mark-as-read (user wants to mark as unread for later)
   */
  const markAsRead = useCallback(
    async (conversationId: string, markAsRead: boolean) => {
      try {
        // Always call mark-as-read to toggle the UX flag
        const response = await markConversationAsReadMutation({
          conversationId,
          markAsRead,
        }).unwrap();

        // If marking as read (true), also mark all messages as seen
        if (markAsRead && response.success) {
          try {
            await markAllMessagesSeenMutation({ conversationId }).unwrap();
          } catch (seenErr) {
            console.warn("Failed to mark all messages as seen:", seenErr);
            // Don't throw - the main operation succeeded
          }
        }

        // Update local state if mutation was successful
        if (response.success && response.conversation) {
          const conversationIndex =
            conversationIdsToIndex[response.conversation.conversation_id];

          if (
            conversationIndex !== undefined &&
            conversations[conversationIndex]
          ) {
            const updatedConversationItem = {
              ...conversations[conversationIndex],
              conversation: {
                ...conversations[conversationIndex].conversation,
                mark_as_read: response.conversation.mark_as_read,
                // If marking as read, also reset unread_count to 0
                unread_count: markAsRead
                  ? 0
                  : conversations[conversationIndex].conversation.unread_count,
              },
            };

            // Use updateSingleConversation to avoid re-sorting the list
            dispatch(updateSingleConversation(updatedConversationItem));
          }
        }
      } catch (err) {
        throw err;
      }
    },
    [
      markConversationAsReadMutation,
      markAllMessagesSeenMutation,
      conversationIdsToIndex,
      conversations,
      dispatch,
    ],
  );

  const sendMessage = useCallback(
    async (
      conversationId: string,
      message?: string,
      videoUrl?: string,
      imageUrls?: string[],
      metadata?: string,
      replyToMessageId?: string | null,
    ) => {
      // Generate unique metadata for optimistic matching
      const optimisticMetadata =
        metadata ||
        `optimistic_${Date.now()}_${Math.random()
          .toString(36)
          .substring(2, 15)}`;

      const hasText = !!message;
      const hasImage = !!imageUrls?.[0];
      const hasVideo = !!videoUrl;
      const baseTimestamp = Date.now();
      const baseId = `temp_${baseTimestamp}`;

      // If message has both text and image/video, split into separate optimistic messages
      // This matches backend behavior which sends separate messages
      if (hasText && (hasImage || hasVideo)) {
        // Create text-only optimistic message (metadata for Admin badge + BE echo for dedupe)
        const textMessage: MessageStore = {
          id: `${baseId}_text_${Math.random().toString(36).substring(2, 9)}`,
          is_echo: true,
          text: message,
          photo_url: null,
          video_url: null,
          audio_url: null,
          template_data: null,
          facebook_timestamp: baseTimestamp,
          created_at: baseTimestamp,
          updated_at: baseTimestamp,
          metadata: { sent_by: "admin" },
          reply_to_message_id: replyToMessageId ?? undefined,
          isPending: true,
          optimisticMetadata,
          optimisticTimestamp: baseTimestamp,
        };

        // Create image/video-only optimistic message
        const mediaMessage: MessageStore = {
          id: `${baseId}_media_${Math.random().toString(36).substring(2, 9)}`,
          is_echo: true,
          text: null,
          photo_url: imageUrls?.[0] || null,
          video_url: videoUrl || null,
          audio_url: null,
          template_data: null,
          facebook_timestamp: baseTimestamp + 1, // Slightly later to maintain order
          created_at: baseTimestamp + 1,
          updated_at: baseTimestamp + 1,
          metadata: { sent_by: "admin" },
          reply_to_message_id: replyToMessageId ?? undefined,
          isPending: true,
          optimisticMetadata,
          optimisticTimestamp: baseTimestamp,
        };


        // Add both optimistic messages to store
        dispatch(
          addOptimisticMessage({
            conversationId,
            message: textMessage,
          }),
        );
        dispatch(
          addOptimisticMessage({
            conversationId,
            message: mediaMessage,
          }),
        );
      } else {
        // Single optimistic message (text only, image only, or video only)
        const optimisticMessage: MessageStore = {
          id: `${baseId}_${Math.random().toString(36).substring(2, 9)}`,
          is_echo: true,
          text: message || null,
          photo_url: imageUrls?.[0] || null,
          video_url: videoUrl || null,
          audio_url: null,
          template_data: null,
          facebook_timestamp: baseTimestamp,
          created_at: baseTimestamp,
          updated_at: baseTimestamp,
          metadata: { sent_by: "admin" },
          reply_to_message_id: replyToMessageId ?? undefined,
          isPending: true,
          optimisticMetadata,
          optimisticTimestamp: baseTimestamp,
        };


        // Add optimistic message to store
        dispatch(
          addOptimisticMessage({
            conversationId,
            message: optimisticMessage,
          }),
        );
      }

      try {
        await sendMessageMutation({
          conversation_id: conversationId,
          message,
          video_url: videoUrl,
          image_urls: imageUrls,
          metadata: optimisticMetadata,
          ...(replyToMessageId ? { reply_to_message_id: replyToMessageId } : {}),
        }).unwrap();
      } catch (error) {
        dispatch(
          rollbackOptimisticMessage({
            conversationId,
            optimisticMetadata,
          }),
        );
        throw error;
      }
    },
    [sendMessageMutation, dispatch],
  );

  // Loading states for different operations
  const isLoading = useMemo(
    () => ({
      conversations: !!isLoadingConversations,
      conversationMessages: !!isLoadingConversationMessages,
      markAsRead: !!isLoadingMarkAsRead || !!isLoadingMarkAllSeen,
      sendMessage: !!isLoadingSendMessage,
    }),
    [
      isLoadingConversations,
      isLoadingConversationMessages,
      isLoadingMarkAsRead,
      isLoadingMarkAllSeen,
      isLoadingSendMessage,
    ],
  );

  // Error states for different operations
  const error = useMemo(
    () => ({
      conversations: conversationsError || null,
      conversationMessages: conversationMessagesError || null,
      markAsRead: markAsReadError || markAllSeenError || null,
      sendMessage: sendMessageError || null,
    }),
    [
      conversationsError,
      conversationMessagesError,
      markAsReadError,
      markAllSeenError,
      sendMessageError,
    ],
  );

  // Legacy loading states for backward compatibility
  const isLoadingList = isLoading.conversations;
  const isLoadingMessages = isLoading.conversationMessages;
  const isError = !!(error.conversations || error.conversationMessages);
  const lastError = error.conversations || error.conversationMessages || null;

  return useMemo(
    () => ({
      // state (cursor-based)
      hasMoreConversations,
      nextConversationCursor,
      conversationLimit,
      conversations,
      conversationIdsToIndex,
      messagesByConversationId,
      // flags - new granular loading and error states
      isLoading,
      error,
      // legacy flags for backward compatibility
      isLoadingList,
      isLoadingMessages,
      isError,
      lastError,
      // actions
      fetchNextConversations,
      fetchConversationMessages,
      upsertConversationAndMessage,
      handleMessageReadEvent,
      markAsRead,
      sendMessage,
    }),
    [
      hasMoreConversations,
      nextConversationCursor,
      conversationLimit,
      conversations,
      conversationIdsToIndex,
      messagesByConversationId,
      isLoading,
      error,
      isLoadingList,
      isLoadingMessages,
      isError,
      lastError,
      fetchNextConversations,
      fetchConversationMessages,
      upsertConversationAndMessage,
      handleMessageReadEvent,
      markAsRead,
      sendMessage,
    ],
  );
}
