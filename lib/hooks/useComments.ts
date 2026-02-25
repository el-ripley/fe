import { useCallback, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { type RootState } from "../store/store";
import {
  updateRootCommentsPaginate,
  updateRootComments,
  updateSingleRootComment,
  cacheCommentThread,
  updateCommentThreadPagination,
  updateComment,
  updateCommentOptimistic,
  rollbackOptimisticComment,
  addOptimisticReplyComment,
} from "../store/slice/commentsSlice";
import {
  useLazyGetRootCommentsQuery,
  useLazyGetCommentThreadQuery,
  useMarkCommentAsReadMutation,
  useMarkAllCommentsSeenMutation,
  useInteractWithCommentMutation,
  useSendMessageToCommenterMutation,
} from "../store/api/commentsApiSlice";
import {
  mapRootCommentsResponseToStore,
  mapCommentThreadResponseToStore,
  mapApiCommentToStore,
} from "../../types/mappers/apiToStore";
import type { RootCommentItemStore, CommentStore } from "../../types/store";

interface CachedState {
  hasMoreRootComments: boolean;
  nextRootCommentCursor: string | null;
  rootCommentLimit: number;
  rootComments: RootCommentItemStore[];
}

export function useComments() {
  const dispatch = useDispatch();
  const isFetchingNextRef = useRef(false);
  const isFetchingThreadRef = useRef<Record<string, boolean>>({});

  const {
    hasMoreRootComments,
    nextRootCommentCursor,
    rootCommentLimit,
    rootComments,
    rootCommentIdsToIndex,
    commentThreadsByRootId,
  } = useSelector((state: RootState) => state.comments);

  const stateRef = useRef<CachedState>({
    hasMoreRootComments: true,
    nextRootCommentCursor: null,
    rootCommentLimit: 20,
    rootComments: [],
  });

  stateRef.current = {
    hasMoreRootComments,
    nextRootCommentCursor,
    rootCommentLimit,
    rootComments,
  };

  const [
    triggerGetRootComments,
    { isLoading: isLoadingRootComments, error: rootCommentsError },
  ] = useLazyGetRootCommentsQuery();

  const [
    triggerGetThread,
    { isLoading: isLoadingCommentThread, error: commentThreadError },
  ] = useLazyGetCommentThreadQuery();

  const [
    markCommentAsReadMutation,
    { isLoading: isLoadingMarkAsRead, error: markAsReadError },
  ] = useMarkCommentAsReadMutation();

  const [
    markAllCommentsSeenMutation,
    { isLoading: isLoadingMarkAllSeen, error: markAllSeenError },
  ] = useMarkAllCommentsSeenMutation();

  const [
    interactWithCommentMutation,
    { isLoading: isLoadingInteract, error: interactError },
  ] = useInteractWithCommentMutation();

  const [
    sendMessageToCommenterMutation,
    { isLoading: isLoadingSendMessage, error: sendMessageError },
  ] = useSendMessageToCommenterMutation();

  const fetchNextRootComments = useCallback(async () => {
    try {
      if (isFetchingNextRef.current) return;

      const {
        hasMoreRootComments,
        nextRootCommentCursor,
        rootCommentLimit,
        rootComments,
      } = stateRef.current;

      // Check if we have more data to fetch
      const isFirstLoad = rootComments.length === 0;
      if (!isFirstLoad && !hasMoreRootComments) return;

      isFetchingNextRef.current = true;

      const res = await triggerGetRootComments({
        limit: rootCommentLimit,
        cursor: isFirstLoad ? undefined : nextRootCommentCursor ?? undefined,
      }).unwrap();

      dispatch(
        updateRootCommentsPaginate({
          hasMore: res.has_more,
          nextCursor: res.next_cursor,
          limit: rootCommentLimit,
        }),
      );

      const mapped = mapRootCommentsResponseToStore(res);
      dispatch(updateRootComments(mapped.rootComments));
    } catch (err) {
      console.error("fetchNextRootComments error", err);
    } finally {
      isFetchingNextRef.current = false;
    }
  }, [triggerGetRootComments, dispatch]);

  const fetchCommentThread = useCallback(
    async (rootCommentId: string, loadMore = false) => {
      try {
        if (isFetchingThreadRef.current[rootCommentId]) return;

        const existingThread = commentThreadsByRootId[rootCommentId];

        // If loading more and no more data, return
        if (loadMore && existingThread && !existingThread.hasMore) return;

        // If not loading more and thread already exists, return (use cached)
        if (!loadMore && existingThread) return;

        isFetchingThreadRef.current[rootCommentId] = true;

        const res = await triggerGetThread({
          rootCommentId,
          limit: 50,
          cursor: loadMore ? existingThread?.nextCursor ?? undefined : undefined,
        }).unwrap();

        if (loadMore && existingThread) {
          // Append to existing thread
          const newComments = res.comments.map(mapApiCommentToStore);
          dispatch(
            updateCommentThreadPagination({
              rootCommentId,
              hasMore: res.has_more,
              nextCursor: res.next_cursor,
              newComments,
            }),
          );
        } else {
          // Create new thread cache
          const thread = mapCommentThreadResponseToStore(res);
          dispatch(cacheCommentThread({ rootCommentId, thread }));
        }
      } catch (err) {
        console.error("fetchCommentThread error", err);
      } finally {
        isFetchingThreadRef.current[rootCommentId] = false;
      }
    },
    [dispatch, triggerGetThread, commentThreadsByRootId],
  );

  const upsertRootCommentAndComment = useCallback(
    (payload: {
      rootCommentItem?: RootCommentItemStore;
      comment?: CommentStore & { root_comment_id: string };
    }) => {
      try {
        if (payload.rootCommentItem) {
          dispatch(updateRootComments([payload.rootCommentItem]));
        }
        if (payload.comment) {
          const { root_comment_id } = payload.comment;
          dispatch(
            updateComment({
              rootCommentId: root_comment_id,
              comment: payload.comment,
            }),
          );
        }
      } catch (err) {
        console.error("upsertRootCommentAndComment error", err);
      }
    },
    [dispatch],
  );

  /**
   * Mark as read with combined behavior:
   * - When markAsRead = true: call mark-as-read AND mark-all-seen (user has read everything)
   * - When markAsRead = false: only call mark-as-read (user wants to mark as unread for later)
   */
  const markAsRead = useCallback(
    async (rootCommentId: string, markAsRead: boolean) => {
      try {
        // Always call mark-as-read to toggle the UX flag
        const response = await markCommentAsReadMutation({
          rootCommentId,
          markAsRead,
        }).unwrap();

        // If marking as read (true), also mark all comments as seen
        if (markAsRead && response.success) {
          try {
            await markAllCommentsSeenMutation({ rootCommentId }).unwrap();
          } catch (seenErr) {
            console.warn("Failed to mark all comments as seen:", seenErr);
            // Don't throw - the main operation succeeded
          }
        }

        // Only update local state if mutation was successful
        if (response.success) {
          const commentIndex = rootCommentIdsToIndex[response.comment_id];
          if (commentIndex !== undefined && rootComments[commentIndex]) {
            const updatedCommentItem: RootCommentItemStore = {
              ...rootComments[commentIndex],
              mark_as_read: response.mark_as_read,
              // If marking as read, also reset unread_count to 0
              unread_count: markAsRead
                ? 0
                : rootComments[commentIndex].unread_count,
            };
            // Use updateSingleRootComment to avoid rebuilding the entire list
            dispatch(updateSingleRootComment(updatedCommentItem));
          }
        }
      } catch (err) {
        console.error("markAsRead error", err);
        throw err;
      }
    },
    [
      markCommentAsReadMutation,
      markAllCommentsSeenMutation,
      rootCommentIdsToIndex,
      rootComments,
      dispatch,
    ],
  );

  const replyToComment = useCallback(
    async (
      commentId: string,
      message: string,
      attachmentUrl?: string,
      rootCommentId?: string,
    ) => {
      try {
        const response = await interactWithCommentMutation({
          comment_id: commentId,
          action: "reply",
          message,
          attachment_url: attachmentUrl,
        }).unwrap();

        const newCommentId = response.new_comment_id;
        if (newCommentId && rootCommentId) {
          const thread = commentThreadsByRootId[rootCommentId];
          if (thread) {
            const now = Math.floor(Date.now() / 1000);
            const optimisticComment: CommentStore = {
              id: newCommentId,
              parent_comment_id: commentId,
              root_comment_id: rootCommentId,
              message,
              photo_url: attachmentUrl && /\.(jpe?g|png|gif|webp)/i.test(attachmentUrl) ? attachmentUrl : null,
              video_url: attachmentUrl && !/\.(jpe?g|png|gif|webp)/i.test(attachmentUrl) ? attachmentUrl : null,
              facebook_created_time: null,
              like_count: 0,
              reply_count: 0,
              reactions_fetched_at: null,
              is_hidden: false,
              page_seen_at: null,
              deleted_at: null,
              created_at: now,
              updated_at: now,
              is_from_page: true,
              author_kind: "page",
              fpsu_id: null,
              fpsu_name: null,
              fpsu_profile_pic: null,
              metadata: { sent_by: "admin" },
              isPending: true,
            };
            dispatch(
              addOptimisticReplyComment({
                rootCommentId,
                comment: optimisticComment,
              }),
            );
          }
        }
      } catch (err) {
        throw err;
      }
    },
    [interactWithCommentMutation, commentThreadsByRootId, dispatch],
  );

  const interactWithComment = useCallback(
    async (
      commentId: string,
      action: "hide" | "unhide" | "delete",
      rootCommentId?: string,
    ) => {
      // Only optimistic for hide/unhide/delete (NOT reply)
      const isOptimisticAction = ["hide", "unhide", "delete"].includes(action);

      if (isOptimisticAction && rootCommentId) {
        // Find the comment in the thread to get its current state
        const thread = commentThreadsByRootId[rootCommentId];
        if (thread) {
          const commentIndex = thread.comment_ids_to_index[commentId];
          if (commentIndex !== undefined) {
            const originalComment = thread.comments[commentIndex];

            // Create optimistic update
            const optimisticUpdate: Partial<CommentStore> = {
              isPending: true,
              optimisticAction: action,
              optimisticTimestamp: Date.now(),
              optimisticPreviousState: { ...originalComment },
            };

            // Apply state changes based on action
            if (action === "hide") {
              optimisticUpdate.is_hidden = true;
            } else if (action === "unhide") {
              optimisticUpdate.is_hidden = false;
            } else if (action === "delete") {
              optimisticUpdate.deleted_at = new Date().toISOString();
            }

            // Dispatch optimistic update
            dispatch(
              updateCommentOptimistic({
                rootCommentId,
                commentId,
                optimisticUpdate,
                originalState: originalComment,
              }),
            );

            try {
              // Call API
              const response = await interactWithCommentMutation({
                comment_id: commentId,
                action,
              }).unwrap();

              // Check if the operation was successful
              if (!response.success) {
                // Rollback on failure
                dispatch(
                  rollbackOptimisticComment({
                    rootCommentId,
                    commentId,
                  }),
                );
                throw new Error(
                  response.message || `Failed to ${action} comment`,
                );
              }

              return response;
            } catch (err) {
              // Immediate rollback on API error
              dispatch(
                rollbackOptimisticComment({
                  rootCommentId,
                  commentId,
                }),
              );
              throw err;
            }
          }
        }
      }

      // Non-optimistic path (for reply or when no rootCommentId)
      try {
        const response = await interactWithCommentMutation({
          comment_id: commentId,
          action,
        }).unwrap();

        // Check if the operation was successful
        if (!response.success) {
          throw new Error(response.message || `Failed to ${action} comment`);
        }

        return response;
      } catch (err) {
        throw err;
      }
    },
    [interactWithCommentMutation, commentThreadsByRootId, dispatch],
  );

  const sendDirectMessage = useCallback(
    async (commentId: string, message: string) => {
      try {
        const response = await sendMessageToCommenterMutation({
          comment_id: commentId,
          message,
        }).unwrap();

        // Check if the operation was successful
        if (!response.success) {
          throw new Error(response.message || "Failed to send direct message");
        }

        return response;
      } catch (err) {
        console.error("sendDirectMessage error", err);
        throw err;
      }
    },
    [sendMessageToCommenterMutation],
  );

  // Loading states for different operations
  const isLoading = useMemo(
    () => ({
      rootComments: !!isLoadingRootComments,
      commentThread: !!isLoadingCommentThread,
      markAsRead: !!isLoadingMarkAsRead || !!isLoadingMarkAllSeen,
      interact: !!isLoadingInteract,
      sendMessage: !!isLoadingSendMessage,
    }),
    [
      isLoadingRootComments,
      isLoadingCommentThread,
      isLoadingMarkAsRead,
      isLoadingMarkAllSeen,
      isLoadingInteract,
      isLoadingSendMessage,
    ],
  );

  // Error states for different operations
  const error = useMemo(
    () => ({
      rootComments: rootCommentsError || null,
      commentThread: commentThreadError || null,
      markAsRead: markAsReadError || markAllSeenError || null,
      interact: interactError || null,
      sendMessage: sendMessageError || null,
    }),
    [
      rootCommentsError,
      commentThreadError,
      markAsReadError,
      markAllSeenError,
      interactError,
      sendMessageError,
    ],
  );

  // Legacy loading states for backward compatibility
  const isLoadingList = isLoading.rootComments;
  const isLoadingThread = isLoading.commentThread;
  const isError = !!(error.rootComments || error.commentThread);
  const lastError = error.rootComments || error.commentThread || null;

  return useMemo(
    () => ({
      // state (cursor-based)
      hasMoreRootComments,
      nextRootCommentCursor,
      rootCommentLimit,
      rootComments,
      rootCommentIdsToIndex,
      commentThreadsByRootId,
      // flags - new granular loading and error states
      isLoading,
      error,
      // legacy flags for backward compatibility
      isLoadingList,
      isLoadingThread,
      isError,
      lastError,
      // actions
      fetchNextRootComments,
      fetchCommentThread,
      upsertRootCommentAndComment,
      markAsRead,
      replyToComment,
      interactWithComment,
      sendDirectMessage,
    }),
    [
      hasMoreRootComments,
      nextRootCommentCursor,
      rootCommentLimit,
      rootComments,
      rootCommentIdsToIndex,
      commentThreadsByRootId,
      isLoading,
      error,
      isLoadingList,
      isLoadingThread,
      isError,
      lastError,
      fetchNextRootComments,
      fetchCommentThread,
      upsertRootCommentAndComment,
      markAsRead,
      replyToComment,
      interactWithComment,
      sendDirectMessage,
    ],
  );
}
