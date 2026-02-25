"use client";

import React, { useState } from "react";

interface SuggestResponseThinkingBlockProps {
  content: string;
  status: "idle" | "streaming" | "completed";
  defaultCollapsed?: boolean;
}

export function SuggestResponseThinkingBlock({
  content,
  status = "idle",
  defaultCollapsed = true,
}: SuggestResponseThinkingBlockProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  const hasContent = content && content.trim().length > 0;
  const displayContent = hasContent ? content : "(thinking…)";
  // Only show "Thinking..." if there's no content AND status indicates it's still in progress
  // If content exists, always show it regardless of status (content takes priority)
  const isThinking = !hasContent && (status === "streaming");
  // Show streaming indicator when status is streaming (even if has content)
  const isStreaming = status === "streaming";

  return (
    <div className="rounded bg-slate-700/20 transition-colors">
      {/* Collapsed view (1 row) */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex items-center justify-between py-2 px-3 cursor-pointer hover:bg-slate-700/30 transition-colors rounded"
        type="button"
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {/* Brain icon */}
          <svg
            className="h-4 w-4 text-slate-300 flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z"
            />
          </svg>
          <span className="text-sm text-slate-300 flex-shrink-0">Agent Reasoning</span>
          {/* Show preview text when collapsed and has content */}
          {isCollapsed && hasContent && (
            <span className="text-xs text-slate-400 truncate flex-1 min-w-0">
              {content.substring(0, 50)}{content.length > 50 ? "..." : ""}
            </span>
          )}
          {/* Show loading indicator when collapsed and thinking (no content yet) */}
          {isCollapsed && isThinking && (
            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-slate-400 flex-shrink-0"></div>
          )}
        </div>
        <svg
          className={`h-4 w-4 text-slate-400 transition-transform ${isCollapsed ? "" : "rotate-90"}`}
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
          <div className="border-t border-slate-600/30 pt-3">
            {isThinking ? (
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
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  ></path>
                </svg>
                <span>Thinking...</span>
              </div>
            ) : (
              <div className="space-y-2">
                {/* Add max-height and overflow for long content to prevent layout breaking */}
                <div className="max-h-96 overflow-y-auto">
                  <p className="font-mono text-sm text-slate-300/90 whitespace-pre-wrap break-words">
                    {displayContent}
                    {/* Show typing cursor when streaming */}
                    {isStreaming && hasContent && (
                      <span className="inline-block w-0.5 h-4 bg-blue-400 animate-pulse ml-0.5 align-middle"></span>
                    )}
                  </p>
                </div>
                {/* Show loading indicator below content when streaming but no content yet */}
                {isStreaming && !hasContent && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <svg
                      className="h-3 w-3 animate-spin"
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
                    <span>Streaming thinking...</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
