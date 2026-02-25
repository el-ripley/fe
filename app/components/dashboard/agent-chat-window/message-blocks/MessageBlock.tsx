"use client";

import React from "react";

export type MessageStatus = "streaming" | "in_progress" | "completed" | "failed";
export type MessageType = "user" | "thinking" | "tool" | "web_search" | "assistant" | "summarization" | "error" | "warning";

interface MessageBlockProps {
  type: MessageType;
  status?: MessageStatus;
  timestamp?: string;
  children: React.ReactNode;
  className?: string;
  label?: string;
  isHidden?: boolean;
}

const STATUS_ICONS: Record<MessageStatus, { icon: React.ReactNode; className: string }> = {
  streaming: {
    icon: (
      <svg className="h-3 w-3 animate-pulse" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="10" />
      </svg>
    ),
    className: "text-blue-400"
  },
  in_progress: {
    icon: (
      <svg className="h-3 w-3 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
      </svg>
    ),
    className: "text-amber-400"
  },
  completed: {
    icon: (
      <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    ),
    className: "text-emerald-400"
  },
  failed: {
    icon: (
      <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    className: "text-red-400"
  }
};

const TYPE_STYLES: Record<MessageType, string> = {
  user: "border-l-2 border-l-blue-500 bg-blue-50 dark:bg-blue-500/5",
  thinking: "bg-amber-500/5",
  tool: "bg-purple-500/5",
  web_search: "bg-cyan-500/5",
  assistant: "bg-transparent",
  summarization: "bg-indigo-500/5",
  error: "border-red-500/50 bg-red-500/15",
  warning: "border-yellow-500/50 bg-yellow-500/15"
};

export function MessageBlock({
  type,
  status = "completed",
  timestamp,
  children,
  className = "",
  label,
  isHidden = false
}: MessageBlockProps) {
  const statusIcon = STATUS_ICONS[status];
  const typeStyle = TYPE_STYLES[type];
  
  const padding = type === "assistant" ? "px-0 py-1.5 md:py-2" : "p-2 md:p-3";
  const hasBorder = type === "error" || type === "warning" || type === "user";
  
  return (
    <div
      className={`rounded-lg ${hasBorder ? "border" : ""} ${padding} transition-colors group ${typeStyle} ${
        isHidden ? "opacity-60" : ""
      } ${className}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 md:gap-2 text-[11px] md:text-xs">
        <div className="flex items-center gap-1.5 md:gap-2">
          {/* Status Icon or Name Label */}
          {status === "completed" ? (
            // Show name instead of check icon for completed messages
            <span className={`font-semibold text-xs md:text-sm ${
              type === "assistant" 
                ? "text-blue-600 dark:text-blue-400" 
                : type === "user" 
                ? "text-blue-700 dark:text-blue-300" 
                : "text-gray-700 dark:text-slate-300"
            }`}>
              {type === "assistant" ? "Ripley" : type === "user" ? "You" : label || ""}
            </span>
          ) : (
            // Show status icon for non-completed statuses
            <span className={`flex items-center ${statusIcon.className}`}>
              {statusIcon.icon}
            </span>
          )}
          
          {/* Label (only show if not completed or if it's a custom label) */}
          {label && status !== "completed" && (
            <span className="font-medium text-gray-700 dark:text-slate-200">{label}</span>
          )}
        </div>
        
        {/* Timestamp */}
        {timestamp && (
          <span className="text-gray-500 dark:text-slate-400 text-[11px]">{timestamp}</span>
        )}
      </div>

      {/* Content */}
      <div className="mt-1.5 md:mt-2">
        {children}
      </div>
    </div>
  );
}

