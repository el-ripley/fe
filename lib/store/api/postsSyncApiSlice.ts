import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery, commonApiConfig } from "./baseQuery";
import {
  PostsSyncRequest,
  PostsSyncResult,
  PostsSyncStatusResponse,
} from "@/types";

export const postsSyncApiSlice = createApi({
  reducerPath: "postsSyncApi",
  baseQuery: createBaseQuery("/facebook/sync"),
  tagTypes: ["PostsSyncStatus"],
  ...commonApiConfig,
  endpoints: (builder) => ({
    // Get sync status for a page (posts sync) - Status endpoint only, no mutation
    getPostsSyncStatus: builder.query<
      PostsSyncStatusResponse,
      { pageId: string }
    >({
      query: ({ pageId }) => ({
        url: "/posts/status",
        params: { page_id: pageId },
      }),
      providesTags: (result, error, { pageId }) => [
        { type: "PostsSyncStatus", id: pageId },
      ],
    }),
  }),
});

export const {
  useGetPostsSyncStatusQuery,
  useLazyGetPostsSyncStatusQuery,
} = postsSyncApiSlice;
