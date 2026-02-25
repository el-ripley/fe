import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery, commonApiConfig } from "./baseQuery";
import {
  PostsListResponse,
  PostDetailResponse,
} from "@/types";

export const postsApiSlice = createApi({
  reducerPath: "postsApi",
  baseQuery: createBaseQuery("/facebook/posts"),
  tagTypes: ["Post"],
  ...commonApiConfig,
  endpoints: (builder) => ({
    // List posts for a page
    listPosts: builder.query<
      PostsListResponse,
      {
        pageId: string;
        limit?: number;
        cursor?: string | null;
        needCommentSync?: boolean | null;
      }
    >({
      query: ({ pageId, limit, cursor, needCommentSync }) => ({
        url: "",
        params: {
          page_id: pageId,
          ...(limit !== undefined && { limit }),
          ...(cursor && { cursor }),
          ...(needCommentSync !== undefined &&
            needCommentSync !== null && { need_comment_sync: needCommentSync }),
        },
      }),
      providesTags: (result, error, { pageId }) => [
        { type: "Post", id: "LIST" },
      ],
    }),

    // Get post detail by ID
    getPostDetail: builder.query<PostDetailResponse, { postId: string }>({
      query: ({ postId }) => ({
        url: `/${postId}`,
      }),
      providesTags: (result, error, { postId }) => [
        { type: "Post", id: postId },
      ],
    }),
  }),
});

export const {
  useListPostsQuery,
  useLazyListPostsQuery,
  useGetPostDetailQuery,
  useLazyGetPostDetailQuery,
} = postsApiSlice;
