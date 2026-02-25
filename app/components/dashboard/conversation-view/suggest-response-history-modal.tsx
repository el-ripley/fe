"use client";

import { useState, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import {
  useGetSuggestResponseHistoryListQuery,
  useGetSuggestResponseHistoryMessagesQuery,
} from "@/lib/store/api";
import type {
  SuggestResponseHistoryItem,
  SuggestResponseMessageItem,
} from "@/types/api/suggest-response.api";
import {
  ThinkingBlock,
  ToolCallBlock,
  SqlQueryBlock,
} from "@/app/components/dashboard/agent-chat-window/message-blocks";
import { ChevronDown, ChevronRight, X } from "lucide-react";

const formatDateTime = (value?: number | null) => {
  if (!value) return "—";
  const msValue = value > 1e12 ? value : value * 1000;
  return new Date(msValue).toLocaleString("vi-VN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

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
  "prose prose-invert prose-sm max-w-none text-slate-300 [&_strong]:text-slate-100 [&_p]:mb-2 [&_p]:leading-relaxed";

/** Step order and labels for grouping history messages (same as run display). */
const STEP_ORDER: string[] = [
  "playbook_retrieval",
  "response_generation",
];

const STEP_LABELS: Record<string, string> = {
  playbook_retrieval: "Step 1: Playbook retrieval",
  response_generation: "Step 2: Response generation",
};

/** Group messages by agent step (playbook_retrieval, response_generation, other). */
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
      // Orphan result (no preceding function_call matched): skip or show as standalone. Skip to match agent-chat (one block = call + output).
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
      <div className="rounded bg-slate-700/20 p-3 border border-slate-700/60">
        <p className="text-xs text-slate-400 mb-1">Text #{msg.sequence_number}</p>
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
    <div className="rounded border border-slate-700 bg-slate-800/50 p-2 text-xs">
      <div className="flex items-center gap-2 mb-1">
        <span className="font-medium text-slate-300">{typeLabel}</span>
        {msg.sequence_number !== undefined && (
          <span className="text-slate-500">#{msg.sequence_number}</span>
        )}
      </div>
      {msg.content != null && (
        <pre className="whitespace-pre-wrap break-words text-slate-400 text-[11px] md:text-xs max-h-20 overflow-auto rounded border border-slate-700/50 p-2">
          {JSON.stringify(msg.content, null, 2)}
        </pre>
      )}
    </div>
  );
}

function HistoryRow({
  item,
}: {
  item: SuggestResponseHistoryItem;
}) {
  const [expanded, setExpanded] = useState(false);
  const { data: messagesData, isLoading: isLoadingMessages } =
    useGetSuggestResponseHistoryMessagesQuery(item.id, {
      skip: !expanded,
    });
  const messages = useMemo(
    () => messagesData?.messages ?? [],
    [messagesData]
  );

  /** Group by agent step, then for each step build display steps (reasoning, tool_pair, text). */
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
    <div className="rounded-lg border border-slate-700 bg-slate-800/40 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center justify-between gap-2 p-2 md:p-3 text-left hover:bg-slate-800/60 transition-colors"
      >
        <div className="flex flex-wrap items-center gap-1.5 md:gap-2 min-w-0 flex-1">
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
              item.trigger_type === "user"
                ? "bg-emerald-500/20 text-emerald-200"
                : item.trigger_type === "auto"
                  ? "bg-amber-500/20 text-amber-200"
                  : item.trigger_type === "webhook_suggest"
                    ? "bg-blue-500/20 text-blue-200"
                    : "bg-purple-500/20 text-purple-200"
            }`}
          >
            {TRIGGER_LABELS[item.trigger_type as TriggerTypeLabel] ??
              item.trigger_type}
          </span>
          <span className="text-slate-400 text-[11px] md:text-xs truncate">
            {item.suggestion_count} suggestions · {formatDateTime(item.created_at)}
          </span>
        </div>
        {expanded ? (
          <ChevronDown className="w-4 h-4 flex-shrink-0 text-slate-400" />
        ) : (
          <ChevronRight className="w-4 h-4 flex-shrink-0 text-slate-400" />
        )}
      </button>
      {expanded && (
        <div className="border-t border-slate-700 p-2 md:p-3 space-y-3 bg-slate-900/40">
          {isLoadingMessages ? (
            <p className="text-slate-500 text-xs">Loading...</p>
          ) : !hasAnySteps ? (
            <p className="text-slate-500 text-xs">No steps.</p>
          ) : (
            stepsBySection.map(({ stepKey: sectionKey, steps }) => {
              const sectionLabel =
                STEP_LABELS[sectionKey] ?? (sectionKey === "other" ? "Steps" : sectionKey);
              return (
                <div key={sectionKey} className="space-y-1.5">
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wider px-0.5">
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
  );
}

interface SuggestResponseHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  conversationType: "messages" | "comments";
  facebookConversationMessagesId?: string;
  facebookConversationCommentsId?: string;
}

export function SuggestResponseHistoryModal({
  isOpen,
  onClose,
  conversationType,
  facebookConversationMessagesId,
  facebookConversationCommentsId,
}: SuggestResponseHistoryModalProps) {
  const { data, isLoading } = useGetSuggestResponseHistoryListQuery(
    {
      conversation_type: conversationType,
      ...(conversationType === "messages" && facebookConversationMessagesId
        ? { facebook_conversation_messages_id: facebookConversationMessagesId }
        : {}),
      ...(conversationType === "comments" && facebookConversationCommentsId
        ? { facebook_conversation_comments_id: facebookConversationCommentsId }
        : {}),
      limit: 50,
      offset: 0,
    },
    { skip: !isOpen }
  );

  const history = useMemo(() => data?.history ?? [], [data]);
  const total = data?.total ?? 0;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60">
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-lg max-h-[90vh] sm:max-h-[85vh] flex flex-col rounded-xl border border-slate-700 bg-slate-900 shadow-xl m-0 sm:m-auto">
        <div className="flex items-center justify-between p-3 md:p-4 border-b border-slate-700 flex-shrink-0">
          <h3 className="text-base md:text-lg font-semibold text-white truncate pr-2">
            Suggest response history
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 md:p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors flex-shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-2 md:space-y-3 min-h-0">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-600 border-t-blue-400" />
            </div>
          ) : history.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-6">
              No suggest history for this conversation.
            </p>
          ) : (
            <>
              <p className="text-xs text-slate-400">
                {total} records · Click each row to view execution step details
              </p>
              {history.map((item) => (
                <HistoryRow key={item.id} item={item} />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
