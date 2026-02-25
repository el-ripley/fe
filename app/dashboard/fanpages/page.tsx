"use client";

import Link from "next/link";
import { useMemo } from "react";

import ProtectedRoute from "../../components/ProtectedRoute";
import { DashboardHeader } from "../../components/dashboard/header/dashboard-header";
import { FanpageCard } from "../../components/dashboard/fanpages/FanpageCard";
import { useGetMyFacebookPagesQuery } from "@/lib/store/api";
import { getErrorMessage } from "@/lib/utils/errorHandler";

function FanpagesManagementContent() {
  const {
    data: pagesData,
    isLoading,
    refetch,
    error,
  } = useGetMyFacebookPagesQuery();

  const pages = useMemo(() => pagesData?.pages || [], [pagesData]);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">
      <DashboardHeader />

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-4 md:space-y-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 md:gap-3">
            <Link
              href="/dashboard"
              className="rounded-lg border border-gray-200 dark:border-slate-700 p-1.5 md:p-2 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Back to dashboard"
            >
              ←
            </Link>
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
              Fanpages
            </h1>
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-4">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="h-44 rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/40 bg-red-50 dark:bg-red-500/10 p-6 text-red-800 dark:text-red-100">
            <p className="font-semibold">Failed to load Fanpage list.</p>
            <p className="text-sm mt-1">
              {getErrorMessage(error, "Please try again or check access permissions.")}
            </p>
            <button
              onClick={() => refetch()}
              className="mt-3 rounded-lg border border-red-400/60 px-3 py-2 text-sm text-red-700 dark:text-red-100 hover:bg-red-500/20 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : pages.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-6 text-center space-y-2">
            <p className="text-lg font-semibold text-gray-900 dark:text-white">No Fanpages yet.</p>
            <p className="text-sm text-gray-500 dark:text-slate-400">
              Make sure you have granted pages_show_list, pages_messaging permissions and log in again.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 md:gap-4">
            {pages.map((page) => (
              <FanpageCard key={page.page_id} page={page} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function FanpagesManagementPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <FanpagesManagementContent />
    </ProtectedRoute>
  );
}

