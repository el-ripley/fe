"use client";

import React, { useState } from "react";
import { MessageStatus } from "./MessageBlock";

interface ToolCallBlockProps {
  toolName: string;
  arguments?: Record<string, unknown> | null;
  result?: unknown | null;
  status?: MessageStatus;
  timestamp?: string;
  isHidden?: boolean;
  defaultCollapsed?: boolean;
}

const prettyPrint = (value: unknown): string => {
  if (value === undefined) return "undefined";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value ?? null, null, 2);
  } catch {
    return String(value);
  }
};

const renderJsonBlock = (value: unknown, title: string) => (
  <div className="mt-2 min-w-0">
    <p className="text-xs text-gray-600 dark:text-slate-400 mb-1">{title}</p>
    <pre className="w-full max-w-full overflow-x-auto overflow-y-auto rounded-md border border-gray-300 dark:border-slate-700/60 bg-gray-100 dark:bg-slate-900/70 p-2 md:p-3 text-[11px] md:text-xs font-mono leading-relaxed text-gray-800 dark:text-slate-200 whitespace-pre-wrap break-words">
      {prettyPrint(value)}
    </pre>
  </div>
);

export function ToolCallBlock({
  toolName,
  arguments: args,
  result,
  status = "completed",
  timestamp,
  isHidden,
  defaultCollapsed = true
}: ToolCallBlockProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  
  const hasResult = result !== null && result !== undefined;
  const isExecuting = status === "in_progress" || status === "streaming";

  if (isHidden) return null;

  return (
    <div className="rounded bg-gray-100 dark:bg-slate-700/20 transition-colors">
      {/* Collapsed view (1 row) */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex items-center justify-between py-2 px-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-slate-700/30 transition-colors rounded"
        type="button"
      >
        <div className="flex items-center gap-2">
          <span className="text-gray-600 dark:text-slate-300">🔧</span>
          <span className="text-sm text-gray-700 dark:text-slate-300">{toolName}</span>
          {isExecuting && (
            <span className="flex items-center gap-1.5 text-amber-400">
              <svg
                className="h-3.5 w-3.5 animate-spin"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span className="text-xs">Executing...</span>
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
            <div className="space-y-3">
              {/* In Progress State */}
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
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    ></path>
                  </svg>
                  <span>Executing tool...</span>
                </div>
              )}

              {/* Arguments */}
              {args && Object.keys(args).length > 0 && (
                renderJsonBlock(args, "Arguments")
              )}

              {/* Result */}
              {hasResult && status === "completed" && (
                renderJsonBlock(result, "Result")
              )}

              {/* No Arguments */}
              {(!args || Object.keys(args).length === 0) && !isExecuting && (
                <p className="text-xs italic text-gray-500 dark:text-slate-500">
                  No arguments supplied.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

