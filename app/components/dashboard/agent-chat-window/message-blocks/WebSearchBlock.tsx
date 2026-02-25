"use client";

import React, { useState } from "react";
import { MessageStatus } from "./MessageBlock";

interface WebSearchBlockProps {
  action?: {
    type?: string;
    query?: string;
    domains?: string[];
  };
  status?: MessageStatus;
  timestamp?: string;
  isHidden?: boolean;
  defaultCollapsed?: boolean;
}

export function WebSearchBlock({
  action,
  status = "completed",
  timestamp,
  isHidden,
  defaultCollapsed = true
}: WebSearchBlockProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const isSearching = status === "in_progress" || status === "streaming";

  if (isHidden) return null;

  const getActionLabel = () => {
    if (isSearching) return "Searching...";
    if (action?.type === "search") return "Web Search";
    if (action?.type === "open_page") return "Opened Page";
    if (action?.type === "find_in_page") return "Found in Page";
    return "Web Search";
  };

  return (
    <div className="rounded bg-gray-100 dark:bg-slate-700/20 transition-colors">
      {/* Collapsed view (1 row) */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex items-center justify-between py-2 px-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-slate-700/30 transition-colors rounded"
        type="button"
      >
        <div className="flex items-center gap-2">
          <span className="text-gray-600 dark:text-slate-300">🔍</span>
          <span className="text-sm text-gray-700 dark:text-slate-300">{getActionLabel()}</span>
          {isSearching && (
            <svg
              className="h-3.5 w-3.5 animate-spin text-amber-400"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
          {action?.query && isCollapsed && (
            <span className="text-xs text-gray-600 dark:text-slate-400/70 truncate max-w-xs">
              &ldquo;{action.query}&rdquo;
            </span>
          )}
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
            <div className="space-y-2">
              {/* Searching State */}
              {isSearching && (
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-300">
                  <svg
                    className="h-4 w-4 animate-spin text-gray-500 dark:text-slate-400"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    ></path>
                  </svg>
                  <span>Searching...</span>
                </div>
              )}

              {/* Query */}
              {action?.query && (
                <div className="rounded-md bg-gray-200 dark:bg-slate-800/50 border border-gray-300 dark:border-slate-600/40 p-2">
                  <p className="text-xs text-gray-600 dark:text-slate-400 mb-1">Query:</p>
                  <p className="text-sm text-gray-800 dark:text-slate-300 font-medium">{action.query}</p>
                </div>
              )}
              
              {/* Domains */}
              {action?.domains && action.domains.length > 0 && (
                <div>
                  <p className="text-xs text-gray-600 dark:text-slate-400 mb-1">Domains:</p>
                  <div className="flex flex-wrap gap-1">
                    {action.domains.map((domain, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-0.5 rounded-full bg-gray-200 dark:bg-slate-700/40 text-gray-700 dark:text-slate-300 border border-gray-300 dark:border-slate-600/40"
                      >
                        {domain}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* No Action Data */}
              {!isSearching && !action && (
                <p className="text-sm text-gray-600 dark:text-slate-300 italic">No search data available</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

