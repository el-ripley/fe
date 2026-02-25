"use client";

import { useState } from "react";
import Image from "next/image";
import { X, Sparkles, ChevronDown, ChevronUp, AlertCircle } from "lucide-react";
import type { AdContext } from "@/types/api";
import { useGetPostDetailQuery } from "@/lib/store/api";
import { getErrorMessage } from "@/lib/utils/errorHandler";

interface AdContextBannerProps {
  adContext: AdContext;
  pageId: string;
  onDismiss?: () => void;
}

export function AdContextBanner({ adContext, pageId, onDismiss }: AdContextBannerProps) {
  const [isDismissed, setIsDismissed] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Use post_id if available, otherwise fall back to ad_id
  const rawPostId = adContext.post_id || adContext.ad_id;
  
  // Format post_id as {page_id}_{post_id} for API call
  const fullPostId = rawPostId && pageId ? `${pageId}_${rawPostId}` : null;

  const {
    data: postDetail,
    isLoading: isPostDetailLoading,
    error: postDetailError,
    isFetching: isPostDetailFetching,
  } = useGetPostDetailQuery(
    { postId: fullPostId! },
    { skip: !fullPostId || !isExpanded }
  );

  const handleDismiss = () => {
    setIsDismissed(true);
    if (onDismiss) {
      onDismiss();
    }
  };

  const handleViewDetails = () => {
    if (!fullPostId) {
      return;
    }
    setIsExpanded(!isExpanded);
  };

  if (isDismissed) {
    return null;
  }

  const imageUrl = adContext.photo_url || adContext.video_url;

  return (
    <div className="px-2 py-2 md:px-4 md:py-2.5 bg-gray-100 dark:bg-slate-800/40 border-b border-gray-200 dark:border-slate-700/30">
      <div className="flex items-start gap-2 md:gap-3">
        {/* Product Image */}
        {imageUrl && (
          <div className="relative flex-shrink-0 w-10 h-10 md:w-14 md:h-14 rounded overflow-hidden bg-gray-200 dark:bg-slate-700/50 border border-slate-700/50">
            <Image
              src={imageUrl}
              alt="Ad image"
              width={56}
              height={56}
              className="object-cover w-full h-full"
            />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 mb-1 md:mb-1.5">
            <span className="text-xs md:text-sm text-gray-600 dark:text-slate-300">This is a reply to an ad</span>
            <Sparkles className="w-3 h-3 md:w-3.5 md:h-3.5 text-yellow-400 fill-yellow-400/20 flex-shrink-0" />
          </div>
          
          {adContext.ad_title && (
            <p className="text-xs md:text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 md:mb-1.5 line-clamp-2 leading-snug">
              {adContext.ad_title}
            </p>
          )}

          {/* View details link */}
          {fullPostId && (
            <button
              onClick={handleViewDetails}
              disabled={isPostDetailFetching}
              className="flex items-center gap-0.5 md:gap-1 text-[11px] md:text-xs font-medium text-blue-400 hover:text-blue-300 hover:underline transition-colors disabled:opacity-50"
            >
              View details
              {isExpanded ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
              {isPostDetailFetching && (
                <span className="ml-1 text-xs text-slate-400">Loading...</span>
              )}
            </button>
          )}
        </div>

        {/* Dismiss button */}
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 p-1 md:p-1.5 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-700/50 rounded transition-colors"
          aria-label="Dismiss ad context"
        >
          <X className="w-3.5 h-3.5 md:w-4 md:h-4" />
        </button>
      </div>

      {/* Expanded Post Detail */}
      {isExpanded && fullPostId && (
        <div className="mt-3 pt-3 border-t border-slate-700/30">
          {isPostDetailLoading && !postDetail ? (
            <div className="text-xs text-slate-400">Loading post details...</div>
          ) : postDetailError ? (
            <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-2">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-red-300 mb-1">
                  Failed to load post details
                </p>
                <p className="text-xs text-red-400/80">
                  {getErrorMessage(postDetailError, "An error occurred while loading data.")}
                </p>
              </div>
            </div>
          ) : postDetail?.message ? (
            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-500 dark:text-slate-400 mb-1">Post content:</p>
              <div className="rounded-lg border border-gray-200 dark:border-slate-700/50 bg-gray-100 dark:bg-slate-900/40 p-3">
                <p className="text-sm text-gray-700 dark:text-slate-200 whitespace-pre-wrap break-words">
                  {postDetail.message}
                </p>
              </div>
              {postDetail.permalink_url && (
                <a
                  href={postDetail.permalink_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 hover:underline"
                >
                  View on Facebook
                </a>
              )}
            </div>
          ) : (
            <div className="text-xs text-slate-400">
              This post has no text content.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
