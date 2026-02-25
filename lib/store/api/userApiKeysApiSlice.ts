import { createApi } from "@reduxjs/toolkit/query/react";

import { createBaseQuery, commonApiConfig } from "./baseQuery";
import {
  UserConversationSettingsResponse,
  UserConversationSettingsUpdate,
} from "@/types";

export const userApiKeysApiSlice = createApi({
  reducerPath: "userApiKeysApi",
  baseQuery: createBaseQuery("/users"),
  tagTypes: ["UserConversationSettings"],
  ...commonApiConfig,
  endpoints: (builder) => ({
    getConversationSettings: builder.query<
      UserConversationSettingsResponse,
      void
    >({
      query: () => "/settings",
      providesTags: ["UserConversationSettings"],
    }),

    updateUserConversationSettings: builder.mutation<
      UserConversationSettingsResponse,
      UserConversationSettingsUpdate
    >({
      query: (body) => ({
        url: "/settings",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["UserConversationSettings"],
    }),
  }),
});

export const {
  useGetConversationSettingsQuery,
  useUpdateUserConversationSettingsMutation,
} = userApiKeysApiSlice;


