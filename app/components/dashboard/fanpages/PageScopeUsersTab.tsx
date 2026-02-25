"use client";

import { useState } from "react";
import Image from "next/image";
import { useGetPageScopeUsersByPagesQuery } from "@/lib/store/api";
import { getErrorMessage } from "@/lib/utils/errorHandler";
import { PageScopeUserItem } from "@/types";
import { formatTimestamp } from "./utils";

function PageScopeUserCard({ user }: { user: PageScopeUserItem }) {
  const userInfo = user.user_info as Record<string, unknown> | null;
  const userName = userInfo?.name || userInfo?.first_name || "No name";
  const userAvatar = (userInfo?.profile_pic as string) || null;

  return (
    <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 hover:border-gray-300 dark:hover:border-slate-700 transition-colors">
      <div className="flex items-start gap-4">
        {userAvatar ? (
          <Image
            src={userAvatar}
            alt={String(userName)}
            width={48}
            height={48}
            className="rounded-full"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-slate-700 flex items-center justify-center text-gray-500 dark:text-slate-400 text-lg font-semibold">
            {String(userName).charAt(0).toUpperCase()}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-gray-900 dark:text-white truncate">{String(userName)}</h3>
            <span className="text-xs text-gray-500 dark:text-slate-400 bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded">
              PSID: {user.id}
            </span>
          </div>
          <div className="mt-2 space-y-1 text-sm text-gray-500 dark:text-slate-400">
            <p>
              <span className="text-gray-400 dark:text-slate-500">Page ID:</span>{" "}
              <span className="text-gray-600 dark:text-slate-300">{user.fan_page_id}</span>
            </p>
            <p>
              <span className="text-slate-500">Created:</span>{" "}
              <span className="text-slate-300">{formatTimestamp(user.created_at)}</span>
            </p>
            <p>
              <span className="text-slate-500">Updated:</span>{" "}
              <span className="text-slate-300">{formatTimestamp(user.updated_at)}</span>
            </p>
          </div>
          {userInfo && (
            <details className="mt-3">
              <summary className="text-xs text-gray-500 dark:text-slate-400 cursor-pointer hover:text-slate-300">
                View details
              </summary>
              <pre className="mt-2 p-3 bg-white dark:bg-slate-950 rounded text-xs text-gray-600 dark:text-slate-300 overflow-auto max-h-48">
                {JSON.stringify(userInfo, null, 2)}
              </pre>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}

export function PageScopeUsersTab({ pageId }: { pageId: string }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(20);

  const {
    data: usersData,
    isLoading: isLoadingUsers,
    isFetching: isFetchingUsers,
    error: usersError,
  } = useGetPageScopeUsersByPagesQuery(
    { pageIds: [pageId], page: currentPage, limit: pageSize },
    { skip: !pageId }
  );

  const users = usersData?.users || [];
  const total = usersData?.total || 0;
  const hasMore = usersData?.has_more || false;
  const totalPages = Math.ceil(total / pageSize);

  if (isLoadingUsers) {
    return (
      <div className="grid gap-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-32 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (usersError) {
    return (
      <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-6 text-red-100">
        <p className="font-semibold">Failed to load Page Scope Users.</p>
        <p className="text-sm mt-1">
          {getErrorMessage(
            usersError,
            "Please try again or check access permissions."
          )}
        </p>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-8 text-center">
        <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          No Page Scope Users
        </p>
        <p className="text-sm text-slate-400">
          This Fanpage has no Page Scope Users yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          Found <span className="font-semibold text-white">{total}</span>{" "}
          Page Scope Users
          {total > 0 && (
            <span className="ml-1">
              (trang {currentPage}/{totalPages})
            </span>
          )}
        </p>
        {isFetchingUsers && (
          <span className="text-xs text-slate-400">Loading...</span>
        )}
      </div>
      <div className="grid gap-4">
        {users.map((user) => (
          <PageScopeUserCard key={user.id} user={user} />
        ))}
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1 || isFetchingUsers}
            className="rounded-lg border border-gray-200 dark:border-slate-700 px-4 py-2 text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Previous
          </button>
          <span className="text-sm text-gray-500 dark:text-slate-400 px-4">
            Trang {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => p + 1)}
            disabled={!hasMore || isFetchingUsers}
            className="rounded-lg border border-gray-200 dark:border-slate-700 px-4 py-2 text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Sau →
          </button>
        </div>
      )}
    </div>
  );
}

