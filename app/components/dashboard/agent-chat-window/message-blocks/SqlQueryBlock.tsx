"use client";

import React, { useState } from "react";
import { MessageStatus } from "./MessageBlock";

const DESCRIPTION_TRUNCATE_LENGTH = 55;

interface SqlQueryBlockProps {
  arguments?: Record<string, unknown> | null;
  result?: unknown | null;
  status?: MessageStatus;
  timestamp?: string;
  isHidden?: boolean;
  defaultCollapsed?: boolean;
}

const truncateDescription = (text: string, maxLen: number): string => {
  if (!text || text.length <= maxLen) return text;
  return text.slice(0, maxLen).trim() + "…";
};

const getSqlQueryArgs = (args: Record<string, unknown> | null | undefined) => {
  if (!args) return { mode: "read" as const, description: "", sqls: [] };
  const mode = (args.mode === "write" ? "write" : "read") as "read" | "write";
  const description = typeof args.description === "string" ? args.description : "";
  const sqls = Array.isArray(args.sqls) ? args.sqls : [];
  return { mode, description, sqls };
};

const getResultSuccess = (result: unknown): boolean | null => {
  if (result === null || result === undefined) return null;
  if (typeof result === "object" && result !== null && "success" in result) {
    return Boolean((result as Record<string, unknown>).success);
  }
  return null;
};

export function SqlQueryBlock({
  arguments: args,
  result,
  status = "completed",
  timestamp,
  isHidden,
  defaultCollapsed = true,
}: SqlQueryBlockProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  const hasResult = result !== null && result !== undefined;
  const isExecuting = status === "in_progress" || status === "streaming";
  const { mode, description } = getSqlQueryArgs(
    args as Record<string, unknown> | null
  );
  const resultSuccess = getResultSuccess(result);
  const truncatedDesc = truncateDescription(description, DESCRIPTION_TRUNCATE_LENGTH);

  if (isHidden) return null;

  const isRead = mode === "read";

  return (
    <div className="rounded bg-gray-100 dark:bg-slate-700/20 transition-colors">
      {/* Header row - always visible */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex items-center justify-between py-2 px-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-slate-700/30 transition-colors rounded gap-2"
        type="button"
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {/* Database icon - distinct from generic tool */}
          <svg
            className="h-4 w-4 flex-shrink-0 text-gray-600 dark:text-slate-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
          </svg>
          {/* Mode badge */}
          <span
            className={`flex-shrink-0 px-1.5 py-0.5 rounded text-[10px] font-medium ${
              isRead
                ? "bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300"
                : "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300"
            }`}
          >
            {isRead ? "Read" : "Write"}
          </span>
          {/* Status on item: ✓ success or ✗ failed (icon only) */}
          {!isExecuting && hasResult && resultSuccess === true && (
            <svg
              className="h-4 w-4 flex-shrink-0 text-emerald-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
          {!isExecuting && hasResult && resultSuccess === false && (
            <svg
              className="h-4 w-4 flex-shrink-0 text-red-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          )}
          {/* Loading indicator */}
          {isExecuting && (
            <svg
              className="h-3.5 w-3.5 flex-shrink-0 animate-spin text-gray-500 dark:text-slate-400"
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
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          )}
          {/* Truncated description on item (always truncated in header) */}
          {description && (
            <span className="text-xs text-gray-600 dark:text-slate-500 truncate ml-1">
              {truncatedDesc}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {timestamp && (
            <span className="text-[11px] text-gray-500 dark:text-slate-500">{timestamp}</span>
          )}
          <svg
            className={`h-4 w-4 text-gray-500 dark:text-slate-400 transition-transform ${
              isCollapsed ? "" : "rotate-90"
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>
      </button>

      {/* Expanded content */}
      {!isCollapsed && (
        <div className="px-3 pb-3">
          <div className="border-t border-gray-300 dark:border-slate-600/30 pt-3">
            <div className="space-y-3">
              {/* Full description when expanded - no label */}
              {description && (
                <p className="text-sm text-gray-700 dark:text-slate-200">{description}</p>
              )}

              {/* Loading state */}
              {isExecuting && (
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-300">
                  <svg
                    className="h-4 w-4 animate-spin"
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
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  <span>Executing query...</span>
                </div>
              )}

              {/* Success/Failure status - minimal inline */}
              {hasResult && status === "completed" && resultSuccess !== null && (
                <div className="flex items-center gap-1.5">
                  {resultSuccess ? (
                    <>
                      <svg
                        className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-xs text-emerald-400">success</span>
                    </>
                  ) : (
                    <>
                      <svg
                        className="h-3.5 w-3.5 text-red-400 flex-shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                      <span className="text-xs text-red-400">failed</span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
