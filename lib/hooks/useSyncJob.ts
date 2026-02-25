import { useEffect, useRef, useState, useCallback } from "react";
import {
  useLazyGetJobStatusQuery,
  useCancelJobMutation,
} from "@/lib/store/api";
import { JobStatusResponse, JobStatus } from "@/types";

interface UseSyncJobOptions {
  jobId: string | null;
  pollInterval?: number; // milliseconds, default 5000
  onProgress?: (status: JobStatusResponse) => void;
  onComplete?: (result: JobStatusResponse) => void;
  onError?: (error: string) => void;
  enabled?: boolean; // Whether to start polling automatically
}

interface UseSyncJobReturn {
  jobStatus: JobStatusResponse | null;
  isPolling: boolean;
  error: string | null;
  cancelJob: () => Promise<void>;
  startPolling: () => void;
  stopPolling: () => void;
}

/**
 * Hook to poll job status and handle job lifecycle
 */
export function useSyncJob({
  jobId,
  pollInterval = 5000,
  onProgress,
  onComplete,
  onError,
  enabled = true,
}: UseSyncJobOptions): UseSyncJobReturn {
  const [jobStatus, setJobStatus] = useState<JobStatusResponse | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [getJobStatus] = useLazyGetJobStatusQuery();
  const [cancelJobMutation] = useCancelJobMutation();

  const poll = useCallback(async () => {
    if (!jobId) return;

    try {
      const result = await getJobStatus({ jobId }).unwrap();
      setJobStatus(result);
      setError(null);

      // Call progress callback
      if (onProgress) {
        onProgress(result);
      }

      // Check if job is in final state
      if (["completed", "failed", "cancelled"].includes(result.status)) {
        setIsPolling(false);
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }

        if (result.status === "completed" && onComplete) {
          onComplete(result);
        } else if (result.status === "failed" && onError) {
          onError(result.error || "Job failed");
        }
      }
    } catch (err: any) {
      setError(err?.data?.detail || err?.message || "Failed to fetch job status");
      setIsPolling(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (onError) {
        onError(err?.data?.detail || err?.message || "Failed to fetch job status");
      }
    }
  }, [jobId, getJobStatus, onProgress, onComplete, onError]);

  const startPolling = useCallback(() => {
    if (!jobId || isPolling) return;

    setIsPolling(true);
    // Poll immediately
    poll();

    // Then poll at interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    intervalRef.current = setInterval(poll, pollInterval);
  }, [jobId, isPolling, poll, pollInterval]);

  const stopPolling = useCallback(() => {
    setIsPolling(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const cancelJob = useCallback(async () => {
    if (!jobId) return;

    try {
      await cancelJobMutation({ jobId }).unwrap();
      stopPolling();
    } catch (err: any) {
      throw new Error(err?.data?.detail || err?.message || "Failed to cancel job");
    }
  }, [jobId, cancelJobMutation, stopPolling]);

  // Start/stop polling based on enabled flag and jobId
  useEffect(() => {
    if (enabled && jobId && !isPolling) {
      startPolling();
    } else if (!enabled || !jobId) {
      stopPolling();
    }

    return () => {
      stopPolling();
    };
  }, [enabled, jobId, isPolling, startPolling, stopPolling]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    jobStatus,
    isPolling,
    error,
    cancelJob,
    startPolling,
    stopPolling,
  };
}
