import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery, commonApiConfig } from "./baseQuery";
import {
  FullSyncStatusResponse,
} from "@/types";

export const fullSyncApiSlice = createApi({
  reducerPath: "fullSyncApi",
  baseQuery: createBaseQuery("/facebook/sync/full"),
  tagTypes: ["FullSyncStatus"],
  ...commonApiConfig,
  endpoints: (builder) => ({
    // Get full sync status for a page - Status endpoint only, no mutation
    getFullSyncStatus: builder.query<
      FullSyncStatusResponse,
      { pageId: string }
    >({
      query: ({ pageId }) => ({
        url: `/status/${pageId}`,
      }),
      providesTags: (result, error, { pageId }) => [
        { type: "FullSyncStatus", id: pageId },
      ],
    }),
  }),
});

export const {
  useGetFullSyncStatusQuery,
  useLazyGetFullSyncStatusQuery,
} = fullSyncApiSlice;
