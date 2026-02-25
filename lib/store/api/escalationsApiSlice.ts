import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery, commonApiConfig } from "./baseQuery";
import {
  EscalationDetail,
  EscalationItem,
  EscalationListResponse,
  EscalationMessageCreateRequest,
  EscalationMessageItem,
  EscalationUpdateRequest,
} from "@/types/api/escalations.api";

export interface ListEscalationsParams {
  conversation_type?: string;
  fan_page_id?: string;
  facebook_conversation_messages_id?: string;
  facebook_conversation_comments_id?: string;
  status?: string;
  priority?: string;
  /** Unix timestamp in milliseconds (inclusive). */
  created_at_from?: number;
  /** Unix timestamp in milliseconds (inclusive). */
  created_at_to?: number;
  limit?: number;
  offset?: number;
}

export const escalationsApiSlice = createApi({
  reducerPath: "escalationsApi",
  baseQuery: createBaseQuery("/api/escalations"),
  tagTypes: ["Escalation", "EscalationList"],
  ...commonApiConfig,
  endpoints: (builder) => ({
    listEscalations: builder.query<EscalationListResponse, ListEscalationsParams | void>({
      query: (arg) => {
        const params: ListEscalationsParams = arg ?? {};
        return {
          url: "",
          params: {
            limit: params.limit ?? 20,
            offset: params.offset ?? 0,
            ...(params.conversation_type && { conversation_type: params.conversation_type }),
            ...(params.fan_page_id && { fan_page_id: params.fan_page_id }),
            ...(params.facebook_conversation_messages_id && {
              facebook_conversation_messages_id: params.facebook_conversation_messages_id,
            }),
            ...(params.facebook_conversation_comments_id && {
              facebook_conversation_comments_id: params.facebook_conversation_comments_id,
            }),
            ...(params.status && { status: params.status }),
            ...(params.priority && { priority: params.priority }),
            ...(params.created_at_from != null && { created_at_from: params.created_at_from }),
            ...(params.created_at_to != null && { created_at_to: params.created_at_to }),
          },
        };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.items.map((item) => ({
                type: "Escalation" as const,
                id: item.id,
              })),
              { type: "EscalationList", id: "LIST" },
            ]
          : [{ type: "EscalationList", id: "LIST" }],
    }),

    getEscalationDetail: builder.query<EscalationDetail, string>({
      query: (escalation_id) => `/${escalation_id}`,
      providesTags: (_result, _error, id) => [{ type: "Escalation", id }],
    }),

    updateEscalation: builder.mutation<
      EscalationItem,
      { escalation_id: string; body: EscalationUpdateRequest }
    >({
      query: ({ escalation_id, body }) => ({
        url: `/${escalation_id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, error, { escalation_id }) => [
        { type: "Escalation", id: escalation_id },
        { type: "EscalationList", id: "LIST" },
      ],
    }),

    addEscalationMessage: builder.mutation<
      EscalationMessageItem,
      { escalation_id: string; body: EscalationMessageCreateRequest }
    >({
      query: ({ escalation_id, body }) => ({
        url: `/${escalation_id}/messages`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, error, { escalation_id }) => [
        { type: "Escalation", id: escalation_id },
        { type: "EscalationList", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useListEscalationsQuery,
  useLazyListEscalationsQuery,
  useGetEscalationDetailQuery,
  useLazyGetEscalationDetailQuery,
  useUpdateEscalationMutation,
  useAddEscalationMessageMutation,
} = escalationsApiSlice;
