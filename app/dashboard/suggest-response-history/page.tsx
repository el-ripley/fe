"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, ChevronDown, ChevronRight } from "lucide-react";
import ProtectedRoute from "../../components/ProtectedRoute";
import { DashboardHeader } from "../../components/dashboard/header/dashboard-header";
import {
  ThinkingBlock,
  ToolCallBlock,
  SqlQueryBlock,
} from "../../components/dashboard/agent-chat-window/message-blocks";
import {
  useGetSuggestResponseHistoryListQuery,
  useGetSuggestResponseHistoryMessagesQuery,
  useGetMyFacebookPagesQuery,
} from "@/lib/store/api";
import {
  SuggestResponseHistoryItem,
  SuggestResponseMessageItem,
} from "@/types/api/suggest-response.api";

const PAGE_SIZE = 20;

type TriggerTypeLabel =
  | "user"
  | "auto"
  | "webhook_suggest"
  | "webhook_auto_reply";

const TRIGGER_LABELS: Record<TriggerTypeLabel, string> = {
  user: "User",
  auto: "Auto",
  webhook_suggest: "Webhook (suggest)",
  webhook_auto_reply: "Webhook (auto reply)",
};

const formatDateTime = (value?: number | null) => {
  if (!value) return "—";
  const msValue = value > 1e12 ? value : value * 1000;
  return new Date(msValue).toLocaleString("vi-VN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/** Extract reasoning text from reasoning_summary (array of { text, type } or legacy object). */
function extractReasoningText(
  reasoningSummary: SuggestResponseMessageItem["reasoning_summary"]
): string {
  if (!reasoningSummary) return "";
  if (Array.isArray(reasoningSummary)) {
    const parts = reasoningSummary
      .map((part) => {
        if (typeof part === "object" && part !== null && "text" in part) {
          return typeof (part as { text?: unknown }).text === "string"
            ? (part as { text: string }).text
            : "";
        }
        return "";
      })
      .filter((t) => t.length > 0);
    return parts.join("\n\n");
  }
  if (typeof reasoningSummary === "object" && reasoningSummary !== null && "text" in reasoningSummary) {
    return typeof (reasoningSummary as { text: unknown }).text === "string"
      ? (reasoningSummary as { text: string }).text
      : "";
  }
  return "";
}

const markdownProseClasses =
  "prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-slate-300 [&_strong]:text-gray-900 dark:[&_strong]:text-slate-100 [&_p]:mb-2 [&_p]:leading-relaxed";

const STEP_ORDER: string[] = [
  "playbook_retrieval",
  "response_generation",
];

const STEP_LABELS: Record<string, string> = {
  playbook_retrieval: "Step 1: Playbook retrieval",
  response_generation: "Step 2: Response generation",
};

/** Group messages by agent step. */
function groupMessagesByStep(
  messages: SuggestResponseMessageItem[],
): Map<string, SuggestResponseMessageItem[]> {
  const map = new Map<string, SuggestResponseMessageItem[]>();
  for (const msg of messages) {
    const step = msg.step ?? "other";
    const list = map.get(step) ?? [];
    list.push(msg);
    map.set(step, list);
  }
  return map;
}

type DisplayStep =
  | { kind: "reasoning"; msg: SuggestResponseMessageItem }
  | { kind: "tool_pair"; callMsg: SuggestResponseMessageItem; resultMsg: SuggestResponseMessageItem | null }
  | { kind: "text"; msg: SuggestResponseMessageItem }
  | { kind: "other"; msg: SuggestResponseMessageItem };

/** Group flat messages into display steps: pair function_call + function_call_output, skip empty reasoning. */
function groupMessagesIntoSteps(messages: SuggestResponseMessageItem[]): DisplayStep[] {
  const steps: DisplayStep[] = [];
  let i = 0;
  while (i < messages.length) {
    const msg = messages[i];
    if (msg.type === "reasoning") {
      const content = extractReasoningText(msg.reasoning_summary);
      if (content.trim().length > 0) {
        steps.push({ kind: "reasoning", msg });
      }
      i += 1;
      continue;
    }
    if (msg.type === "function_call") {
      const callId = msg.call_id ?? null;
      const fnName = msg.function_name ?? null;
      let resultMsg: SuggestResponseMessageItem | null = null;
      let j = i + 1;
      if (j < messages.length) {
        const next = messages[j];
        const matchByCallId = callId && next.type === "function_call_output" && next.call_id === callId;
        const matchByOrder = next.type === "function_call_output" && (next.function_name === fnName || !callId);
        if (matchByCallId || matchByOrder) {
          resultMsg = next;
          i = j;
        }
      }
      steps.push({ kind: "tool_pair", callMsg: msg, resultMsg });
      i += 1;
      continue;
    }
    if (msg.type === "function_call_output") {
      i += 1;
      continue;
    }
    if (msg.type === "text" && msg.content) {
      steps.push({ kind: "text", msg });
      i += 1;
      continue;
    }
    steps.push({ kind: "other", msg });
    i += 1;
  }
  return steps;
}

function formatStepTimestamp(msg: SuggestResponseMessageItem) {
  if (msg.created_at == null) return undefined;
  const ms = msg.created_at > 1e12 ? msg.created_at : msg.created_at * 1000;
  return new Date(ms).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

function MessageStepBlock({ step }: { step: DisplayStep }) {
  if (step.kind === "reasoning") {
    const content = extractReasoningText(step.msg.reasoning_summary);
    return (
      <ThinkingBlock
        content={content}
        status="completed"
        timestamp={formatStepTimestamp(step.msg)}
        defaultCollapsed={false}
      />
    );
  }

  if (step.kind === "tool_pair") {
    const { callMsg, resultMsg } = step;
    const timestamp = formatStepTimestamp(callMsg);
    const toolName = callMsg.function_name ?? "Unknown";
    const args = callMsg.function_arguments ?? null;
    const result = resultMsg?.function_output ?? null;

    if (toolName === "sql_query") {
      return (
        <SqlQueryBlock
          arguments={args as Record<string, unknown> | null}
          result={result}
          status="completed"
          timestamp={timestamp}
          defaultCollapsed={true}
        />
      );
    }

    return (
      <ToolCallBlock
        toolName={toolName}
        arguments={args}
        result={result}
        status="completed"
        timestamp={timestamp}
        defaultCollapsed={true}
      />
    );
  }

  if (step.kind === "text") {
    const msg = step.msg;
    const text =
      typeof msg.content === "string"
        ? msg.content
        : typeof (msg.content as { text?: unknown }).text === "string"
          ? (msg.content as { text: string }).text
          : JSON.stringify(msg.content, null, 2);
    return (
      <div className="rounded-lg border border-gray-200 dark:border-slate-700 bg-slate-700/20 p-3">
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">Text #{msg.sequence_number}</p>
        <div className={markdownProseClasses}>
          <ReactMarkdown>{text}</ReactMarkdown>
        </div>
      </div>
    );
  }

  const msg = step.msg;
  const typeLabel =
    msg.type === "reasoning"
      ? "Reasoning"
      : msg.type === "function_call"
        ? "Function call"
        : msg.type === "function_call_output"
          ? "Function result"
          : msg.type === "text"
            ? "Text"
            : msg.type;
  return (
    <div className="rounded-lg border border-gray-200 dark:border-slate-700 bg-slate-800/50 p-3 text-sm">
      <div className="flex items-center gap-2 mb-2">
        <span className="font-medium text-gray-600 dark:text-slate-300">{typeLabel}</span>
        {msg.sequence_number !== undefined && (
          <span className="text-xs text-gray-400 dark:text-slate-500">#{msg.sequence_number}</span>
        )}
      </div>
      {msg.content != null && (
        <pre className="whitespace-pre-wrap text-gray-500 dark:text-slate-400 text-xs">
          {JSON.stringify(msg.content, null, 2)}
        </pre>
      )}
    </div>
  );
}

function HistoryItemCard({ item }: { item: SuggestResponseHistoryItem }) {
  const [expanded, setExpanded] = useState(false);
  const { data: messagesData, isLoading: isLoadingMessages } =
    useGetSuggestResponseHistoryMessagesQuery(item.id, {
      skip: !expanded,
    });
  const messages = useMemo(
    () => messagesData?.messages ?? [],
    [messagesData]
  );

  const stepsBySection = useMemo(() => {
    const byStep = groupMessagesByStep(messages);
    const ordered: { stepKey: string; steps: DisplayStep[] }[] = [];
    for (const stepKey of STEP_ORDER) {
      const list = byStep.get(stepKey) ?? [];
      if (list.length > 0) {
        ordered.push({ stepKey, steps: groupMessagesIntoSteps(list) });
      }
    }
    const other = byStep.get("other") ?? [];
    if (other.length > 0) {
      ordered.push({ stepKey: "other", steps: groupMessagesIntoSteps(other) });
    }
    return ordered;
  }, [messages]);

  function stepKey(step: DisplayStep, index: number): string {
    if (step.kind === "tool_pair") {
      return `tool-${step.callMsg.id}-${step.resultMsg?.id ?? "pending"}`;
    }
    return step.kind === "reasoning" || step.kind === "text" || step.kind === "other"
      ? step.msg.id
      : `step-${index}`;
  }

  const hasAnySteps = stepsBySection.some((s) => s.steps.length > 0);

  return (
    <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-3 md:p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                item.conversation_type === "messages"
                  ? "bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-200 border border-blue-300 dark:border-blue-500/40"
                  : "bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-200 border border-purple-300 dark:border-purple-500/40"
              }`}
            >
              {item.conversation_type === "messages" ? "Messages" : "Comments"}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                item.trigger_type === "user"
                  ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-500/40"
                  : item.trigger_type === "auto"
                    ? "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-200 border border-amber-300 dark:border-amber-500/40"
                    : item.trigger_type === "webhook_suggest"
                      ? "bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-200 border border-blue-300 dark:border-blue-500/40"
                      : "bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-200 border border-purple-300 dark:border-purple-500/40"
              }`}
            >
              {TRIGGER_LABELS[item.trigger_type as TriggerTypeLabel] ?? item.trigger_type}
            </span>
            {item.reaction && (
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                  item.reaction === "like"
                    ? "bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-200 border border-green-300 dark:border-green-500/40"
                    : "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-200 border border-red-300 dark:border-red-500/40"
                }`}
              >
                {item.reaction === "like" ? "👍 Like" : "👎 Dislike"}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-600 dark:text-slate-400 mb-1">
            History ID: <span className="font-mono text-gray-700 dark:text-slate-300">{item.id}</span>
          </p>
          <p className="text-xs text-gray-600 dark:text-slate-400 mb-1">
            Page ID: <span className="font-mono text-gray-700 dark:text-slate-300">{item.fan_page_id}</span>
          </p>
          {item.facebook_conversation_messages_id && (
            <p className="text-xs text-gray-600 dark:text-slate-400 mb-1">
              Messages ID:{" "}
              <span className="font-mono text-gray-700 dark:text-slate-300">
                {item.facebook_conversation_messages_id}
              </span>
            </p>
          )}
          {item.facebook_conversation_comments_id && (
            <p className="text-xs text-gray-600 dark:text-slate-400 mb-1">
              Comments ID:{" "}
              <span className="font-mono text-gray-700 dark:text-slate-300">
                {item.facebook_conversation_comments_id}
              </span>
            </p>
          )}
        </div>
        <div className="text-xs text-gray-600 dark:text-slate-400 text-right">
          <p>Created: {formatDateTime(item.created_at)}</p>
          <p>Updated: {formatDateTime(item.updated_at)}</p>
        </div>
      </div>

      <div className="pt-3 border-t border-gray-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-gray-700 dark:text-slate-200">
            {item.suggestion_count} suggestions created
          </p>
          {item.selected_suggestion_index !== null &&
            item.selected_suggestion_index !== undefined && (
              <p className="text-xs text-blue-600 dark:text-blue-400">
                Selected suggestion #{item.selected_suggestion_index + 1}
              </p>
            )}
        </div>
        <div className="space-y-2">
          {item.suggestions.map((suggestion, idx) => (
            <div
              key={idx}
              className={`rounded-lg border p-3 ${
                idx === item.selected_suggestion_index
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-500/10"
                  : "border-gray-300 dark:border-slate-700 bg-gray-100 dark:bg-slate-800/40"
              }`}
            >
              {(() => {
                // Support both suggest_result nested object and top-level fields
                const suggestResult = suggestion.suggest_result;
                const displayText = suggestResult?.text || suggestion.message;
                const displayImageUrls = suggestResult?.image_urls || suggestion.image_urls;
                
                return (
                  <>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="text-sm text-gray-700 dark:text-slate-200 flex-1">{displayText}</p>
                      {idx === item.selected_suggestion_index && (
                        <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">✓ Selected</span>
                      )}
                    </div>
                    
                    {/* Images preview */}
                    {displayImageUrls && displayImageUrls.length > 0 && (
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {displayImageUrls.map((imageUrl, imgIndex) => (
                          <div
                            key={imgIndex}
                            className="relative w-16 h-16 md:w-20 md:h-20 rounded overflow-hidden bg-gray-100 dark:bg-slate-800 flex-shrink-0"
                          >
                            <img
                              src={imageUrl}
                              alt={`Preview ${imgIndex + 1}`}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Video preview */}
                    {suggestion.video_url && (
                      <div className="mt-2">
                        <div className="w-20 h-20 rounded bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
                          <svg
                            className="w-8 h-8 text-gray-500 dark:text-slate-400"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">Video</p>
                      </div>
                    )}
                    
                    {/* Attachment preview */}
                    {suggestion.attachment_url && !suggestion.video_url && (
                      <div className="mt-2">
                        <div className="w-20 h-20 rounded bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
                          <svg
                            className="w-8 h-8 text-gray-500 dark:text-slate-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                            />
                          </svg>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">Attachment</p>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          ))}
        </div>

        {/* Expand to show agent execution messages */}
        <div className="pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400 hover:text-slate-200 transition-colors"
          >
            {expanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
            {expanded ? "Hide agent execution steps" : "View agent execution steps"}
          </button>
          {expanded && (
            <div className="mt-3 space-y-3">
              {isLoadingMessages ? (
                <div className="rounded-lg border border-gray-200 dark:border-slate-700 bg-slate-800/50 p-4 text-center text-gray-500 dark:text-slate-400 text-sm">
                  Loading...
                </div>
              ) : !hasAnySteps ? (
                <p className="text-slate-500 text-sm">No steps.</p>
              ) : (
                stepsBySection.map(({ stepKey: sectionKey, steps }) => {
                  const sectionLabel =
                    STEP_LABELS[sectionKey] ?? (sectionKey === "other" ? "Steps" : sectionKey);
                  return (
                    <div key={sectionKey} className="space-y-1.5">
                      <p className="text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider px-0.5">
                        {sectionLabel}
                      </p>
                      <div className="space-y-2">
                        {steps.map((step, index) => (
                          <MessageStepBlock
                            key={`${sectionKey}-${stepKey(step, index)}`}
                            step={step}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SuggestResponseHistoryContent() {
  const [selectedPageId, setSelectedPageId] = useState<string>("");
  const [conversationType, setConversationType] = useState<
    "messages" | "comments" | ""
  >("");
  const [triggerType, setTriggerType] = useState<
    "user" | "auto" | "webhook_suggest" | "webhook_auto_reply" | ""
  >("");
  const [reaction, setReaction] = useState<"like" | "dislike" | "">("");
  const [offset, setOffset] = useState(0);

  const {
    data: pagesData,
    isLoading: isLoadingPages,
    isFetching: isFetchingPages,
    refetch: refetchPages,
  } = useGetMyFacebookPagesQuery();

  const pages = useMemo(() => pagesData?.pages || [], [pagesData]);

  const {
    data: historyData,
    isLoading: isLoadingHistory,
    isFetching: isFetchingHistory,
    refetch: refetchHistory,
  } = useGetSuggestResponseHistoryListQuery({
    fan_page_id: selectedPageId || undefined,
    conversation_type: conversationType || undefined,
    trigger_type: triggerType || undefined,
    reaction: reaction || undefined,
    limit: PAGE_SIZE,
    offset,
  });

  const history = useMemo(() => historyData?.history || [], [historyData]);
  const total = useMemo(() => historyData?.total || 0, [historyData]);

  const handleResetFilters = () => {
    setSelectedPageId("");
    setConversationType("");
    setTriggerType("");
    setReaction("");
    setOffset(0);
  };

  const hasFilters =
    selectedPageId || conversationType || triggerType || reaction;

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">
      <DashboardHeader />

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-4 md:space-y-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 md:gap-3">
            <Link
              href="/dashboard"
              className="rounded-lg border border-gray-200 dark:border-slate-700 p-1.5 md:p-2 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
            </Link>
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
              Suggest response history
            </h1>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-3 md:p-4 space-y-3 md:space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base md:text-lg font-semibold text-gray-900 dark:text-white">Filters</h2>
            {hasFilters && (
              <button
                onClick={handleResetFilters}
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
              >
                Clear filters
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            <div>
              <label className="block text-xs text-gray-600 dark:text-slate-400 mb-1 md:mb-2">Facebook Page</label>
              <select
                value={selectedPageId}
                onChange={(e) => {
                  setSelectedPageId(e.target.value);
                  setOffset(0);
                }}
                className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 px-2.5 py-1.5 md:px-3 md:py-2 text-xs md:text-sm text-gray-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
              >
                <option value="">All pages</option>
                {pages.map((page) => (
                  <option key={page.page_id} value={page.page_id}>
                    {page.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-600 dark:text-slate-400 mb-1 md:mb-2">
                Conversation type
              </label>
              <select
                value={conversationType}
                onChange={(e) => {
                  setConversationType(e.target.value as "messages" | "comments" | "");
                  setOffset(0);
                }}
                className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 px-2.5 py-1.5 md:px-3 md:py-2 text-xs md:text-sm text-gray-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
              >
                <option value="">All</option>
                <option value="messages">Messages</option>
                <option value="comments">Comments</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-600 dark:text-slate-400 mb-1 md:mb-2">Trigger type</label>
              <select
                value={triggerType}
                onChange={(e) => {
                  setTriggerType(
                    e.target.value as
                      | "user"
                      | "auto"
                      | "webhook_suggest"
                      | "webhook_auto_reply"
                      | ""
                  );
                  setOffset(0);
                }}
                className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 px-2.5 py-1.5 md:px-3 md:py-2 text-xs md:text-sm text-gray-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
              >
                <option value="">All</option>
                <option value="user">User</option>
                <option value="auto">Auto</option>
                <option value="webhook_suggest">Webhook (suggest)</option>
                <option value="webhook_auto_reply">Webhook (auto reply)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-600 dark:text-slate-400 mb-1 md:mb-2">Reaction</label>
              <select
                value={reaction}
                onChange={(e) => {
                  setReaction(e.target.value as "like" | "dislike" | "");
                  setOffset(0);
                }}
                className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 px-2.5 py-1.5 md:px-3 md:py-2 text-xs md:text-sm text-gray-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
              >
                <option value="">All</option>
                <option value="like">Like</option>
                <option value="dislike">Dislike</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600 dark:text-slate-400">
              Found <span className="font-semibold text-gray-900 dark:text-white">{total}</span> records
            </p>
          </div>

          {isLoadingHistory ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
                <p className="text-gray-600 dark:text-slate-400">Loading...</p>
              </div>
            </div>
          ) : history.length === 0 ? (
            <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-12 text-center">
              <p className="text-gray-600 dark:text-slate-400">No history found</p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {history.map((item) => (
                  <HistoryItemCard key={item.id} item={item} />
                ))}
              </div>

              {/* Pagination */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4">
                <button
                  onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
                  disabled={offset === 0}
                  className="rounded-lg border border-gray-200 dark:border-slate-700 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ← Previous
                </button>
                <p className="text-xs md:text-sm text-gray-600 dark:text-slate-400 text-center">
                  Page {Math.floor(offset / PAGE_SIZE) + 1} /{" "}
                  {Math.ceil(total / PAGE_SIZE)}
                </p>
                <button
                  onClick={() => setOffset(offset + PAGE_SIZE)}
                  disabled={offset + PAGE_SIZE >= total}
                  className="rounded-lg border border-gray-200 dark:border-slate-700 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next →
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default function SuggestResponseHistoryPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <SuggestResponseHistoryContent />
    </ProtectedRoute>
  );
}

