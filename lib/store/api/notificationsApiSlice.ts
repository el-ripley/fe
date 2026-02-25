import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery, commonApiConfig } from "./baseQuery";
import type {
  NotificationItem,
  NotificationListResponse,
  UnreadCountResponse,
} from "@/types/api/notifications.api";

export interface GetNotificationsParams {
  is_read?: boolean;
  limit?: number;
  offset?: number;
}

export const notificationsApiSlice = createApi({
  reducerPath: "notificationsApi",
  baseQuery: createBaseQuery("/api/notifications"),
  tagTypes: ["Notification", "NotificationList", "UnreadCount"],
  ...commonApiConfig,
  endpoints: (builder) => ({
    getNotifications: builder.query<NotificationListResponse, GetNotificationsParams | void>({
      query: (arg) => {
        const params = arg ?? {};
        return {
          url: "",
          params: {
            limit: params.limit ?? 20,
            offset: params.offset ?? 0,
            ...(params.is_read !== undefined && { is_read: params.is_read }),
          },
        };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.items.map((item) => ({
                type: "Notification" as const,
                id: item.id,
              })),
              { type: "NotificationList", id: "LIST" },
              { type: "UnreadCount", id: "COUNT" },
            ]
          : [
              { type: "NotificationList", id: "LIST" },
              { type: "UnreadCount", id: "COUNT" },
            ],
    }),

    getUnreadCount: builder.query<UnreadCountResponse, void>({
      query: () => "/unread-count",
      providesTags: [{ type: "UnreadCount", id: "COUNT" }],
    }),

    markNotificationRead: builder.mutation<NotificationItem, string>({
      query: (notification_id) => ({
        url: `/${notification_id}/read`,
        method: "PATCH",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Notification", id },
        { type: "NotificationList", id: "LIST" },
        { type: "UnreadCount", id: "COUNT" },
      ],
    }),

    markAllRead: builder.mutation<void, void>({
      query: () => ({
        url: "/read-all",
        method: "PATCH",
      }),
      invalidatesTags: [
        { type: "NotificationList", id: "LIST" },
        { type: "UnreadCount", id: "COUNT" },
      ],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useLazyGetNotificationsQuery,
  useGetUnreadCountQuery,
  useLazyGetUnreadCountQuery,
  useMarkNotificationReadMutation,
  useMarkAllReadMutation,
} = notificationsApiSlice;
