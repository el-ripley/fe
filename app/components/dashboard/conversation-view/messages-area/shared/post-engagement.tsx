"use client";

import React from "react";
import type { PostInfo } from "@/types/api/comments.api";

interface PostEngagementProps {
  post: PostInfo;
}

/**
 * Component to display post engagement metrics (reactions, shares, comments)
 */
export function PostEngagement({ post }: PostEngagementProps) {
  const hasReactions = post.reaction_total_count > 0;
  const hasShares = post.share_count > 0;
  const hasComments = post.comment_count > 0;

  // If no engagement, don't render
  if (!hasReactions && !hasShares && !hasComments) {
    return null;
  }

  return (
    <div className="flex items-center gap-4 pt-2 mt-2 border-t border-slate-700/50">
      {/* Reactions Summary */}
      {hasReactions && (
        <div className="flex items-center gap-2">
          <div className="flex items-center -space-x-1">
            {/* Reaction icons in priority order (most common first) */}
            {post.reaction_like_count > 0 && (
              <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center border-2 border-slate-800 text-xs">
                👍
              </div>
            )}
            {post.reaction_love_count > 0 && (
              <div className="w-5 h-5 rounded-full bg-red-600 flex items-center justify-center border-2 border-slate-800 text-xs">
                ❤️
              </div>
            )}
            {post.reaction_haha_count > 0 && (
              <div className="w-5 h-5 rounded-full bg-yellow-600 flex items-center justify-center border-2 border-slate-800 text-xs">
                😂
              </div>
            )}
            {post.reaction_wow_count > 0 && (
              <div className="w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center border-2 border-slate-800 text-xs">
                😮
              </div>
            )}
            {post.reaction_sad_count > 0 && (
              <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center border-2 border-slate-800 text-xs">
                😢
              </div>
            )}
            {post.reaction_angry_count > 0 && (
              <div className="w-5 h-5 rounded-full bg-red-700 flex items-center justify-center border-2 border-slate-800 text-xs">
                😠
              </div>
            )}
            {post.reaction_care_count > 0 && (
              <div className="w-5 h-5 rounded-full bg-yellow-500 flex items-center justify-center border-2 border-slate-800 text-xs">
                🤗
              </div>
            )}
          </div>
          <span className="text-xs text-slate-400">
            {post.reaction_total_count}
          </span>
        </div>
      )}

      {/* Comments Count */}
      {hasComments && (
        <div className="flex items-center gap-1.5">
          <svg
            className="w-4 h-4 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span className="text-xs text-slate-400">{post.comment_count}</span>
        </div>
      )}

      {/* Shares Count */}
      {hasShares && (
        <div className="flex items-center gap-1.5">
          <svg
            className="w-4 h-4 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
            />
          </svg>
          <span className="text-xs text-slate-400">{post.share_count}</span>
        </div>
      )}

      {/* Data freshness indicator (optional) */}
      {post.engagement_fetched_at && (
        <div className="ml-auto">
          <span className="text-xs text-slate-500" title={`Last updated: ${new Date(post.engagement_fetched_at * 1000).toLocaleString()}`}>
            {(() => {
              const now = Math.floor(Date.now() / 1000);
              const diff = now - post.engagement_fetched_at;
              const hours = Math.floor(diff / 3600);
              if (hours < 1) return "Just now";
              if (hours < 24) return `${hours}h ago`;
              const days = Math.floor(hours / 24);
              return `${days}d ago`;
            })()}
          </span>
        </div>
      )}
    </div>
  );
}

