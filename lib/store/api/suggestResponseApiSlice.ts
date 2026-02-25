import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery, commonApiConfig } from "./baseQuery";
import {
  AgentSettings,
  AgentSettingsUpdate,
  PageAdminSuggestConfigResponse,
  PageAdminSuggestConfigUpdate,
  PageMemory,
  UserMemory,
  AssignedPlaybooksResponse,
  GenerateSuggestionsRequest,
  GenerateSuggestionsResponse,
  UpdateSuggestResponseHistoryRequest,
  SuggestResponseHistoryResponse,
  SuggestResponseHistoryItem,
  SuggestResponseHistoryListResponse,
  GetSuggestResponseHistoryListParams,
  SuggestResponseMessageListResponse,
} from "@/types/api/suggest-response.api";

interface GetPageMemoryArgs {
  fan_page_id: string;
  prompt_type: "messages" | "comments";
}

interface GetUserMemoryArgs {
  fan_page_id: string;
  psid: string;
}

export const suggestResponseApiSlice = createApi({
  reducerPath: "suggestResponseApi",
  baseQuery: createBaseQuery("/suggest-response"),
  tagTypes: [
    "AgentSettings",
    "PageAdminConfig",
    "PageMemory",
    "UserMemory",
    "AssignedPlaybooks",
    "SuggestResponseHistory",
    "SuggestResponseHistoryMessages",
  ],
  ...commonApiConfig,
  endpoints: (builder) => ({
    // Agent Settings
    getAgentSettings: builder.query<AgentSettings, void>({
      query: () => ({
        url: "/settings",
      }),
      providesTags: ["AgentSettings"],
    }),

    updateAgentSettings: builder.mutation<
      AgentSettings,
      AgentSettingsUpdate
    >({
      query: (payload) => ({
        url: "/settings",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["AgentSettings"],
    }),

    // Page Admin Config (auto webhook)
    getPageAdminConfig: builder.query<
      PageAdminSuggestConfigResponse | null,
      string
    >({
      query: (page_admin_id) => ({
        url: `/page-config/${page_admin_id}`,
      }),
      providesTags: (result, error, page_admin_id) => [
        { type: "PageAdminConfig", id: page_admin_id },
      ],
    }),

    updatePageAdminConfig: builder.mutation<
      PageAdminSuggestConfigResponse,
      { page_admin_id: string; payload: PageAdminSuggestConfigUpdate }
    >({
      query: ({ page_admin_id, payload }) => ({
        url: `/page-config/${page_admin_id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (result, error, { page_admin_id }) => [
        { type: "PageAdminConfig", id: page_admin_id },
      ],
    }),

    // Page Memory (READ-ONLY)
    getPageMemory: builder.query<PageMemory | null, GetPageMemoryArgs>({
      query: ({ fan_page_id, prompt_type }) => ({
        url: `/pages/${fan_page_id}/memory/${prompt_type}`,
      }),
      providesTags: (result, error, { fan_page_id, prompt_type }) => [
        { type: "PageMemory", id: `${fan_page_id}-${prompt_type}` },
      ],
    }),

    // User Memory (READ-ONLY)
    getUserMemory: builder.query<UserMemory | null, GetUserMemoryArgs>({
      query: ({ fan_page_id, psid }) => ({
        url: `/pages/${fan_page_id}/users/${psid}/memory`,
      }),
      providesTags: (result, error, { fan_page_id, psid }) => [
        { type: "UserMemory", id: `${fan_page_id}-${psid}` },
      ],
    }),

    // Assigned Playbooks (READ-ONLY)
    getAssignedPlaybooks: builder.query<
      AssignedPlaybooksResponse,
      { fan_page_id: string; conversation_type: "messages" | "comments" }
    >({
      query: ({ fan_page_id, conversation_type }) => ({
        url: `/pages/${fan_page_id}/playbooks`,
        params: { conversation_type },
      }),
      providesTags: (result, error, { fan_page_id, conversation_type }) => [
        { type: "AssignedPlaybooks", id: `${fan_page_id}-${conversation_type}` },
      ],
    }),

    // Generate Suggestions
    generateSuggestions: builder.mutation<
      GenerateSuggestionsResponse,
      GenerateSuggestionsRequest
    >({
      query: (payload) => ({
        url: "/generate",
        method: "POST",
        body: payload,
      }),
    }),

    // Update Suggest Response History
    updateSuggestResponseHistory: builder.mutation<
      SuggestResponseHistoryResponse,
      { history_id: string; payload: UpdateSuggestResponseHistoryRequest }
    >({
      query: ({ history_id, payload }) => ({
        url: `/history/${history_id}`,
        method: "PUT",
        body: payload,
      }),
    }),

    // Get Suggest Response History List
    getSuggestResponseHistoryList: builder.query<
      SuggestResponseHistoryListResponse,
      GetSuggestResponseHistoryListParams | void
    >({
      query: (params) => {
        const queryParams = params || {};
        return {
          url: "/history",
          params: {
            ...(queryParams.fan_page_id && {
              fan_page_id: queryParams.fan_page_id,
            }),
            ...(queryParams.conversation_type && {
              conversation_type: queryParams.conversation_type,
            }),
            ...(queryParams.facebook_conversation_messages_id && {
              facebook_conversation_messages_id:
                queryParams.facebook_conversation_messages_id,
            }),
            ...(queryParams.facebook_conversation_comments_id && {
              facebook_conversation_comments_id:
                queryParams.facebook_conversation_comments_id,
            }),
            ...(queryParams.page_prompt_id && {
              page_prompt_id: queryParams.page_prompt_id,
            }),
            ...(queryParams.page_scope_user_prompt_id && {
              page_scope_user_prompt_id:
                queryParams.page_scope_user_prompt_id,
            }),
            ...(queryParams.suggestion_count !== undefined && {
              suggestion_count: queryParams.suggestion_count,
            }),
            ...(queryParams.trigger_type && {
              trigger_type: queryParams.trigger_type,
            }),
            ...(queryParams.reaction && {
              reaction: queryParams.reaction,
            }),
            limit: queryParams.limit || 20,
            offset: queryParams.offset || 0,
          },
        };
      },
      providesTags: (result) =>
        result?.history
          ? [
              ...result.history.map((item) => ({
                type: "SuggestResponseHistory" as const,
                id: item.id,
              })),
              { type: "SuggestResponseHistory" as const, id: "LIST" },
            ]
          : [{ type: "SuggestResponseHistory" as const, id: "LIST" }],
    }),

    // Get suggest response history messages (agent execution steps)
    getSuggestResponseHistoryMessages: builder.query<
      SuggestResponseMessageListResponse,
      string
    >({
      query: (history_id) => ({
        url: `/history/${history_id}/messages`,
      }),
      providesTags: (result, error, history_id) => [
        { type: "SuggestResponseHistoryMessages", id: history_id },
      ],
    }),
  }),
});

export const {
  useGetAgentSettingsQuery,
  useLazyGetAgentSettingsQuery,
  useUpdateAgentSettingsMutation,
  useGetPageAdminConfigQuery,
  useLazyGetPageAdminConfigQuery,
  useUpdatePageAdminConfigMutation,
  useGetPageMemoryQuery,
  useLazyGetPageMemoryQuery,
  useGetUserMemoryQuery,
  useLazyGetUserMemoryQuery,
  useGetAssignedPlaybooksQuery,
  useLazyGetAssignedPlaybooksQuery,
  useGenerateSuggestionsMutation,
  useUpdateSuggestResponseHistoryMutation,
  useGetSuggestResponseHistoryListQuery,
  useLazyGetSuggestResponseHistoryListQuery,
  useGetSuggestResponseHistoryMessagesQuery,
  useLazyGetSuggestResponseHistoryMessagesQuery,
} = suggestResponseApiSlice;

