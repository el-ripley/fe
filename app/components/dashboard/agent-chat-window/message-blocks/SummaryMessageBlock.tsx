"use client";

import React, { useState } from "react";
import { MessageStatus } from "./MessageBlock";

interface SummaryMessageBlockProps {
  content: unknown;
  status?: MessageStatus;
  timestamp?: string;
  isHidden?: boolean;
  defaultCollapsed?: boolean;
}

export function SummaryMessageBlock({
  content,
  status = "completed",
  timestamp,
  isHidden,
  defaultCollapsed = true
}: SummaryMessageBlockProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  if (isHidden) return null;

  const contentStr = typeof content === "string" ? content : String(content);
  const hasContent = contentStr && contentStr.trim().length > 0;

  return (
    <div className="rounded bg-gray-100 dark:bg-slate-700/20 transition-colors">
      {/* Collapsed view (1 row) */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex items-center justify-between py-2 px-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-slate-700/30 transition-colors rounded"
        type="button"
      >
        <div className="flex items-center gap-2">
          <span className="text-gray-600 dark:text-slate-300">📝</span>
          <span className="text-sm text-gray-700 dark:text-slate-300">Summary</span>
          {timestamp && (
            <span className="text-[11px] text-gray-500 dark:text-slate-500">{timestamp}</span>
          )}
        </div>
        <svg
          className={`h-4 w-4 text-gray-500 dark:text-slate-400 transition-transform ${isCollapsed ? "" : "rotate-90"}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Expanded content */}
      {!isCollapsed && (
        <div className="px-3 pb-3">
          <div className="border-t border-gray-300 dark:border-slate-600/30 pt-3">
            {hasContent ? (
              <p className="text-sm text-gray-700 dark:text-slate-300/90 whitespace-pre-wrap">
                {contentStr}
              </p>
            ) : (
              <p className="text-xs italic text-gray-500 dark:text-slate-500">No summary content</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

