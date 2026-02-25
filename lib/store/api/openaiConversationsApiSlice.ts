import { createApi } from "@reduxjs/toolkit/query/react";

import { createBaseQuery, commonApiConfig } from "./baseQuery";
import {
  CreateOpenAIConversationRequest,
  OpenAIBranch,
  OpenAIBranchList,
  OpenAIConversation,
  OpenAIConversationDetail,
  OpenAIConversationMessagesResponse,
  OpenAIConversationsPaginatedResponse,
  UpdateBranchNameRequest,
  UpdateOpenAIConversationRequest,
  UpdateConversationSettingsRequest,
} from "@/types";
import { CursorPaginationParams } from "@/types/shared";

interface UpdateConversationArgs {
  conversationId: string;
  payload: UpdateOpenAIConversationRequest;
}

interface UpdateBranchNameArgs {
  conversationId: string;
  branchId: string;
  payload: UpdateBranchNameRequest;
}

interface GetBranchesArgs {
  conversationId: string;
}

interface GetConversationMessagesArgs {
  conversationId: string;
  branchId: string;
  limit?: number;
  cursor?: number;
}

interface GetConversationDetailArgs {
  conversationId: string;
}

interface UpdateConversationSettingsArgs {
  conversationId: string;
  payload: UpdateConversationSettingsRequest;
}

export const openaiConversationsApiSlice = createApi({
  reducerPath: "openaiConversationsApi",
  baseQuery: createBaseQuery("/openai"),
  tagTypes: [
    "OpenAIConversation",
    "OpenAIBranch",
    "OpenAIMessage",
  ],
  ...commonApiConfig,
  endpoints: (builder) => ({
    getOpenAIConversations: builder.query<
      OpenAIConversationsPaginatedResponse,
      CursorPaginationParams | void
    >({
      query: (params) => {
        const paginationParams = params || {};
        return {
          url: "/conversations",
          params: {
            limit: paginationParams.limit ?? 50,
            ...(paginationParams.cursor && { cursor: paginationParams.cursor }),
          },
        };
      },
      providesTags: (result) =>
        result
          ? [
            ...result.items.map((conversation) => ({
              type: "OpenAIConversation" as const,
              id: conversation.id,
            })),
            { type: "OpenAIConversation", id: "LIST" },
          ]
          : [{ type: "OpenAIConversation", id: "LIST" }],
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        const params = queryArgs || {};
        const limit = params.limit ?? 50;
        const cursor = params.cursor || "initial";
        return `${endpointName}-${limit}-${cursor}`;
      },
    }),

    getOpenAIConversationDetail: builder.query<
      OpenAIConversationDetail,
      GetConversationDetailArgs
    >({
      query: ({ conversationId }) => ({
        url: `/conversations/${conversationId}`,
      }),
      providesTags: (result, error, { conversationId }) => [
        { type: "OpenAIConversation", id: conversationId },
        ...(result
          ? result.branches.map((branch) => ({
            type: "OpenAIBranch" as const,
            id: branch.id,
          }))
          : []),
      ],
    }),

    createOpenAIConversation: builder.mutation<
      OpenAIConversation,
      CreateOpenAIConversationRequest
    >({
      query: (body) => ({
        url: "/conversations",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "OpenAIConversation", id: "LIST" }],
    }),

    updateOpenAIConversation: builder.mutation<
      OpenAIConversation,
      UpdateConversationArgs
    >({
      query: ({ conversationId, payload }) => ({
        url: `/conversations/${conversationId}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (result, error, { conversationId }) => [
        { type: "OpenAIConversation", id: conversationId },
        { type: "OpenAIConversation", id: "LIST" },
        { type: "OpenAIBranch", id: conversationId },
      ],
    }),

    updateConversationSettings: builder.mutation<
      OpenAIConversation,
      UpdateConversationSettingsArgs
    >({
      query: ({ conversationId, payload }) => ({
        url: `/conversations/${conversationId}/settings`,
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: (result, error, { conversationId }) => [
        { type: "OpenAIConversation", id: conversationId },
        { type: "OpenAIConversation", id: "LIST" },
      ],
      async onQueryStarted(
        { conversationId },
        { dispatch, queryFulfilled },
      ) {
        try {
          const { data: updatedConversation } = await queryFulfilled;
          if (!updatedConversation) return;

          // Update conversation detail cache
          try {
            dispatch(
              openaiConversationsApiSlice.util.updateQueryData(
                "getOpenAIConversationDetail",
                { conversationId },
                (draft) => {
                  if (!draft) return;
                  draft.settings = updatedConversation.settings;
                },
              ),
            );
          } catch {
            // ignore if detail cache not present
          }
        } catch {
          // no-op on failure
        }
      },
    }),

    getOpenAIBranches: builder.query<OpenAIBranchList, GetBranchesArgs>({
      query: ({ conversationId }) => ({
        url: `/conversations/${conversationId}/branches`,
      }),
      providesTags: (result, error, { conversationId }) => [
        { type: "OpenAIBranch", id: conversationId },
        ...(result
          ? result.map((branch) => ({
            type: "OpenAIBranch" as const,
            id: branch.id,
          }))
          : []),
      ],
    }),

    updateBranchName: builder.mutation<OpenAIBranch, UpdateBranchNameArgs>({
      query: ({ conversationId, branchId, payload }) => ({
        url: `/conversations/${conversationId}/branches/${branchId}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (result, error, { conversationId, branchId }) => [
        { type: "OpenAIBranch", id: conversationId },
        { type: "OpenAIBranch", id: branchId },
        { type: "OpenAIConversation", id: conversationId },
      ],
      async onQueryStarted(
        { conversationId, branchId },
        { dispatch, queryFulfilled },
      ) {
        try {
          const { data: updatedBranch } = await queryFulfilled;
          if (!updatedBranch) return;

          // Update branches list cache
          try {
            dispatch(
              openaiConversationsApiSlice.util.updateQueryData(
                "getOpenAIBranches",
                { conversationId },
                (draft) => {
                  const index = draft.findIndex((branch) => branch.id === branchId);
                  if (index !== -1) {
                    draft[index] = updatedBranch;
                  }
                },
              ),
            );
          } catch {
            // cache entry might not exist; ignore
          }

          // Update conversation detail cache
          try {
            dispatch(
              openaiConversationsApiSlice.util.updateQueryData(
                "getOpenAIConversationDetail",
                { conversationId },
                (draft) => {
                  if (!draft) return;
                  draft.branches = draft.branches ?? [];
                  const index = draft.branches.findIndex(
                    (branch) => branch.id === branchId,
                  );
                  if (index !== -1) {
                    draft.branches[index] = updatedBranch;
                  }
                },
              ),
            );
          } catch {
            // ignore if detail cache not present
          }
        } catch {
          // no-op on failure
        }
      },
    }),

    getOpenAIConversationMessages: builder.query<
      OpenAIConversationMessagesResponse,
      GetConversationMessagesArgs
    >({
      query: ({ conversationId, branchId, limit, cursor }) => ({
        url: `/conversations/${conversationId}/branches/${branchId}/messages`,
        params: {
          ...(limit && { limit }),
          ...(cursor !== undefined && cursor !== null && { cursor }),
        },
      }),
      providesTags: (result, error, { conversationId, branchId }) => [
        { type: "OpenAIMessage", id: `${conversationId}-${branchId}` },
        ...(result?.items
          ? result.items.map((message) => ({
              type: "OpenAIMessage" as const,
              id: message.id,
            }))
          : []),
      ],
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        const { conversationId, branchId, limit, cursor } = queryArgs;
        const cursorKey = cursor !== undefined && cursor !== null ? cursor : "initial";
        const limitKey = limit ?? 50;
        return `${endpointName}-${conversationId}-${branchId}-${limitKey}-${cursorKey}`;
      },
    }),

    getSubagentMessages: builder.query<
      OpenAIConversationMessagesResponse,
      {
        conversationId: string;
        subagentConversationId: string;
        limit?: number;
        cursor?: number;
      }
    >({
      query: ({ conversationId, subagentConversationId, limit, cursor }) => ({
        url: `/conversations/${conversationId}/subagents/${subagentConversationId}/messages`,
        params: {
          ...(limit && { limit }),
          ...(cursor !== undefined && cursor !== null && { cursor }),
        },
      }),
      providesTags: (result, error, { conversationId, subagentConversationId }) => [
        { type: "OpenAIMessage", id: `subagent-${conversationId}-${subagentConversationId}` },
        ...(result?.items
          ? result.items.map((message) => ({
              type: "OpenAIMessage" as const,
              id: message.id,
            }))
          : []),
      ],
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        const { conversationId, subagentConversationId, limit, cursor } = queryArgs;
        const cursorKey = cursor !== undefined && cursor !== null ? cursor : "initial";
        const limitKey = limit ?? 50;
        return `${endpointName}-${conversationId}-${subagentConversationId}-${limitKey}-${cursorKey}`;
      },
    }),

  }),
});

export const {
  useGetOpenAIConversationsQuery,
  useLazyGetOpenAIConversationsQuery,
  useGetOpenAIConversationDetailQuery,
  useLazyGetOpenAIConversationDetailQuery,
  useCreateOpenAIConversationMutation,
  useUpdateOpenAIConversationMutation,
  useUpdateConversationSettingsMutation,
  useGetOpenAIBranchesQuery,
  useLazyGetOpenAIBranchesQuery,
  useUpdateBranchNameMutation,
  useGetOpenAIConversationMessagesQuery,
  useLazyGetOpenAIConversationMessagesQuery,
  useGetSubagentMessagesQuery,
  useLazyGetSubagentMessagesQuery,
} = openaiConversationsApiSlice;

