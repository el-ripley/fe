import { useEffect, useRef } from "react";
import {
  useGetMyFacebookPagesQuery,
  useLazyGetInboxSyncStatusQuery,
  useLazyGetFullSyncStatusQuery,
  useEnqueueInboxSyncMutation,
  useEnqueueFullSyncMutation,
  useLazyGetJobStatusQuery,
} from "@/lib/store/api";
import { customToast } from "@/lib/utils/toast";
import { getErrorMessage } from "@/lib/utils/errorHandler";
import { JobStatusResponse } from "@/types";

const AUTO_SYNC_SESSION_KEY = "auto_sync_completed";
const MAX_CONCURRENT_SYNCS = 10;

interface PageSyncStatus {
  pageId: string;
  pageName: string;
  needsInboxSync: boolean;
  needsFullSync: boolean;
}

/**
 * Hook to automatically sync pages that have no data
 * Runs once per session when dashboard mounts
 */
export function useAutoSync() {
  const hasRunRef = useRef(false);
  const { data: pagesData, isLoading: isLoadingPages } =
    useGetMyFacebookPagesQuery();
  const [getInboxStatus] = useLazyGetInboxSyncStatusQuery();
  const [getFullSyncStatus] = useLazyGetFullSyncStatusQuery();
  const [enqueueInboxSync] = useEnqueueInboxSyncMutation();
  const [enqueueFullSync] = useEnqueueFullSyncMutation();
  const [getJobStatus] = useLazyGetJobStatusQuery();

  useEffect(() => {
    // Skip if already ran this session
    if (hasRunRef.current) return;
    if (sessionStorage.getItem(AUTO_SYNC_SESSION_KEY) === "true") return;

    // Wait for pages to load
    if (isLoadingPages || !pagesData?.pages || pagesData.pages.length === 0) {
      return;
    }

    hasRunRef.current = true;
    performAutoSync();

    /**
     * Poll job status until completion
     */
    async function pollJobUntilComplete(
      jobId: string,
      interval: number = 5000,
      timeout: number = 600000 // 10 minutes
    ): Promise<JobStatusResponse> {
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
    }

    async function performAutoSync() {
      try {
        const pages = pagesData?.pages || [];
        if (pages.length === 0) return;

        // Check status for all pages in parallel
        const statusChecks = await Promise.allSettled(
          pages.map(async (page) => {
            const [inboxStatusResult, fullSyncStatusResult] = await Promise.all([
              getInboxStatus({ pageId: page.page_id }).unwrap().catch(() => null),
              getFullSyncStatus({ pageId: page.page_id }).unwrap().catch(() => null),
            ]);

            const needsInboxSync =
              !inboxStatusResult ||
              inboxStatusResult.total_synced_conversations === 0;
            // Use needs_initial_sync if available, otherwise fallback to total_synced_posts === 0
            const needsFullSync =
              !fullSyncStatusResult ||
              (fullSyncStatusResult.needs_initial_sync !== undefined
                ? fullSyncStatusResult.needs_initial_sync
                : fullSyncStatusResult.posts_sync?.total_synced_posts === 0);

            return {
              pageId: page.page_id,
              pageName: page.name || page.page_id,
              needsInboxSync,
              needsFullSync,
            } as PageSyncStatus;
          })
        );

        // Filter pages that need sync
        const pagesNeedingSync: PageSyncStatus[] = statusChecks
          .filter(
            (result): result is PromiseFulfilledResult<PageSyncStatus> =>
              result.status === "fulfilled"
          )
          .map((result) => result.value)
          .filter((page) => page.needsInboxSync || page.needsFullSync);

        if (pagesNeedingSync.length === 0) {
          sessionStorage.setItem(AUTO_SYNC_SESSION_KEY, "true");
          return;
        }

        // Create sync tasks
        const syncTasks: Array<() => Promise<void>> = [];

        for (const page of pagesNeedingSync) {
          if (page.needsInboxSync) {
            syncTasks.push(async () => {
              const toastId = customToast.loading(
                `Syncing inbox: ${page.pageName}...`
              );
              try {
                // Enqueue the inbox sync job
                const { job_id } = await enqueueInboxSync({
                  page_id: page.pageId,
                  limit: 50,
                  messages_per_conv: 100,
                  continue_from_cursor: true,
                }).unwrap();

                // Poll for job completion
                await pollJobUntilComplete(job_id, 5000);
                
                customToast.dismiss(toastId);
                customToast.success(`Inbox synced: ${page.pageName}`);
              } catch (error) {
                customToast.dismiss(toastId);
                customToast.error(
                  getErrorMessage(
                    error,
                    `Sync inbox failed: ${page.pageName}`
                  )
                );
              }
            });
          }

          if (page.needsFullSync) {
            syncTasks.push(async () => {
              const toastId = customToast.loading(
                `Syncing posts & comments: ${page.pageName}...`
              );
              try {
                // Enqueue the sync job
                const { job_id } = await enqueueFullSync({
                  page_id: page.pageId,
                  posts_limit: 10,
                  comments_per_post: 10,
                }).unwrap();

                // Poll for job completion
                await pollJobUntilComplete(job_id, 5000);
                
                customToast.dismiss(toastId);
                customToast.success(
                  `Posts & comments synced: ${page.pageName}`
                );
              } catch (error) {
                customToast.dismiss(toastId);
                customToast.error(
                  getErrorMessage(
                    error,
                    `Sync posts & comments failed: ${page.pageName}`
                  )
                );
              }
            });
          }
        }

        // Execute syncs with concurrency limit
        await executeWithConcurrencyLimit(syncTasks, MAX_CONCURRENT_SYNCS);

        // Mark as completed
        sessionStorage.setItem(AUTO_SYNC_SESSION_KEY, "true");
        customToast.success("Auto-sync completed!");
      } catch (error) {
        console.error("Auto-sync error:", error);
        customToast.error(
          getErrorMessage(error, "An error occurred during auto-sync")
        );
      }
    }
  }, [isLoadingPages, pagesData, getInboxStatus, getFullSyncStatus, enqueueInboxSync, enqueueFullSync, getJobStatus]);
}

/**
 * Execute tasks with concurrency limit using Promise pool pattern
 */
async function executeWithConcurrencyLimit<T>(
  tasks: Array<() => Promise<T>>,
  limit: number
): Promise<T[]> {
  const results: T[] = [];
  const executing: Promise<void>[] = [];

  for (const task of tasks) {
    const promise = task().then((result) => {
      results.push(result);
      executing.splice(executing.indexOf(promise), 1);
    });

    executing.push(promise);

    if (executing.length >= limit) {
      await Promise.race(executing);
    }
  }

  await Promise.all(executing);
  return results;
}
