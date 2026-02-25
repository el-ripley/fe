import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery, commonApiConfig } from "./baseQuery";
import {
  ConversationsResponse,
  ConversationMessagesResponse,
  MarkConversationAsReadResponse,
  MarkAllMessagesSeenResponse,
  SendMessageRequest,
  SendMessageResponse,
} from "@/types";
import { CursorPaginationParams } from "@/types/shared";
import {
  AgentBlockResponse,
  AgentBlockUpsertRequest,
} from "@/types/api/agent-block.api";

export const messagesApiSlice = createApi({
  reducerPath: "messagesApi",
  baseQuery: createBaseQuery("/facebook/messages"),
  tagTypes: ["Conversation", "ConversationMessages", "Message", "AgentBlock"],
  ...commonApiConfig,
  endpoints: (builder) => ({
    // 1. GET /facebook/messages/conversations - Get conversations list (cursor-based)
    getConversations: builder.query<
      ConversationsResponse,
      CursorPaginationParams | void
    >({
      query: (params) => {
        const paginationParams = params || {};
        return {
          url: "/conversations",
          params: {
            limit: paginationParams.limit || 20,
            ...(paginationParams.cursor && { cursor: paginationParams.cursor }),
          },
        };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ conversation }) => ({
                type: "Conversation" as const,
                id: conversation.conversation_id,
              })),
              { type: "Conversation", id: "LIST" },
            ]
          : [{ type: "Conversation", id: "LIST" }],
      keepUnusedDataFor: 300,
      // Serialize query args to enable caching by cursor
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        const params = queryArgs || {};
        const limit = params.limit || 20;
        const cursor = params.cursor || "initial";
        return `${endpointName}-${limit}-${cursor}`;
      },
    }),

    // 2. GET /facebook/messages/conversations/{id}/messages - Get conversation messages (cursor-based)
    getConversationMessages: builder.query<
      ConversationMessagesResponse,
      { conversationId: string } & CursorPaginationParams
    >({
      query: ({ conversationId, limit = 20, cursor }) => ({
        url: `/conversations/${conversationId}/messages`,
        params: {
          limit,
          ...(cursor && { cursor }),
        },
      }),
      providesTags: (result, error, { conversationId }) => [
        { type: "ConversationMessages", id: conversationId },
        ...(result
          ? result.items.map((message) => ({
              type: "Message" as const,
              id: message.id,
            }))
          : []),
      ],
      keepUnusedDataFor: 300,
      // Serialize query args to enable caching by conversation and cursor
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        const limit = queryArgs.limit || 20;
        const cursor = queryArgs.cursor || "initial";
        return `${endpointName}-${queryArgs.conversationId}-${limit}-${cursor}`;
      },
    }),

    // 3. PATCH /facebook/messages/conversations/{id}/mark-as-read - Toggle mark_as_read status (UX feature)
    markConversationAsRead: builder.mutation<
      MarkConversationAsReadResponse,
      { conversationId: string; markAsRead: boolean }
    >({
      query: ({ conversationId, markAsRead }) => ({
        url: `/conversations/${conversationId}/mark-as-read`,
        method: "PATCH",
        body: { mark_as_read: markAsRead },
      }),
      invalidatesTags: (result, error, { conversationId }) => [
        { type: "Conversation", id: conversationId },
        { type: "Conversation", id: "LIST" },
      ],
    }),

    // 4. POST /facebook/messages/conversations/{id}/mark-all-seen - Mark all messages as seen
    markAllMessagesSeen: builder.mutation<
      MarkAllMessagesSeenResponse,
      { conversationId: string }
    >({
      query: ({ conversationId }) => ({
        url: `/conversations/${conversationId}/mark-all-seen`,
        method: "POST",
      }),
      invalidatesTags: (result, error, { conversationId }) => [
        { type: "Conversation", id: conversationId },
        { type: "ConversationMessages", id: conversationId },
      ],
    }),

    // 5. POST /facebook/messages/send - Send message
    sendMessage: builder.mutation<SendMessageResponse, SendMessageRequest>({
      query: (body) => ({
        url: "/send",
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { conversation_id }) => [
        { type: "Conversation", id: conversation_id },
        { type: "ConversationMessages", id: conversation_id },
        { type: "Conversation", id: "LIST" },
      ],
    }),

    // 6. GET /conversations/{conversation_id}/agent-block
    getConversationAgentBlock: builder.query<
      AgentBlockResponse,
      { conversationId: string }
    >({
      query: ({ conversationId }) => ({
        url: `/conversations/${conversationId}/agent-block`,
      }),
      providesTags: (result, error, { conversationId }) => [
        { type: "AgentBlock", id: `messages-${conversationId}` },
      ],
    }),

    // 7. PUT /conversations/{conversation_id}/agent-block
    upsertConversationAgentBlock: builder.mutation<
      AgentBlockResponse,
      { conversationId: string; body: AgentBlockUpsertRequest }
    >({
      query: ({ conversationId, body }) => ({
        url: `/conversations/${conversationId}/agent-block`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (result, error, { conversationId }) => [
        { type: "AgentBlock", id: `messages-${conversationId}` },
      ],
    }),
  }),
});

export const {
  useGetConversationsQuery,
  useLazyGetConversationsQuery,
  useGetConversationMessagesQuery,
  useLazyGetConversationMessagesQuery,
  useMarkConversationAsReadMutation,
  useMarkAllMessagesSeenMutation,
  useSendMessageMutation,
  useGetConversationAgentBlockQuery,
  useLazyGetConversationAgentBlockQuery,
  useUpsertConversationAgentBlockMutation,
} = messagesApiSlice;
