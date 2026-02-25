import { useCallback, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSocket } from "./useSocket";
import { useComments } from "@/lib/hooks/useComments";
import { useConversations } from "@/lib/hooks/useConversations";
import {
  mapCommentEventToRootCommentItemStore,
  mapMessageEventToStore,
  mapMessageReadEventToStore,
  mapMutatedCommentToStore,
} from "@/types/mappers/socketToStore";
import { replaceOptimisticMessage } from "@/lib/store/slice/conversationsSlice";
import { confirmOptimisticComment } from "@/lib/store/slice/commentsSlice";
import type {
  CommentEvent,
  MessageReceivedEvent,
  MessageReadEvent,
} from "@types";

/**
 * Hook to subscribe to webhook_event only, isolating heavier app-specific logic from base socket lifecycle
 */
export const useWebhookEvents = (): void => {
  const { socket } = useSocket();
  const dispatch = useDispatch();
  const {
    commentThreadsByRootId,
    fetchCommentThread,
    upsertRootCommentAndComment,
  } = useComments();
  const {
    messagesByConversationId,
    fetchConversationMessages,
    upsertConversationAndMessage,
    handleMessageReadEvent,
  } = useConversations();

  /**
   * Handle comment_event - updated for new CommentSocketEventData format
   */
  const handleCommentEvent = useCallback(
    async (evt: CommentEvent) => {
      const { conversation, action } = evt.event;
      const rootId = conversation.root_comment_id;
      const threadExists = !!commentThreadsByRootId[rootId];

      // Use the new socketToStore mapping function
      const rootCommentItem = mapCommentEventToRootCommentItemStore(evt);

      if (!threadExists) {
        await fetchCommentThread(rootId);
        upsertRootCommentAndComment({ rootCommentItem });
        return;
      }

      // Map the mutated comment
      const mappedComment = mapMutatedCommentToStore(evt);

      if (["hide", "unhide", "remove"].includes(action)) {
        const optimisticAction =
          action === "remove" ? "delete" : (action as "hide" | "unhide");

        const thread = commentThreadsByRootId[rootId];
        const hasOptimisticComment =
          thread?.comment_ids_to_index[mappedComment.id] !== undefined;
        const comment = hasOptimisticComment
          ? thread.comments[thread.comment_ids_to_index[mappedComment.id]]
          : null;
        const isOptimisticPending =
          comment?.isPending && comment?.optimisticAction === optimisticAction;

        if (isOptimisticPending) {
          dispatch(
            confirmOptimisticComment({
              rootCommentId: rootId,
              commentId: mappedComment.id,
              actionType: optimisticAction,
            }),
          );

          upsertRootCommentAndComment({
            rootCommentItem,
          });

          return;
        }
      }

      upsertRootCommentAndComment({
        rootCommentItem,
        comment: { ...mappedComment, root_comment_id: rootId },
      });
    },
    [
      commentThreadsByRootId,
      fetchCommentThread,
      upsertRootCommentAndComment,
      dispatch,
    ],
  );

  /**
   * Handle message_received - new message arrived
   */
  const handleMessageReceivedEvent = useCallback(
    async (evt: MessageReceivedEvent) => {
      const conversationId = evt.event.conversation.conversation_id;
      const exists = !!messagesByConversationId[conversationId];

      // Use the new socketToStore mapping function
      const { conversationItem, message, metadata, optimisticIdForReplace } =
        mapMessageEventToStore(evt);

      if (!exists) {
        await fetchConversationMessages(conversationId);
        upsertConversationAndMessage({ conversationItem });
        return;
      }

      // Dedupe: replace optimistic bubble with real message (BE sends optimistic_id in metadata)
      if (optimisticIdForReplace) {
        dispatch(
          replaceOptimisticMessage({
            conversationId,
            optimisticMetadata: optimisticIdForReplace,
            realMessage: message,
          }),
        );
        upsertConversationAndMessage({ conversationItem });
        return;
      }

      // Normal flow for non-optimistic messages
      upsertConversationAndMessage({
        conversationItem,
        message: { conversationId, data: message },
      });
    },
    [
      messagesByConversationId,
      fetchConversationMessages,
      upsertConversationAndMessage,
      dispatch,
    ],
  );

  /**
   * Handle message_read - user read page's message
   * Updates user_seen_at in the conversation to show "Seen" indicator
   */
  const handleMessageRead = useCallback(
    (evt: MessageReadEvent) => {
      const { conversationId, userSeenAt } = mapMessageReadEventToStore(evt);
      handleMessageReadEvent(conversationId, userSeenAt);
    },
    [handleMessageReadEvent],
  );

  useEffect(() => {
    if (!socket) return;

    const onWebhookEvent = async (
      data: CommentEvent | MessageReceivedEvent | MessageReadEvent,
    ) => {
      try {
        if ((data as CommentEvent)?.type === "comment_event") {
          await handleCommentEvent(data as CommentEvent);
          return;
        }
        if ((data as MessageReceivedEvent)?.type === "message_received") {
          await handleMessageReceivedEvent(data as MessageReceivedEvent);
          return;
        }
        if ((data as MessageReadEvent)?.type === "message_read") {
          handleMessageRead(data as MessageReadEvent);
          return;
        }
      } catch (err) {
        console.error("webhook event handling error", err);
      }
    };

    socket.on("webhook_event", onWebhookEvent);

    return () => {
      socket.off("webhook_event", onWebhookEvent);
    };
  }, [socket, handleCommentEvent, handleMessageReceivedEvent, handleMessageRead]);
};
