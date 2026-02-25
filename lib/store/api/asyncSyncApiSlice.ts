import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery, commonApiConfig } from "./baseQuery";
import {
  FullSyncRequest,
  PostsSyncRequest,
  CommentsSyncRequest,
  InboxSyncRequest,
  JobResponse,
  JobStatusResponse,
} from "@/types";

export const asyncSyncApiSlice = createApi({
  reducerPath: "asyncSyncApi",
  baseQuery: createBaseQuery("/facebook/sync/async"),
  tagTypes: ["SyncJob"],
  ...commonApiConfig,
  endpoints: (builder) => ({
    // Enqueue full sync job
    enqueueFullSync: builder.mutation<JobResponse, FullSyncRequest>({
      query: (body) => ({
        url: "/full",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "SyncJob", id: "LIST" }],
    }),

    // Enqueue posts sync job
    enqueuePostsSync: builder.mutation<JobResponse, PostsSyncRequest>({
      query: (body) => ({
        url: "/posts",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "SyncJob", id: "LIST" }],
    }),

    // Enqueue comments sync job
    enqueueCommentsSync: builder.mutation<JobResponse, CommentsSyncRequest>({
      query: (body) => ({
        url: "/comments",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "SyncJob", id: "LIST" }],
    }),

    // Enqueue inbox sync job
    enqueueInboxSync: builder.mutation<JobResponse, InboxSyncRequest>({
      query: (body) => ({
        url: "/inbox",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "SyncJob", id: "LIST" }],
    }),

    // Get job status
    getJobStatus: builder.query<JobStatusResponse, { jobId: string }>({
      query: ({ jobId }) => ({
        url: `/jobs/${jobId}`,
      }),
      providesTags: (result, error, { jobId }) => [
        { type: "SyncJob", id: jobId },
      ],
    }),

    // List user's jobs
    listJobs: builder.query<JobStatusResponse[], { limit?: number }>({
      query: ({ limit = 50 }) => ({
        url: "/jobs",
        params: { limit },
      }),
      providesTags: [{ type: "SyncJob", id: "LIST" }],
    }),

    // Cancel job
    cancelJob: builder.mutation<{ message: string }, { jobId: string }>({
      query: ({ jobId }) => ({
        url: `/jobs/${jobId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { jobId }) => [
        { type: "SyncJob", id: jobId },
        { type: "SyncJob", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useEnqueueFullSyncMutation,
  useEnqueuePostsSyncMutation,
  useEnqueueCommentsSyncMutation,
  useEnqueueInboxSyncMutation,
  useGetJobStatusQuery,
  useLazyGetJobStatusQuery,
  useListJobsQuery,
  useCancelJobMutation,
} = asyncSyncApiSlice;
