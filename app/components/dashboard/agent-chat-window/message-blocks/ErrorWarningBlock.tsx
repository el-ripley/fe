"use client";

import React from "react";
import { MessageBlock } from "./MessageBlock";

interface ErrorWarningBlockProps {
  type: "error" | "warning";
  title: string;
  message: string;
  code?: string;
  timestamp?: string;
  hasPartialContent?: boolean;
}

export function ErrorWarningBlock({
  type,
  title,
  message,
  code,
  timestamp,
  hasPartialContent
}: ErrorWarningBlockProps) {
  return (
    <MessageBlock
      type={type}
      status="failed"
      timestamp={timestamp}
      label={title}
    >
      <div className="space-y-2">
        {/* Error/Warning Icon and Title */}
        <div className="flex items-start gap-2">
          <svg
            className={`flex-shrink-0 h-5 w-5 mt-0.5 ${
              type === "error" ? "text-red-400" : "text-yellow-400"
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <div className="flex-1">
            <p className={`text-sm font-medium ${
              type === "error" ? "text-red-200" : "text-yellow-200"
            }`}>
              {message}
            </p>
          </div>
        </div>

        {/* Error Code */}
        {code && (
          <div className={`text-xs rounded-md px-2 py-1 font-mono ${
            type === "error" 
              ? "bg-red-500/10 text-red-300 border border-red-500/30" 
              : "bg-yellow-500/10 text-yellow-300 border border-yellow-500/30"
          }`}>
            Code: {code}
          </div>
        )}

        {/* Partial Content Notice */}
        {type === "warning" && hasPartialContent && (
          <p className="text-xs text-yellow-300/80 italic">
            Partial content has been preserved above.
          </p>
        )}

        {/* Help Text */}
        {type === "error" && (
          <p className="text-xs text-slate-400 italic">
            The agent run was stopped. Please try again or contact support if the issue persists.
          </p>
        )}
      </div>
    </MessageBlock>
  );
}

