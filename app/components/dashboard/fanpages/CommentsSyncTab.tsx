"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import {
  useEnqueuePostsSyncMutation,
  useGetPostsSyncStatusQuery,
  useListPostsQuery,
  useEnqueueCommentsSyncMutation,
  useGetPostCommentSyncStatusQuery,
  useLazyGetJobStatusQuery,
  commentsApiSlice,
  postsApiSlice,
} from "@/lib/store/api";
import { customToast } from "@/lib/utils/toast";
import { getErrorMessage } from "@/lib/utils/errorHandler";
import {
  FacebookPageInfo,
  PostListItem,
  JobStatusResponse,
} from "@/types";
import { StatusBadge } from "./StatusBadge";
import { formatTimestamp } from "./utils";

export function CommentsSyncTab({ page }: { page: FacebookPageInfo }) {
  const dispatch = useDispatch();
  const [postsLimit, setPostsLimit] = useState(25);
  const [commentsLimit, setCommentsLimit] = useState(10);
  const [continueFromCursor, setContinueFromCursor] = useState(true);
  const [lastPostsJob, setLastPostsJob] = useState<JobStatusResponse | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<string>("");
  const [postsListCursor, setPostsListCursor] = useState<string | null>(null);
  const [needCommentSyncFilter, setNeedCommentSyncFilter] = useState<boolean | null>(null);
  const [showPostsList, setShowPostsList] = useState(false);

  const {
    data: postsStatusData,
    isFetching: isPostsStatusFetching,
    refetch: refetchPostsStatus,
  } = useGetPostsSyncStatusQuery(
    { pageId: page.page_id },
    { skip: !page.page_id }
  );

  const {
    data: commentsStatusData,
    isFetching: isCommentsStatusFetching,
    refetch: refetchCommentsStatus,
  } = useGetPostCommentSyncStatusQuery(
    { postId: selectedPostId, pageId: page.page_id },
    { skip: !selectedPostId || !page.page_id }
  );

  const {
    data: postsListData,
    isFetching: isPostsListFetching,
    refetch: refetchPostsList,
  } = useListPostsQuery(
    {
      pageId: page.page_id,
      limit: 20,
      cursor: postsListCursor || undefined,
      needCommentSync: needCommentSyncFilter,
    },
    { skip: !page.page_id || !showPostsList }
  );

  const [enqueuePostsSync, { isLoading: isEnqueueingPosts }] = useEnqueuePostsSyncMutation();
  const [enqueueCommentsSync, { isLoading: isEnqueueingComments }] = useEnqueueCommentsSyncMutation();
  const [getJobStatus] = useLazyGetJobStatusQuery();

  const isBusy = isEnqueueingPosts || isEnqueueingComments || isPostsStatusFetching || isCommentsStatusFetching;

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

  const handleSyncPosts = async () => {
    const toastId = customToast.loading("Syncing posts...");
    try {
      // Enqueue the posts sync job
      const { job_id } = await enqueuePostsSync({
        page_id: page.page_id,
        limit: postsLimit,
        continue_from_cursor: continueFromCursor,
      }).unwrap();

      // Poll for job completion
      const jobResult = await pollJobUntilComplete(job_id, 5000);
      setLastPostsJob(jobResult);
      
      // Invalidate cache for posts to refresh the list
      dispatch(
        postsApiSlice.util.invalidateTags([
          { type: "Post", id: "LIST" },
        ])
      );
      
      customToast.success("Posts synced successfully!");
      await refetchPostsStatus();
      // Auto load posts list after sync
      if (!showPostsList) {
        setShowPostsList(true);
      } else {
        refetchPostsList();
      }
    } catch (error) {
      customToast.error(
        getErrorMessage(error, "Sync posts failed. Please try again.")
      );
    } finally {
      customToast.dismiss(toastId);
    }
  };

  const handleSyncComments = async () => {
    if (!selectedPostId) {
      customToast.error("Please select a post");
      return;
    }
    const toastId = customToast.loading("Syncing comments...");
    try {
      // Enqueue the comments sync job
      const { job_id } = await enqueueCommentsSync({
        page_id: page.page_id,
        post_id: selectedPostId,
        limit: commentsLimit,
        continue_from_cursor: continueFromCursor,
      }).unwrap();

      // Poll for job completion
      await pollJobUntilComplete(job_id, 5000);
      
      // Invalidate cache for comments to refresh the list
      dispatch(
        commentsApiSlice.util.invalidateTags([
          { type: "Comment", id: "LIST" },
          { type: "CommentThread", id: "LIST" },
        ])
      );
      
      customToast.success("Comments synced successfully!");
      await refetchCommentsStatus();
      // Refresh posts list to update sync status
      refetchPostsList();
    } catch (error) {
      customToast.error(
        getErrorMessage(error, "Sync comments failed. Please try again.")
      );
    } finally {
      customToast.dismiss(toastId);
    }
  };

  const handleSelectPost = (post: PostListItem) => {
    setSelectedPostId(post.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusBadge status={postsStatusData?.posts_sync?.status} />
        <button
          onClick={() => refetchPostsStatus()}
          disabled={isBusy}
          className="rounded-lg border border-gray-200 dark:border-slate-700 px-3 py-2 text-sm text-gray-900 dark:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
        >
          {isPostsStatusFetching ? "Loading..." : "Update status"}
        </button>
      </div>

      {/* Posts Sync Section */}
      <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/40 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Sync Posts</h3>
          <button
            onClick={handleSyncPosts}
            disabled={isBusy}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-gray-900 dark:text-white hover:bg-blue-500 transition-colors disabled:opacity-50"
          >
            {isEnqueueingPosts ? "Initializing..." : "Sync Posts"}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-3">
            <label className="flex flex-col gap-1 text-sm text-gray-700 dark:text-slate-200">
              <span className="text-gray-500 dark:text-slate-400 text-xs">Posts per batch</span>
              <input
                type="number"
                min={1}
                max={100}
                value={postsLimit}
                onChange={(event) => setPostsLimit(Number(event.target.value))}
                className="rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/60 px-3 py-2 text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={continueFromCursor}
                onChange={(event) => setContinueFromCursor(event.target.checked)}
                className="h-4 w-4 rounded border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-blue-600"
              />
              <span className="text-slate-300">
                Continue from previous cursor
              </span>
            </label>
          </div>

          <div className="space-y-2">
            <p className="text-xs uppercase tracking-wide text-gray-400 dark:text-slate-500">
              Posts Sync status
            </p>
            <div className="space-y-1 text-sm text-slate-200">
              <div className="flex justify-between text-slate-300">
                <span>Total posts</span>
                <span className="font-medium">
                  {postsStatusData?.posts_sync?.total_synced_posts ?? 0}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Last sync</span>
                <span className="font-medium">
                  {postsStatusData?.posts_sync?.last_sync_at
                    ? formatTimestamp(postsStatusData.posts_sync.last_sync_at)
                    : "None"}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Cursor</span>
                <span className="font-mono text-xs text-slate-400">
                  {postsStatusData?.posts_sync?.posts_cursor ? "Saving" : "None"}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs uppercase tracking-wide text-gray-400 dark:text-slate-500">
              Latest job
            </p>
            {lastPostsJob ? (
              <div className="space-y-1 text-sm text-slate-200">
                <div className="flex justify-between text-slate-300">
                  <span>Job ID</span>
                  <span className="font-mono text-xs text-slate-400">
                    {lastPostsJob.job_id.substring(0, 8)}...
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Status</span>
                  <span className="font-medium capitalize">
                    {lastPostsJob.status}
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Progress</span>
                  <span className="font-medium">
                    {lastPostsJob.progress}%
                  </span>
                </div>
                {lastPostsJob.error && (
                  <div className="flex justify-between text-slate-300">
                    <span>Error</span>
                    <span className="font-medium text-red-400 text-xs">
                      {lastPostsJob.error}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-400">
                No jobs in this session.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Posts List Section */}
      <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/40 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Posts list</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setShowPostsList(!showPostsList);
                if (!showPostsList) {
                  setPostsListCursor(null);
                }
              }}
              className="rounded-lg border border-gray-200 dark:border-slate-700 px-3 py-2 text-sm text-gray-900 dark:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            >
              {showPostsList ? "Hide list" : "Show list"}
            </button>
            {showPostsList && (
              <button
                onClick={() => refetchPostsList()}
                disabled={isPostsListFetching}
                className="rounded-lg border border-gray-200 dark:border-slate-700 px-3 py-2 text-sm text-gray-900 dark:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
              >
                {isPostsListFetching ? "Loading..." : "Refresh"}
              </button>
            )}
          </div>
        </div>

        {showPostsList && (
          <>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-slate-400">Filter by:</span>
              <button
                onClick={() => {
                  setNeedCommentSyncFilter(null);
                  setPostsListCursor(null);
                }}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  needCommentSyncFilter === null
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700"
                }`}
              >
                All
              </button>
              <button
                onClick={() => {
                  setNeedCommentSyncFilter(true);
                  setPostsListCursor(null);
                }}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  needCommentSyncFilter === true
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700"
                }`}
              >
                Need sync
              </button>
              <button
                onClick={() => {
                  setNeedCommentSyncFilter(false);
                  setPostsListCursor(null);
                }}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  needCommentSyncFilter === false
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700"
                }`}
              >
                Synced
              </button>
            </div>

            {isPostsListFetching && !postsListData ? (
              <div className="text-center py-8 text-slate-400">Loading posts list...</div>
            ) : postsListData?.posts.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                No posts yet. Please sync posts first.
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {postsListData?.posts.map((post) => (
                  <div
                    key={post.id}
                    onClick={() => handleSelectPost(post)}
                    className={`rounded-lg border p-3 cursor-pointer transition-all ${
                      selectedPostId === post.id
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-slate-800 bg-gray-50 dark:bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900/80"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                            {post.id}
                          </p>
                          <StatusBadge status={post.comment_sync_status} />
                        </div>
                        {post.message && (
                          <p className="text-xs text-gray-500 dark:text-slate-400 line-clamp-2 mb-2">
                            {post.message}
                          </p>
                        )}
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                          <span>
                            💬 {post.comment_count} comments
                            {post.total_synced_comments !== null && (
                              <span className="text-slate-400">
                                {" "}
                                (synced: {post.total_synced_comments})
                              </span>
                            )}
                          </span>
                          {post.facebook_created_time && (
                            <span>
                              📅 {formatTimestamp(post.facebook_created_time)}
                            </span>
                          )}
                          {post.permalink_url && (
                            <a
                              href={post.permalink_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-blue-400 hover:text-blue-300"
                            >
                              🔗 View on FB
                            </a>
                          )}
                        </div>
                      </div>
                      {post.full_picture && (
                        <img
                          src={post.full_picture}
                          alt="Post"
                          className="w-16 h-16 rounded object-cover border border-slate-800"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {postsListData?.has_more && (
              <div className="flex justify-center">
                <button
                  onClick={() => setPostsListCursor(postsListData.cursor || null)}
                  disabled={isPostsListFetching || !postsListData.cursor}
                  className="rounded-lg border border-gray-200 dark:border-slate-700 px-4 py-2 text-sm text-gray-900 dark:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                  {isPostsListFetching ? "Loading..." : "Load more"}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Comments Sync Section */}
      <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/40 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Sync Comments for Post</h3>
          <button
            onClick={() => refetchCommentsStatus()}
            disabled={isBusy || !selectedPostId}
            className="rounded-lg border border-gray-200 dark:border-slate-700 px-3 py-2 text-sm text-gray-900 dark:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            {isCommentsStatusFetching ? "Loading..." : "Update"}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-3">
            <label className="flex flex-col gap-1 text-sm text-slate-200">
              <span className="text-slate-400 text-xs">Post ID (or select from list above)</span>
              <input
                type="text"
                value={selectedPostId}
                onChange={(event) => setSelectedPostId(event.target.value)}
                placeholder="Select post from list or enter Post ID"
                className="rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/60 px-3 py-2 text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none font-mono text-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-200">
              <span className="text-slate-400 text-xs">Root comments per batch</span>
              <input
                type="number"
                min={1}
                max={50}
                value={commentsLimit}
                onChange={(event) => setCommentsLimit(Number(event.target.value))}
                className="rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/60 px-3 py-2 text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={continueFromCursor}
                onChange={(event) => setContinueFromCursor(event.target.checked)}
                className="h-4 w-4 rounded border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-blue-600"
              />
              <span className="text-slate-300">
                Continue from previous cursor
              </span>
            </label>
            <button
              onClick={handleSyncComments}
              disabled={isBusy || !selectedPostId}
              className="w-full rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-gray-900 dark:text-white hover:bg-green-500 transition-colors disabled:opacity-50"
            >
              {isEnqueueingComments ? "Initializing..." : "Sync Comments"}
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-xs uppercase tracking-wide text-gray-400 dark:text-slate-500">
              Comments Sync status
            </p>
            {selectedPostId ? (
              <div className="space-y-1 text-sm text-slate-200">
                <div className="flex justify-between text-slate-300">
                  <span>Root comments</span>
                  <span className="font-medium">
                    {commentsStatusData?.total_synced_root_comments ?? 0}
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Total comments</span>
                  <span className="font-medium">
                    {commentsStatusData?.total_synced_comments ?? 0}
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Last sync</span>
                  <span className="font-medium">
                    {commentsStatusData?.last_sync_at
                      ? formatTimestamp(commentsStatusData.last_sync_at)
                      : "None"}
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Cursor</span>
                  <span className="font-mono text-xs text-slate-400">
                    {commentsStatusData?.comments_cursor ? "Saving" : "None"}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400">
                Select post from list or enter Post ID to view status
              </p>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs uppercase tracking-wide text-gray-400 dark:text-slate-500">
              Instructions
            </p>
            <div className="space-y-2 text-xs text-slate-400">
              <p>1. Sync posts first to get the posts list</p>
              <p>2. Click "Show list" to view posts</p>
              <p>3. Click on a post to select (or enter Post ID manually)</p>
              <p>4. Click "Sync Comments" to sync comments for that post</p>
              <p>5. Each root comment will be synced with all replies</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

