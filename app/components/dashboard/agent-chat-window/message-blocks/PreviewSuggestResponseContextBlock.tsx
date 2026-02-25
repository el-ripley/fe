"use client";

import React, { useState } from "react";
import { MessageStatus } from "./MessageBlock";

interface PreviewSuggestResponseContextBlockProps {
  arguments?: Record<string, unknown> | null;
  result?: unknown | null;
  status?: MessageStatus;
  timestamp?: string;
  isHidden?: boolean;
  defaultCollapsed?: boolean;
}

const getResultData = (result: unknown) => {
  if (!result || typeof result !== "object") return null;
  const obj = result as Record<string, unknown>;
  const success = Boolean(obj.success);
  const contextPreview =
    typeof obj.context_preview === "string" ? obj.context_preview : "";
  return { success, contextPreview };
};

/** Highlights XML-like tags in the context preview for better readability */
function ContextPreviewContent({ content }: { content: string }) {
  // Split by XML tags and render with highlighting
  const parts = content.split(/(<[^>]+>)/g);

  return (
    <div className="font-mono text-[12px] leading-snug text-slate-200 whitespace-pre-wrap break-words">
      {parts.map((part, i) => {
        if (part.startsWith("<") && part.endsWith(">")) {
          const isClosing = part.startsWith("</");
          return (
            <span
              key={i}
              className={
                isClosing
                  ? "text-cyan-400/90"
                  : "text-cyan-300 font-medium"
              }
            >
              {part}
            </span>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </div>
  );
}

export function PreviewSuggestResponseContextBlock({
  result,
  status = "completed",
  timestamp,
  isHidden,
  defaultCollapsed = true,
}: PreviewSuggestResponseContextBlockProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  const hasResult = result !== null && result !== undefined;
  const isExecuting = status === "in_progress" || status === "streaming";
  const resultData = hasResult ? getResultData(result) : null;
  const isSuccess = resultData?.success ?? false;
  const contextPreview = resultData?.contextPreview ?? "";
  const hasContextPreview = isSuccess && contextPreview.length > 0;

  if (isHidden) return null;

  return (
    <div className="rounded bg-slate-700/20 transition-colors">
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex items-center justify-between py-2 px-3 cursor-pointer hover:bg-slate-700/30 transition-colors rounded gap-2"
        type="button"
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {/* Eye icon for preview */}
          <svg
            className="h-4 w-4 flex-shrink-0 text-slate-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            />
          </svg>
          <span className="text-sm text-slate-300">Context preview</span>
          {isExecuting && (
            <svg
              className="h-3.5 w-3.5 flex-shrink-0 animate-spin text-slate-400"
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
          {/* No success/failed icon on collapsed header - only show failed state when expanded */}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {timestamp && (
            <span className="text-[11px] text-slate-500">{timestamp}</span>
          )}
          <svg
            className={`h-4 w-4 text-slate-400 transition-transform ${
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

      {!isCollapsed && (
        <div className="px-3 pb-3">
          <div className="border-t border-slate-600/30 pt-3">
            <div className="space-y-3">
              {isExecuting && (
                <div className="flex items-center gap-2 text-sm text-slate-300">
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
                  <span>Loading context...</span>
                </div>
              )}

              {hasContextPreview && (
                <div className="rounded-lg border border-slate-700/60 bg-slate-900/50 overflow-hidden">
                  <div className="max-h-[260px] overflow-y-auto overflow-x-auto p-3">
                    <ContextPreviewContent content={contextPreview} />
                  </div>
                </div>
              )}

              {!isSuccess && hasResult && (
                <div className="flex items-center gap-2 rounded-md px-3 py-2 text-sm bg-red-500/15 text-red-300 border border-red-500/30">
                  <svg
                    className="h-4 w-4 flex-shrink-0"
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
                  <span>failed</span>
                </div>
              )}

              {hasResult && !hasContextPreview && !isExecuting && !isSuccess && (
                <p className="text-xs italic text-slate-500">
                  No context preview available.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
