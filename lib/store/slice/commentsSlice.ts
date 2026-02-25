import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type {
  CommentsState,
  RootCommentItemStore as RootCommentItem,
  CommentStore as Comment,
  CommentThread,
} from "@/types";

// Initial state
const initialState: CommentsState = {
  hasMoreRootComments: true,
  nextRootCommentCursor: null,
  rootCommentLimit: 20,
  rootCommentIdsToIndex: {},
  rootComments: [],
  commentThreadsByRootId: {},
};

const commentsSlice = createSlice({
  name: "unifiedComments",
  initialState,
  reducers: {
    // ====== ROOT COMMENTS ACTIONS ======

    // Update root comments pagination info (cursor-based)
    updateRootCommentsPaginate: (
      state,
      action: PayloadAction<{
        hasMore: boolean;
        nextCursor: string | null;
        limit?: number;
      }>,
    ) => {
      const { hasMore, nextCursor, limit } = action.payload;

      state.hasMoreRootComments = hasMore;
      state.nextRootCommentCursor = nextCursor;

      if (limit !== undefined) state.rootCommentLimit = limit;
    },

    // Update root comments - takes list of RootCommentItemStore and handles insert/update logic
    updateRootComments: (state, action: PayloadAction<RootCommentItem[]>) => {
      const newItems = action.payload;

      newItems.forEach((newItem) => {
        const existingIndex =
          state.rootCommentIdsToIndex[newItem.root_comment_id];

        if (existingIndex !== undefined) {
          // Update existing item
          state.rootComments[existingIndex] = newItem;
        } else {
          // Insert new item at the beginning
          state.rootComments.unshift(newItem);
        }
      });

      // Sort by latest activity (using latest_comment time if available, else root_comment time)
      state.rootComments.sort((a, b) => {
        const aTime =
          a.latest_comment?.facebook_created_time ??
          a.root_comment.facebook_created_time ??
          0;
        const bTime =
          b.latest_comment?.facebook_created_time ??
          b.root_comment.facebook_created_time ??
          0;
        return aTime - bTime; // oldest -> newest
      });

      // Rebuild rootCommentIdsToIndex
      state.rootCommentIdsToIndex = {};
      state.rootComments.forEach((item, index) => {
        state.rootCommentIdsToIndex[item.root_comment_id] = index;
      });
    },

    // Updates a single root comment without rebuilding the entire list
    // Use this for updates that don't affect the sort order (like mark_as_read)
    updateSingleRootComment: (
      state,
      action: PayloadAction<RootCommentItem>,
    ) => {
      const updatedItem = action.payload;
      const existingIndex =
        state.rootCommentIdsToIndex[updatedItem.root_comment_id];

      if (existingIndex !== undefined) {
        // Update existing item without rebuilding index
        state.rootComments[existingIndex] = updatedItem;
      }
    },

    // ====== COMMENT THREAD ACTIONS ======

    // Cache comment thread - takes CommentThread directly
    cacheCommentThread: (
      state,
      action: PayloadAction<{
        rootCommentId: string;
        thread: CommentThread;
      }>,
    ) => {
      const { rootCommentId, thread } = action.payload;

      state.commentThreadsByRootId[rootCommentId] = thread;
    },

    // Update comment thread pagination (for loading more comments)
    updateCommentThreadPagination: (
      state,
      action: PayloadAction<{
        rootCommentId: string;
        hasMore: boolean;
        nextCursor: string | null;
        newComments: Comment[];
      }>,
    ) => {
      const { rootCommentId, hasMore, nextCursor, newComments } = action.payload;

      const thread = state.commentThreadsByRootId[rootCommentId];
      if (!thread) return;

      thread.hasMore = hasMore;
      thread.nextCursor = nextCursor;

      // Add new comments with deduplication
      newComments.forEach((newComment) => {
        const existingIndex = thread.comment_ids_to_index[newComment.id];
        if (existingIndex !== undefined) {
          thread.comments[existingIndex] = newComment;
        } else {
          thread.comments.push(newComment);
        }
      });

      // Keep chronological order (oldest -> newest) by facebook_created_time fallback to created_at
      thread.comments.sort((a, b) => {
        const aTime = a.facebook_created_time ?? a.created_at ?? 0;
        const bTime = b.facebook_created_time ?? b.created_at ?? 0;
        return aTime - bTime;
      });

      // Rebuild index after sorting
      thread.comment_ids_to_index = {};
      thread.comments.forEach((c, idx) => {
        thread.comment_ids_to_index[c.id] = idx;
      });
    },

    // Update comment in thread
    updateComment: (
      state,
      action: PayloadAction<{
        rootCommentId: string;
        comment: Comment;
      }>,
    ) => {
      const { rootCommentId, comment } = action.payload;

      const thread = state.commentThreadsByRootId[rootCommentId];
      if (!thread) return;

      const commentIndex = thread.comment_ids_to_index[comment.id];
      if (commentIndex !== undefined) {
        // Update existing comment
        thread.comments[commentIndex] = comment;
      } else {
        // Add new comment if it doesn't exist
        thread.comments.push(comment);
        thread.total_count += 1;
      }

      // Keep chronological order (oldest -> newest)
      thread.comments.sort((a, b) => {
        const aTime = a.facebook_created_time ?? a.created_at ?? 0;
        const bTime = b.facebook_created_time ?? b.created_at ?? 0;
        return aTime - bTime;
      });

      // Rebuild index
      thread.comment_ids_to_index = {};
      thread.comments.forEach((c, idx) => {
        thread.comment_ids_to_index[c.id] = idx;
      });
    },

    // ====== UTILITY ACTIONS ======

    // Clear all data
    clearAllData: (state) => {
      state.rootComments = [];
      state.rootCommentIdsToIndex = {};
      state.commentThreadsByRootId = {};
      state.hasMoreRootComments = true;
      state.nextRootCommentCursor = null;
    },

    // Clear specific thread
    clearThread: (state, action: PayloadAction<string>) => {
      const rootCommentId = action.payload;
      delete state.commentThreadsByRootId[rootCommentId];
    },

    // ====== OPTIMISTIC UPDATE ACTIONS ======

    /**
     * Updates a comment optimistically (before server confirmation)
     * Saves original state for potential rollback
     */
    updateCommentOptimistic: (
      state,
      action: PayloadAction<{
        rootCommentId: string;
        commentId: string;
        optimisticUpdate: Partial<Comment>;
        originalState: Comment;
      }>,
    ) => {
      const { rootCommentId, commentId, optimisticUpdate } = action.payload;

      const thread = state.commentThreadsByRootId[rootCommentId];
      if (!thread) return;

      const commentIndex = thread.comment_ids_to_index[commentId];
      if (commentIndex === undefined) return;

      // Apply optimistic update
      thread.comments[commentIndex] = {
        ...thread.comments[commentIndex],
        ...optimisticUpdate,
      };
    },

    /**
     * Confirms an optimistic comment update (when server confirms via socket)
     * Removes pending state and optimistic fields
     */
    confirmOptimisticComment: (
      state,
      action: PayloadAction<{
        rootCommentId: string;
        commentId: string;
        actionType: "hide" | "unhide" | "delete";
      }>,
    ) => {
      const { rootCommentId, commentId, actionType } = action.payload;

      const thread = state.commentThreadsByRootId[rootCommentId];
      if (!thread) return;

      const commentIndex = thread.comment_ids_to_index[commentId];
      if (commentIndex === undefined) return;

      const comment = thread.comments[commentIndex];

      // Only confirm if action matches and comment is pending
      if (comment.isPending && comment.optimisticAction === actionType) {
        // Remove optimistic fields
        delete comment.isPending;
        delete comment.optimisticAction;
        delete comment.optimisticTimestamp;
        delete comment.optimisticPreviousState;
      }
    },

    /**
     * Rolls back an optimistic comment update
     * Restores original state from backup
     */
    rollbackOptimisticComment: (
      state,
      action: PayloadAction<{
        rootCommentId: string;
        commentId: string;
      }>,
    ) => {
      const { rootCommentId, commentId } = action.payload;

      const thread = state.commentThreadsByRootId[rootCommentId];
      if (!thread) return;

      const commentIndex = thread.comment_ids_to_index[commentId];
      if (commentIndex === undefined) return;

      const comment = thread.comments[commentIndex];

      // Restore original state if backup exists
      if (comment.optimisticPreviousState) {
        thread.comments[commentIndex] = comment.optimisticPreviousState;
      }
    },

    /**
     * Add optimistic reply comment (instant reply UX).
     * When socket comment_event arrives with same id, updateComment will replace with server data.
     */
    addOptimisticReplyComment: (
      state,
      action: PayloadAction<{
        rootCommentId: string;
        comment: Comment;
      }>,
    ) => {
      const { rootCommentId, comment } = action.payload;

      const thread = state.commentThreadsByRootId[rootCommentId];
      if (!thread) return;

      if (thread.comment_ids_to_index[comment.id] !== undefined) return;

      thread.comments.push(comment);
      thread.total_count += 1;

      thread.comments.sort((a, b) => {
        const aTime = a.facebook_created_time ?? a.created_at ?? 0;
        const bTime = b.facebook_created_time ?? b.created_at ?? 0;
        return aTime - bTime;
      });

      thread.comment_ids_to_index = {};
      thread.comments.forEach((c, idx) => {
        thread.comment_ids_to_index[c.id] = idx;
      });
    },
  },
});

export const {
  updateRootCommentsPaginate,
  updateRootComments,
  updateSingleRootComment,
  cacheCommentThread,
  updateCommentThreadPagination,
  updateComment,
  clearAllData,
  clearThread,
  updateCommentOptimistic,
  confirmOptimisticComment,
  rollbackOptimisticComment,
  addOptimisticReplyComment,
} = commentsSlice.actions;

export default commentsSlice.reducer;
