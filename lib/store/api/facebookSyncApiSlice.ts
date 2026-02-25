import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery, commonApiConfig } from "./baseQuery";
import {
  FacebookPagesResponse,
  InboxSyncStatusResponse,
  PageScopeUsersResponse,
} from "@/types";

export const facebookSyncApiSlice = createApi({
  reducerPath: "facebookSyncApi",
  baseQuery: createBaseQuery("/facebook"),
  tagTypes: ["FacebookPage", "InboxSyncStatus"],
  ...commonApiConfig,
  endpoints: (builder) => ({
    getMyFacebookPages: builder.query<FacebookPagesResponse, void>({
      query: () => ({
        url: "/pages/mine",
      }),
      providesTags: (result) =>
        result?.pages
          ? [
              ...result.pages.map((page) => ({
                type: "FacebookPage" as const,
                id: page.page_id,
              })),
              { type: "FacebookPage", id: "LIST" },
            ]
          : [{ type: "FacebookPage", id: "LIST" }],
    }),
    getInboxSyncStatus: builder.query<
      InboxSyncStatusResponse,
      { pageId: string }
    >({
      query: ({ pageId }) => ({
        url: "/sync/messages/status",
        params: { page_id: pageId },
      }),
      providesTags: (result, error, { pageId }) => [
        { type: "InboxSyncStatus", id: pageId },
      ],
    }),
    getPageScopeUsersByPages: builder.query<
      PageScopeUsersResponse,
      { pageIds: string[]; page?: number; limit?: number }
    >({
      query: ({ pageIds, page = 1, limit = 20 }) => {
        // FastAPI expects multiple query params with same name: ?page_ids=1&page_ids=2
        const searchParams = new URLSearchParams();
        pageIds.forEach((id) => {
          searchParams.append("page_ids", id);
        });
        searchParams.append("page", String(page));
        searchParams.append("limit", String(limit));
        const queryString = searchParams.toString();
        return {
          url: `/pages/scope-users?${queryString}`,
        };
      },
      providesTags: (result) =>
        result?.users
          ? [
              ...result.users.map((user) => ({
                type: "FacebookPage" as const,
                id: user.fan_page_id,
              })),
            ]
          : [],
    }),
  }),
});

export const {
  useGetMyFacebookPagesQuery,
  useGetInboxSyncStatusQuery,
  useLazyGetInboxSyncStatusQuery,
  useGetPageScopeUsersByPagesQuery,
  useLazyGetPageScopeUsersByPagesQuery,
} = facebookSyncApiSlice;

