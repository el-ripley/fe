import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery, commonApiConfig } from "./baseQuery";
import {
  RootCommentsResponse,
  CommentThreadResponse,
  MarkCommentAsReadResponse,
  CommentInteractionRequest,
  CommentInteractionResponse,
  SendMessageToCommenterRequest,
  SendMessageToCommenterResponse,
} from "@/types";
import { CursorPaginationParams } from "@/types/shared";
import {
  AgentBlockResponse,
  AgentBlockUpsertRequest,
} from "@/types/api/agent-block.api";

export const commentsApiSlice = createApi({
  reducerPath: "commentsApi",
  baseQuery: createBaseQuery("/facebook/comments"),
  tagTypes: ["Comment", "CommentThread", "CommenterMessage", "Page", "Post", "AgentBlock"],
  ...commonApiConfig,
  endpoints: (builder) => ({
    // 1. GET /facebook/comments/root-comments - Get paginated root comments (cursor-based)
    getRootComments: builder.query<
      RootCommentsResponse,
      CursorPaginationParams | void
    >({
      query: (params) => {
        const paginationParams = params || {};
        return {
          url: "/root-comments",
          params: {
            limit: paginationParams.limit || 20,
            ...(paginationParams.cursor && { cursor: paginationParams.cursor }),
          },
        };
      },
      providesTags: (result) =>
        result?.items
          ? [
              ...result.items.map((item) => ({
                type: "Comment" as const,
                id: item.root_comment_id,
              })),
              { type: "Comment", id: "LIST" },
            ]
          : [{ type: "Comment", id: "LIST" }],
      keepUnusedDataFor: 300,
      // Serialize query args to enable caching by cursor
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        const params = queryArgs || {};
        const limit = params.limit || 20;
        const cursor = params.cursor || "initial";
        return `${endpointName}-${limit}-${cursor}`;
      },
    }),

    // 2. GET /facebook/comments/thread/{root_comment_id} - Get comment thread (cursor-based)
    getCommentThread: builder.query<
      CommentThreadResponse,
      { rootCommentId: string } & CursorPaginationParams
    >({
      query: ({ rootCommentId, limit = 50, cursor }) => ({
        url: `/thread/${rootCommentId}`,
        params: {
          limit,
          ...(cursor && { cursor }),
        },
      }),
      providesTags: (result, error, { rootCommentId }) => [
        { type: "CommentThread", id: rootCommentId },
        ...(result?.comments
          ? result.comments.map((comment) => ({
              type: "Comment" as const,
              id: comment.id,
            }))
          : []),
        ...(result?.page ? [{ type: "Page" as const, id: result.page.id }] : []),
        ...(result?.post ? [{ type: "Post" as const, id: result.post.id }] : []),
      ],
      keepUnusedDataFor: 300,
      // Serialize query args to enable caching by root comment and cursor
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        const limit = queryArgs.limit || 50;
        const cursor = queryArgs.cursor || "initial";
        return `${endpointName}-${queryArgs.rootCommentId}-${limit}-${cursor}`;
      },
    }),

    // 3. PUT /facebook/comments/mark-as-read/{root_comment_id} - Toggle mark_as_read status (UX feature)
    markCommentAsRead: builder.mutation<
      MarkCommentAsReadResponse,
      { rootCommentId: string; markAsRead: boolean }
    >({
      query: ({ rootCommentId, markAsRead }) => ({
        url: `/mark-as-read/${rootCommentId}`,
        method: "PUT",
        body: { mark_as_read: markAsRead },
      }),
      invalidatesTags: (result, error, { rootCommentId }) => [
        { type: "Comment", id: rootCommentId },
        { type: "CommentThread", id: rootCommentId },
        { type: "Comment", id: "LIST" },
      ],
    }),

    // 4. POST /facebook/comments/mark-all-seen/{root_comment_id} - Mark all comments as seen
    markAllCommentsSeen: builder.mutation<
      MarkCommentAsReadResponse,
      { rootCommentId: string }
    >({
      query: ({ rootCommentId }) => ({
        url: `/mark-all-seen/${rootCommentId}`,
        method: "POST",
      }),
      invalidatesTags: (result, error, { rootCommentId }) => [
        { type: "Comment", id: rootCommentId },
        { type: "CommentThread", id: rootCommentId },
        { type: "Comment", id: "LIST" },
      ],
    }),

    // 5. POST /facebook/comments/interact - Comment interactions
    interactWithComment: builder.mutation<
      CommentInteractionResponse,
      CommentInteractionRequest
    >({
      query: (body) => ({
        url: "/interact",
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { comment_id, action }) => {
        const tags: Array<{ type: "Comment" | "CommentThread"; id: string }> = [
          { type: "Comment", id: comment_id },
        ];

        // Do not invalidate CommentThread on reply – FE shows optimistic comment
        // and socket comment_event will merge; refetch would overwrite optimistic UX.
        if (action !== "reply") {
          if (["hide", "unhide", "delete"].includes(action)) {
            tags.push({ type: "Comment", id: "LIST" });
          }
        }

        return tags;
      },
    }),

    // 6. POST /facebook/comments/send-message - Send message to commenter
    sendMessageToCommenter: builder.mutation<
      SendMessageToCommenterResponse,
      SendMessageToCommenterRequest
    >({
      query: (body) => ({
        url: "/send-message",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "CommenterMessage", id: "LIST" }],
    }),

    // 7. GET /thread/{root_comment_id}/agent-block
    getCommentThreadAgentBlock: builder.query<
      AgentBlockResponse,
      { rootCommentId: string }
    >({
      query: ({ rootCommentId }) => ({
        url: `/thread/${rootCommentId}/agent-block`,
      }),
      providesTags: (result, error, { rootCommentId }) => [
        { type: "AgentBlock", id: `comments-${rootCommentId}` },
      ],
    }),

    // 8. PUT /thread/{root_comment_id}/agent-block
    upsertCommentThreadAgentBlock: builder.mutation<
      AgentBlockResponse,
      { rootCommentId: string; body: AgentBlockUpsertRequest }
    >({
      query: ({ rootCommentId, body }) => ({
        url: `/thread/${rootCommentId}/agent-block`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (result, error, { rootCommentId }) => [
        { type: "AgentBlock", id: `comments-${rootCommentId}` },
      ],
    }),
  }),
});

export const {
  useGetRootCommentsQuery,
  useLazyGetRootCommentsQuery,
  useGetCommentThreadQuery,
  useLazyGetCommentThreadQuery,
  useMarkCommentAsReadMutation,
  useMarkAllCommentsSeenMutation,
  useInteractWithCommentMutation,
  useSendMessageToCommenterMutation,
  useGetCommentThreadAgentBlockQuery,
  useLazyGetCommentThreadAgentBlockQuery,
  useUpsertCommentThreadAgentBlockMutation,
} = commentsApiSlice;
