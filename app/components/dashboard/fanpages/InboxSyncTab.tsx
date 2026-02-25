"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import {
  useGetInboxSyncStatusQuery,
  useEnqueueInboxSyncMutation,
  useLazyGetJobStatusQuery,
  messagesApiSlice,
} from "@/lib/store/api";
import { customToast } from "@/lib/utils/toast";
import { getErrorMessage } from "@/lib/utils/errorHandler";
import { FacebookPageInfo, JobStatusResponse } from "@/types";
import { StatusBadge } from "./StatusBadge";
import { formatTimestamp } from "./utils";

export function InboxSyncTab({ page }: { page: FacebookPageInfo }) {
  const dispatch = useDispatch();
  const [limit, setLimit] = useState(50);
  const [messagesPerConv, setMessagesPerConv] = useState(100);
  const [continueFromCursor, setContinueFromCursor] = useState(true);
  const [lastJobResult, setLastJobResult] = useState<JobStatusResponse | null>(null);

  const {
    data: statusData,
    isFetching: isStatusFetching,
    refetch: refetchStatus,
  } = useGetInboxSyncStatusQuery(
    { pageId: page.page_id },
    { skip: !page.page_id }
  );

  const [enqueueInboxSync, { isLoading: isEnqueueing }] = useEnqueueInboxSyncMutation();
  const [getJobStatus] = useLazyGetJobStatusQuery();

  const isBusy = isEnqueueing || isStatusFetching;

  const pollJobUntilComplete = async (
    jobId: string,
    interval: number = 5000,
    timeout: number = 600000 // 10 minutes
  ): Promise<JobStatusResponse> => {
    const startTime = Date.now();

    while (true) {
      // Check timeout
      if (Date.now() - startTime > timeout) {
        throw new Error("Job polling timeout");
      }

      const job = await getJobStatus({ jobId }).unwrap();

      if (job.status === "completed") {
        return job;
      } else if (job.status === "failed" || job.status === "cancelled") {
        throw new Error(job.error || `Job ${job.status}`);
      }

      // Wait before next poll
      await new Promise((resolve) => setTimeout(resolve, interval));
    }
  };

  const handleSync = async () => {
    const toastId = customToast.loading("Syncing inbox...");
    try {
      // Enqueue the inbox sync job
      const { job_id } = await enqueueInboxSync({
        page_id: page.page_id,
        limit,
        messages_per_conv: messagesPerConv,
        continue_from_cursor: continueFromCursor,
      }).unwrap();

      // Poll for job completion
      const jobResult = await pollJobUntilComplete(job_id, 5000);
      setLastJobResult(jobResult);
      
      // Invalidate cache for conversations to refresh the list
      dispatch(
        messagesApiSlice.util.invalidateTags([
          { type: "Conversation", id: "LIST" },
        ])
      );
      
      customToast.success("Inbox synced successfully!");
      await refetchStatus();
    } catch (error) {
      customToast.error(
        getErrorMessage(error, "Sync failed. Please try again.")
      );
    } finally {
      customToast.dismiss(toastId);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge status={statusData?.status} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => refetchStatus()}
            disabled={isBusy}
            className="rounded-lg border border-gray-200 dark:border-slate-700 px-3 py-2 text-sm text-gray-900 dark:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            {isStatusFetching ? "Loading..." : "Update status"}
          </button>
          <button
            onClick={handleSync}
            disabled={isBusy}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors disabled:opacity-50"
          >
            {isEnqueueing ? "Initializing..." : "Sync now"}
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/40 p-4 space-y-3">
          <p className="text-xs uppercase tracking-wide text-gray-400 dark:text-slate-500">
            Batch configuration
          </p>
          <div className="grid gap-3">
            <label className="flex flex-col gap-1 text-sm text-gray-700 dark:text-slate-200">
              <span className="text-gray-500 dark:text-slate-400 text-xs">Conversations per batch</span>
              <input
                type="number"
                min={1}
                max={100}
                value={limit}
                onChange={(event) => setLimit(Number(event.target.value))}
                className="rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/60 px-3 py-2 text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-gray-700 dark:text-slate-200">
              <span className="text-gray-500 dark:text-slate-400 text-xs">
                Messages per conversation
              </span>
              <input
                type="number"
                min={1}
                max={500}
                value={messagesPerConv}
                onChange={(event) =>
                  setMessagesPerConv(Number(event.target.value))
                }
                className="rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/60 px-3 py-2 text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={continueFromCursor}
                onChange={(event) => setContinueFromCursor(event.target.checked)}
                className="h-4 w-4 rounded border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-blue-600"
              />
              <span className="text-gray-600 dark:text-slate-300">
                Continue from previous cursor
              </span>
            </label>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/40 p-4 space-y-2">
          <p className="text-xs uppercase tracking-wide text-gray-400 dark:text-slate-500">
            Current status
          </p>
          <div className="space-y-1 text-sm text-gray-700 dark:text-slate-200">
            <div className="flex justify-between text-gray-600 dark:text-slate-300">
              <span>Total conversations</span>
              <span className="font-medium">
                {statusData?.total_synced_conversations ?? 0}
              </span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-slate-300">
              <span>Total messages</span>
              <span className="font-medium">
                {statusData?.total_synced_messages ?? 0}
              </span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-slate-300">
              <span>Last sync</span>
              <span className="font-medium">
                {statusData ? formatTimestamp(statusData.last_sync_at) : "None"}
              </span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-slate-300">
              <span>Cursor FB</span>
              <span className="font-mono text-xs text-gray-500 dark:text-slate-400">
                {statusData?.fb_cursor ? "Saving" : "None"}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/40 p-4 space-y-2">
          <p className="text-xs uppercase tracking-wide text-gray-400 dark:text-slate-500">
            Latest job
          </p>
          {lastJobResult ? (
            <div className="space-y-1 text-sm text-gray-700 dark:text-slate-200">
              <div className="flex justify-between text-gray-600 dark:text-slate-300">
                <span>Job ID</span>
                <span className="font-mono text-xs text-gray-500 dark:text-slate-400">
                  {lastJobResult.job_id.substring(0, 8)}...
                </span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-slate-300">
                <span>Status</span>
                <span className="font-medium capitalize">
                  {lastJobResult.status}
                </span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-slate-300">
                <span>Progress</span>
                <span className="font-medium">
                  {lastJobResult.progress}%
                </span>
              </div>
              {lastJobResult.error && (
                <div className="flex justify-between text-gray-600 dark:text-slate-300">
                  <span>Error</span>
                  <span className="font-medium text-red-400 text-xs">
                    {lastJobResult.error}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-500 dark:text-slate-400">
              No jobs in this session.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

