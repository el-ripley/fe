"use client";

import React from "react";
import { MessageBlock, MessageStatus } from "./MessageBlock";

interface SummarizationBlockProps {
  eventType: "started" | "completed" | "skipped" | "failed";
  data?: {
    tokens_before?: number;
    tokens_after?: number;
    effective_limit?: number;
    reason?: string;
    error?: string;
    summary_message_id?: string;
    hidden_message_ids?: string[];
    message_count?: number;
    minimum_required?: number;
  };
  timestamp?: string;
}

export function SummarizationBlock({
  eventType,
  data,
  timestamp
}: SummarizationBlockProps) {
  const getStatus = (): MessageStatus => {
    switch (eventType) {
      case "started":
        return "in_progress";
      case "completed":
        return "completed";
      case "failed":
        return "failed";
      case "skipped":
        return "completed";
      default:
        return "completed";
    }
  };

  const getLabel = (): string => {
    switch (eventType) {
      case "started":
        return "Context Optimization";
      case "completed":
        return "Context Optimized";
      case "skipped":
        return "Context Optimization Skipped";
      case "failed":
        return "Context Optimization Failed";
      default:
        return "Context Optimization";
    }
  };

  const status = getStatus();
  const label = getLabel();

  return (
    <MessageBlock
      type="summarization"
      status={status}
      timestamp={timestamp}
      label={label}
    >
      <div className="space-y-2">
        {/* Started State */}
        {eventType === "started" && (
          <>
            <p className="text-sm text-indigo-200">
              Optimizing conversation context to stay within token limits...
            </p>
            {data?.tokens_before !== undefined && data?.effective_limit !== undefined && (
              <div className="text-xs text-indigo-300/80 space-y-1">
                <p>• Current tokens: {data.tokens_before.toLocaleString()}</p>
                <p>• Effective limit: {data.effective_limit.toLocaleString()}</p>
              </div>
            )}
          </>
        )}

        {/* Completed State */}
        {eventType === "completed" && (
          <>
            <p className="text-sm text-indigo-200">
              ✓ Conversation context has been optimized
            </p>
            <div className="text-xs text-indigo-300/80 space-y-1">
              {data?.tokens_after !== undefined && (
                <p>• New token count: ~{data.tokens_after.toLocaleString()}</p>
              )}
              {data?.hidden_message_ids && data.hidden_message_ids.length > 0 && (
                <p>• {data.hidden_message_ids.length} older messages summarized</p>
              )}
            </div>
          </>
        )}

        {/* Skipped State */}
        {eventType === "skipped" && (
          <>
            <p className="text-sm text-indigo-200/80">
              Context optimization not needed
            </p>
            {data?.reason && (
              <p className="text-xs text-indigo-300/60 italic">
                {data.reason}
              </p>
            )}
            {data?.message_count !== undefined && data?.minimum_required !== undefined && (
              <p className="text-xs text-indigo-300/60">
                {data.message_count} messages (minimum {data.minimum_required} required)
              </p>
            )}
          </>
        )}

        {/* Failed State */}
        {eventType === "failed" && (
          <>
            <p className="text-sm text-red-200">
              Failed to optimize context
            </p>
            {data?.error && (
              <p className="text-xs text-red-300/80 mt-1">
                {data.error}
              </p>
            )}
          </>
        )}
      </div>
    </MessageBlock>
  );
}

