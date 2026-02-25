import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery, commonApiConfig } from "./baseQuery";
import {
  CommentsSyncRequest,
  CommentsSyncResult,
  CommentSyncStatusResponse,
} from "@/types";

export const commentsSyncApiSlice = createApi({
  reducerPath: "commentsSyncApi",
  baseQuery: createBaseQuery("/facebook/sync"),
  tagTypes: ["PostCommentSyncStatus"],
  ...commonApiConfig,
  endpoints: (builder) => ({
    // Get comment sync status for a specific post - Status endpoint only, no mutation
    getPostCommentSyncStatus: builder.query<
      CommentSyncStatusResponse,
      { postId: string; pageId: string }
    >({
      query: ({ postId, pageId }) => ({
        url: `/comments/status/${postId}`,
        params: { page_id: pageId },
      }),
      providesTags: (result, error, { postId }) => [
        { type: "PostCommentSyncStatus", id: postId },
      ],
    }),
  }),
});

export const {
  useGetPostCommentSyncStatusQuery,
  useLazyGetPostCommentSyncStatusQuery,
} = commentsSyncApiSlice;

