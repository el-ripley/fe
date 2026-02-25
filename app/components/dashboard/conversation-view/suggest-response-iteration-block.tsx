"use client";

import React, { useState } from "react";
import { ThinkingBlock, ToolCallBlock, SqlQueryBlock, ManagePlaybookBlock } from "@/app/components/dashboard/agent-chat-window/message-blocks";
import type { MessageStatus } from "@/app/components/dashboard/agent-chat-window/message-blocks";
import type {
  SuggestResponseIteration,
  SuggestResponseReasoningBlock,
  SuggestResponseToolCallItem,
} from "@/lib/store/slice/dashboardUISlice";

interface SuggestResponseIterationBlockProps {
  iteration: SuggestResponseIteration;
  /** Label for this turn within its step (e.g. "Turn 1", "Turn 2"). If not provided, uses iteration_index + 1. */
  turnLabel?: string;
  defaultCollapsed?: boolean;
}

const formatTimestamp = (ms: number | undefined): string => {
  if (!ms) return "";
  const val = ms > 1e12 ? ms : ms * 1000;
  return new Date(val).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export function SuggestResponseIterationBlock({
  iteration,
  turnLabel: turnLabelProp,
  defaultCollapsed = true,
}: SuggestResponseIterationBlockProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const { iteration_index, status, reasoning_blocks, tool_calls } = iteration;
  const turnLabel = turnLabelProp ?? `Turn ${iteration_index + 1}`;
  const isInProgress = status === "in_progress";

  return (
    <div className="rounded-lg border border-slate-700/60 bg-slate-800/30 overflow-hidden">
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex items-center justify-between py-2.5 px-3 cursor-pointer hover:bg-slate-700/20 transition-colors"
        type="button"
      >
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium text-sm">{turnLabel}</span>
          {isInProgress && (
            <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-amber-400" />
          )}
        </div>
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
      </button>

      {!isCollapsed && (
        <div className="px-3 pb-3 border-t border-slate-600/30 pt-3 max-h-[240px] overflow-y-auto">
          <div className="space-y-2">
          {/* Reasoning blocks */}
          {reasoning_blocks.map((block: SuggestResponseReasoningBlock) => (
            <ThinkingBlock
              key={block.msg_id}
              content={block.content}
              status={
                (block.status === "streaming"
                  ? "streaming"
                  : "completed") as MessageStatus
              }
              defaultCollapsed={true}
            />
          ))}

          {/* Tool calls (each pair: tool_call + tool_result) */}
          {tool_calls.map((item: SuggestResponseToolCallItem) => {
            const toolName = item.tool_name;
            const args = item.msg_item?.function_arguments ?? null;
            const result = item.result?.function_output ?? null;
            const toolStatus: MessageStatus =
              item.status === "pending"
                ? "streaming"
                : ("completed" as MessageStatus);
            const timestamp = item.msg_item?.created_at
              ? formatTimestamp(item.msg_item.created_at)
              : undefined;

            if (toolName === "sql_query") {
              return (
                <SqlQueryBlock
                  key={item.call_id}
                  arguments={args as Record<string, unknown> | null}
                  result={result}
                  status={toolStatus}
                  timestamp={timestamp}
                  defaultCollapsed={true}
                />
              );
            }

            if (toolName === "manage_playbook") {
              return (
                <ManagePlaybookBlock
                  key={item.call_id}
                  arguments={args as Record<string, unknown> | null}
                  result={result}
                  status={toolStatus}
                  timestamp={timestamp}
                  defaultCollapsed={true}
                />
              );
            }

            return (
              <ToolCallBlock
                key={item.call_id}
                toolName={toolName}
                arguments={args as Record<string, unknown> | null}
                result={result}
                status={toolStatus}
                timestamp={timestamp}
                defaultCollapsed={true}
              />
            );
          })}
          </div>
        </div>
      )}
    </div>
  );
}
