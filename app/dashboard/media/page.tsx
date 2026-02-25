"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import Image from "next/image";

import ProtectedRoute from "../../components/ProtectedRoute";
import { DashboardHeader } from "../../components/dashboard/header/dashboard-header";
import {
  useListMediaQuery,
  useDeleteMediaMutation,
} from "@/lib/store/api";
import { customToast } from "@/lib/utils/toast";
import { getErrorMessage } from "@/lib/utils/errorHandler";
import type { MediaItemResponse } from "@/types";

const PAGE_SIZE = 20;

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
};

const formatDateTime = (value?: number | null) => {
  if (!value) return "—";
  return new Date(value).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function MediaItemCard({
  item,
  isSelected,
  onSelect,
}: {
  item: MediaItemResponse;
  isSelected: boolean;
  onSelect: (id: string) => void;
}) {
  const isImage = item.media_type === "image";
  const isOrphaned = item.prompts.length === 0;

  return (
    <div
      className={`rounded-xl border ${
        isSelected
          ? "border-blue-500 bg-blue-500/10"
          : "border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60"
      } p-3 md:p-4 cursor-pointer transition-colors hover:bg-gray-100 dark:hover:bg-slate-900/80`}
      onClick={() => onSelect(item.id)}
    >
      <div className="flex gap-3 md:gap-4">
        {/* Thumbnail */}
        <div className="flex-shrink-0">
          {isImage ? (
            <div className="relative w-16 h-16 md:w-24 md:h-24 rounded-lg overflow-hidden border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-950">
              <Image
                src={item.s3_url}
                alt={item.description || "Media"}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          ) : (
            <div className="w-16 h-16 md:w-24 md:h-24 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-950 flex items-center justify-center">
              <svg
                className="w-6 h-6 md:w-8 md:h-8 text-gray-400 dark:text-slate-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {item.description || "No description"}
                </p>
                {isOrphaned && (
                  <span className="flex-shrink-0 rounded-full bg-amber-500/20 px-2 py-0.5 text-xs text-amber-600 dark:text-amber-300">
                    Orphaned
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-slate-400 font-mono truncate">
                {item.id}
              </p>
            </div>
            <div className="flex-shrink-0">
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onSelect(item.id)}
                className="w-4 h-4 rounded border-gray-300 dark:border-slate-600 bg-gray-100 dark:bg-slate-800 text-blue-600 focus:ring-blue-500"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-gray-400 dark:text-slate-500">Type:</span>{" "}
              <span className="text-gray-600 dark:text-slate-300">{item.media_type}</span>
            </div>
            <div>
              <span className="text-gray-400 dark:text-slate-500">Size:</span>{" "}
              <span className="text-gray-600 dark:text-slate-300">
                {formatFileSize(item.file_size_bytes)}
              </span>
            </div>
            <div>
              <span className="text-gray-400 dark:text-slate-500">Policy:</span>{" "}
              <span className="text-gray-600 dark:text-slate-300">{item.retention_policy}</span>
            </div>
            <div>
              <span className="text-gray-400 dark:text-slate-500">Prompts:</span>{" "}
              <span className="text-gray-600 dark:text-slate-300">{item.prompts.length}</span>
            </div>
          </div>

          {item.prompts.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {item.prompts.map((prompt, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-blue-500/40 bg-blue-500/10 px-2 py-0.5 text-xs text-blue-700 dark:text-blue-200"
                >
                  {prompt.prompt_type}: {prompt.prompt_id.slice(0, 8)}...
                </span>
              ))}
            </div>
          )}

          <div className="mt-2 text-xs text-gray-400 dark:text-slate-500">
            Created: {formatDateTime(item.created_at)}
          </div>
        </div>
      </div>
    </div>
  );
}

function MediaManagementContent() {
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [dangling, setDangling] = useState<boolean | null>(true); // Default to true as requested

  const {
    data: mediaData,
    isLoading: isMediaLoading,
    isFetching: isMediaFetching,
    error: mediaError,
    refetch: refetchMedia,
  } = useListMediaQuery({
    dangling,
    page,
    limit: PAGE_SIZE,
  });

  const [deleteMedia, { isLoading: isDeleting }] = useDeleteMediaMutation();

  const totalPages = useMemo(() => {
    if (!mediaData) return 1;
    return Math.ceil(mediaData.total / PAGE_SIZE);
  }, [mediaData]);

  const handleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    if (!mediaData) return;
    if (selectedIds.size === mediaData.media.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(mediaData.media.map((item) => item.id)));
    }
  };

  const handleDelete = async () => {
    if (selectedIds.size === 0) {
      customToast.error("Please select at least one media to delete.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedIds.size} selected media? This action cannot be undone.`
    );

    if (!confirmed) return;

    const toastId = customToast.loading("Deleting media...");
    try {
      const result = await deleteMedia({
        ids: Array.from(selectedIds),
      }).unwrap();

      customToast.success(
        `Deleted ${result.deleted_count} media. Quota decreased by ${formatFileSize(result.quota_decreased_bytes)}.`
      );
      setSelectedIds(new Set());
      refetchMedia();
    } catch (error) {
      customToast.error(
        getErrorMessage(error, "Failed to delete media. Please try again.")
      );
    } finally {
      customToast.dismiss(toastId);
    }
  };

  const handleFilterChange = (value: boolean | null) => {
    setDangling(value);
    setPage(1);
    setSelectedIds(new Set());
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">
      <DashboardHeader />

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6 md:space-y-8">
        <div className="flex items-center gap-2 md:gap-3">
          <Link
            href="/dashboard"
            className="rounded-lg border border-gray-200 dark:border-slate-700 p-1.5 md:p-2 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Back to dashboard"
          >
            ←
          </Link>
          <h1 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
            Media Management
          </h1>
        </div>

        {/* Filters and Actions */}
        <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 md:p-6 shadow-lg shadow-gray-200/50 dark:shadow-slate-900/30">
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-3 md:gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 md:gap-4">
              <label className="text-xs md:text-sm font-medium text-gray-600 dark:text-slate-300">
                Filter:
              </label>
              <div className="flex flex-wrap gap-1.5 md:gap-2">
                <button
                  onClick={() => handleFilterChange(true)}
                  className={`rounded-lg px-2.5 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-medium transition-colors ${
                    dangling === true
                      ? "bg-blue-600 text-white"
                      : "border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                  }`}
                >
                  Orphaned only
                </button>
                <button
                  onClick={() => handleFilterChange(false)}
                  className={`rounded-lg px-2.5 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-medium transition-colors ${
                    dangling === false
                      ? "bg-blue-600 text-white"
                      : "border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                  }`}
                >
                  With prompts
                </button>
                <button
                  onClick={() => handleFilterChange(null)}
                  className={`rounded-lg px-2.5 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-medium transition-colors ${
                    dangling === null
                      ? "bg-blue-600 text-white"
                      : "border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                  }`}
                >
                  All
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <button
                onClick={() => refetchMedia()}
                disabled={isMediaFetching}
                className="rounded-lg border border-gray-200 dark:border-slate-700 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
              >
                {isMediaFetching ? "Loading..." : "Refresh"}
              </button>
              {selectedIds.size > 0 && (
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="rounded-lg bg-red-600 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-medium text-white hover:bg-red-500 transition-colors disabled:opacity-50"
                >
                  {isDeleting
                    ? "Deleting..."
                    : `Delete ${selectedIds.size} selected`}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Media List */}
        <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 md:p-6 shadow-lg shadow-gray-200/50 dark:shadow-slate-900/30 space-y-4 md:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wide text-blue-600 dark:text-blue-400">
                Media List
              </p>
              <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
                Media list
              </h2>
              {mediaData && (
                <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                  Total: {mediaData.total} media
                </p>
              )}
            </div>
            {mediaData && mediaData.media.length > 0 && (
              <button
                onClick={handleSelectAll}
                className="rounded-lg border border-gray-200 dark:border-slate-700 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors flex-shrink-0"
              >
                {selectedIds.size === mediaData.media.length
                  ? "Deselect all"
                  : "Select all"}
              </button>
            )}
          </div>

          {isMediaLoading && !mediaData ? (
            <div className="grid gap-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="h-32 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-900/40 animate-pulse"
                />
              ))}
            </div>
          ) : mediaError ? (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 md:p-6 text-red-800 dark:text-red-100">
              <p className="font-semibold">Failed to load media list.</p>
              <p className="text-sm mt-1">
                {getErrorMessage(mediaError, "The server may be temporarily unavailable. Please try again.")}
              </p>
              <button
                type="button"
                onClick={() => refetchMedia()}
                className="mt-3 rounded-lg border border-red-400/60 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm text-red-700 dark:text-red-100 hover:bg-red-500/20 transition-colors"
              >
                Retry
              </button>
            </div>
          ) : mediaData && mediaData.media.length > 0 ? (
            <>
              <div className="grid gap-4">
                {mediaData.media.map((item) => (
                  <MediaItemCard
                    key={item.id}
                    item={item}
                    isSelected={selectedIds.has(item.id)}
                    onSelect={handleSelect}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-2 md:gap-3 text-xs md:text-sm text-gray-600 dark:text-slate-300">
                  <div>
                    Page {page} / {totalPages} · {mediaData.total} media
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page <= 1}
                      className="rounded-lg border border-gray-200 dark:border-slate-700 px-2.5 py-1 md:px-3 md:py-1 text-xs md:text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page >= totalPages}
                      className="rounded-lg border border-gray-200 dark:border-slate-700 px-2.5 py-1 md:px-3 md:py-1 text-xs md:text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-gray-300 dark:border-slate-700 p-6 text-center text-sm text-gray-500 dark:text-slate-400">
              {dangling === true
                ? "No orphaned media."
                : dangling === false
                  ? "No media is used by any prompts."
                  : "No media."}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function MediaManagementPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <MediaManagementContent />
    </ProtectedRoute>
  );
}

