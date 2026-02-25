"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MessageCircle,
  MessageSquare,
  Clock,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import ProtectedRoute from "../../components/ProtectedRoute";
import { DashboardHeader } from "../../components/dashboard/header/dashboard-header";
import {
  useListEscalationsQuery,
  useGetEscalationDetailQuery,
  useUpdateEscalationMutation,
  useAddEscalationMessageMutation,
  useGetMyFacebookPagesQuery,
} from "@/lib/store/api";
import { customToast } from "@/lib/utils/toast";
import { getErrorMessage } from "@/lib/utils/errorHandler";
import type {
  EscalationItem,
  EscalationStatus,
  MessagesThreadContext,
  CommentsThreadContext,
} from "@/types/api/escalations.api";
import type { ListEscalationsParams } from "@/lib/store/api/escalationsApiSlice";

const PAGE_SIZE = 20;

/** Date string (YYYY-MM-DD) to start-of-day Unix ms. */
function dateToFromMs(dateStr: string): number {
  if (!dateStr) return 0;
  return new Date(dateStr + "T00:00:00.000Z").getTime();
}

/** Date string (YYYY-MM-DD) to end-of-day Unix ms. */
function dateToToMs(dateStr: string): number {
  if (!dateStr) return 0;
  return new Date(dateStr + "T23:59:59.999Z").getTime();
}

const formatTimestamp = (value?: number | null) => {
  if (!value) return "—";
  const ms = value > 1e12 ? value : value * 1000;
  return new Date(ms).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const STATUS_OPTIONS: { value: "" | EscalationStatus; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
];

const PRIORITY_OPTIONS = [
  { value: "", label: "All priorities" },
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const CONVERSATION_TYPE_OPTIONS = [
  { value: "", label: "All types" },
  { value: "messages", label: "Messages" },
  { value: "comments", label: "Comments" },
];

function EscalationsContent() {
  const [fanPageId, setFanPageId] = useState("");
  const [conversationType, setConversationType] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [offset, setOffset] = useState(0);

  const { data: pagesData } = useGetMyFacebookPagesQuery();
  const fanPages = useMemo(() => pagesData?.pages ?? [], [pagesData]);

  const params: ListEscalationsParams = useMemo(
    () => ({
      limit: PAGE_SIZE,
      offset,
      ...(fanPageId && { fan_page_id: fanPageId }),
      ...(conversationType && { conversation_type: conversationType }),
      ...(status && { status: status as EscalationStatus }),
      ...(priority && { priority }),
      ...(dateFrom && { created_at_from: dateToFromMs(dateFrom) }),
      ...(dateTo && { created_at_to: dateToToMs(dateTo) }),
    }),
    [offset, fanPageId, conversationType, status, priority, dateFrom, dateTo],
  );

  const { data, isLoading } = useListEscalationsQuery(params);
  const [updateEscalation, { isLoading: isUpdating }] = useUpdateEscalationMutation();
  const [addMessage, { isLoading: isAddingMessage }] = useAddEscalationMessageMutation();

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">
      <DashboardHeader />

      <main className="max-w-5xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6">
        <div className="flex items-center gap-2 md:gap-3">
          <Link
            href="/dashboard"
            className="rounded-lg border border-gray-200 dark:border-slate-700 p-1.5 md:p-2 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Back to dashboard"
          >
            ←
          </Link>
          <h1 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
            Escalations
          </h1>
        </div>

        <p className="text-sm text-gray-500 dark:text-slate-400">
          Agent support requests. Reply or change status to resolve or dismiss.
        </p>

        {/* Filters */}
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 dark:text-slate-500">Fan page</label>
            <select
              value={fanPageId}
              onChange={(e) => {
                setFanPageId(e.target.value);
                setOffset(0);
              }}
              className="rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/60 px-3 py-1.5 text-sm text-gray-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none min-w-[140px]"
            >
              <option value="">All pages</option>
              {fanPages.map((page) => (
                <option key={page.page_id} value={page.page_id}>
                  {page.name || page.page_id}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-400 dark:text-slate-500">Type</label>
            <select
              value={conversationType}
              onChange={(e) => {
                setConversationType(e.target.value);
                setOffset(0);
              }}
              className="rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/60 px-3 py-1.5 text-sm text-gray-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none min-w-[120px]"
            >
              {CONVERSATION_TYPE_OPTIONS.map((o) => (
                <option key={o.value || "all"} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-400 dark:text-slate-500">Status</label>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setOffset(0);
              }}
              className="rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/60 px-3 py-1.5 text-sm text-gray-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none min-w-[120px]"
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value || "all"} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-400 dark:text-slate-500">Priority</label>
            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setOffset(0);
              }}
              className="rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/60 px-3 py-1.5 text-sm text-gray-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none min-w-[120px]"
            >
              {PRIORITY_OPTIONS.map((o) => (
                <option key={o.value || "all"} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-400 dark:text-slate-500">From date</label>
            <input
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setOffset(0);
              }}
              className="rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/60 px-3 py-1.5 text-sm text-gray-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-400 dark:text-slate-500">To date</label>
            <input
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(e) => {
                setDateTo(e.target.value);
                setOffset(0);
              }}
              className="rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/60 px-3 py-1.5 text-sm text-gray-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-900/40 p-6">
            <div className="h-64 animate-pulse rounded-xl bg-gray-100 dark:bg-slate-800/60" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/30 p-8 text-center">
            <p className="text-slate-400">No escalations match your filters.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-gray-400 dark:text-slate-500">
              {total} result{total !== 1 ? "s" : ""}
            </p>
            <ul className="space-y-3">
              {items.map((item: EscalationItem) => (
                <EscalationCard
                  key={item.id}
                  item={item}
                  onUpdate={updateEscalation}
                  onAddMessage={addMessage}
                  isUpdating={isUpdating}
                  isAddingMessage={isAddingMessage}
                />
              ))}
            </ul>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setOffset((o) => Math.max(0, o - PAGE_SIZE))}
                  disabled={offset === 0}
                  className="rounded-lg border border-gray-200 dark:border-slate-700 px-3 py-1.5 text-sm text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-400 dark:text-slate-500">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setOffset((o) => o + PAGE_SIZE)}
                  disabled={offset + PAGE_SIZE >= total}
                  className="rounded-lg border border-gray-200 dark:border-slate-700 px-3 py-1.5 text-sm text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function isMessagesContext(
  ctx: MessagesThreadContext | CommentsThreadContext | null | undefined
): ctx is MessagesThreadContext {
  return Boolean(ctx && "user_info" in ctx);
}

function ThreadContextPreview({ item }: { item: EscalationItem }) {
  const ctx = item.thread_context;
  if (!ctx) {
    return (
      <div className="flex items-center gap-3 min-h-[48px]">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-200 dark:bg-slate-700/60">
          <AlertCircle className="h-5 w-5 text-gray-400 dark:text-slate-500" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-gray-600 dark:text-slate-300 truncate">{item.subject}</p>
          <p className="text-xs text-gray-400 dark:text-slate-500 capitalize">{item.conversation_type}</p>
        </div>
      </div>
    );
  }

  if (isMessagesContext(ctx)) {
    const avatar = ctx.user_info?.profile_pic;
    const name = ctx.user_info?.name || "Unknown";
    const pageName = ctx.page?.name;
    const pageAvatar = ctx.page?.avatar;

    return (
      <div className="flex items-center gap-3 min-h-[48px]">
        <div className="relative flex shrink-0">
          <div className="flex h-10 w-10 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-200 dark:bg-slate-700/60 ring-2 ring-gray-300 dark:ring-slate-700">
            {avatar ? (
              <Image
                src={avatar}
                alt={name}
                width={40}
                height={40}
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <MessageCircle className="h-5 w-5 text-gray-400 dark:text-slate-500" />
              </div>
            )}
          </div>
          {pageAvatar && (
            <div className="absolute -bottom-0.5 -right-0.5 h-5 w-5 overflow-hidden rounded-full border border-gray-300 dark:border-slate-900 bg-gray-200 dark:bg-slate-800">
              <Image
                src={pageAvatar}
                alt={pageName || "Page"}
                width={20}
                height={20}
                className="object-cover"
                unoptimized
              />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-gray-700 dark:text-slate-200 truncate">{name}</p>
          <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
            {pageName ? `via ${pageName}` : item.subject}
          </p>
        </div>
      </div>
    );
  }

  // Comments thread
  const post = ctx.post;
  const postImage = post?.full_picture || post?.photo_link;
  const participants = ctx.participants || [];
  const pageName = ctx.page?.name;
  const pageAvatar = ctx.page?.avatar;
  const firstParticipant = participants[0];
  const participantName =
    participants.length === 1
      ? firstParticipant?.name
      : participants.length > 1
        ? `${participants.length} participants`
        : null;

  return (
    <div className="flex items-start gap-3 min-h-[48px]">
      <div className="flex shrink-0 gap-1">
        {postImage ? (
          <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-gray-200 dark:bg-slate-700/60">
            <Image
              src={postImage}
              alt="Post"
              fill
              className="object-cover"
              sizes="48px"
              unoptimized
            />
          </div>
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gray-200 dark:bg-slate-700/60">
            <MessageSquare className="h-6 w-6 text-gray-400 dark:text-slate-500" />
          </div>
        )}
        {pageAvatar && (
          <div className="flex h-8 w-8 shrink-0 overflow-hidden rounded-full border border-gray-200 dark:border-slate-800 bg-gray-200 dark:bg-slate-800">
            <Image
              src={pageAvatar}
              alt={pageName || "Page"}
              width={32}
              height={32}
              className="object-cover"
              unoptimized
            />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-0.5">
        {participantName && (
          <p className="text-sm font-medium text-gray-700 dark:text-slate-200 truncate">{participantName}</p>
        )}
        {post?.message && (
          <p className="text-xs text-gray-500 dark:text-slate-400 line-clamp-2">{post.message}</p>
        )}
        {pageName && !post?.message && (
          <p className="text-xs text-gray-500 dark:text-slate-400 truncate">via {pageName}</p>
        )}
        {!participantName && !post?.message && !pageName && (
          <p className="text-sm text-gray-600 dark:text-slate-300 truncate">{item.subject}</p>
        )}
      </div>
    </div>
  );
}

const PRIORITY_STYLES: Record<string, string> = {
  urgent: "bg-rose-500/20 text-rose-400 border-rose-500/30",
  high: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  normal: "bg-sky-500/20 text-sky-400 border-sky-500/30",
  low: "bg-gray-200 dark:bg-slate-500/20 text-gray-500 dark:text-slate-400 border-gray-300 dark:border-slate-500/30",
};

function EscalationCard({
  item,
  onUpdate,
  onAddMessage,
  isUpdating,
  isAddingMessage,
}: {
  item: EscalationItem;
  onUpdate: ReturnType<typeof useUpdateEscalationMutation>[0];
  onAddMessage: ReturnType<typeof useAddEscalationMessageMutation>[0];
  isUpdating: boolean;
  isAddingMessage: boolean;
}) {
  const [replyContent, setReplyContent] = useState("");
  const [isReplying, setIsReplying] = useState(false);

  const { data: detail, isLoading: isLoadingDetail } = useGetEscalationDetailQuery(item.id, {
    skip: !isReplying,
  });
  const messages = detail?.messages ?? [];

  const handleSendReply = async () => {
    const content = replyContent.trim();
    if (!content) return;
    const toastId = customToast.loading("Sending...");
    try {
      await onAddMessage({
        escalation_id: item.id,
        body: { content },
      }).unwrap();
      customToast.success("Reply sent.");
      setReplyContent("");
      setIsReplying(false);
    } catch (err) {
      customToast.error(getErrorMessage(err, "Send failed."));
    } finally {
      customToast.dismiss(toastId);
    }
  };

  const handleClose = async () => {
    const toastId = customToast.loading("Closing...");
    try {
      await onUpdate({
        escalation_id: item.id,
        body: { status: "closed" as EscalationStatus },
      }).unwrap();
      customToast.success("Escalation closed.");
    } catch (err) {
      customToast.error(getErrorMessage(err, "Close failed."));
    } finally {
      customToast.dismiss(toastId);
    }
  };

  const busy = isUpdating || isAddingMessage;
  const priorityStyle = PRIORITY_STYLES[item.priority] ?? PRIORITY_STYLES.normal;
  const hasConversationLink =
    item.facebook_conversation_messages_id || item.facebook_conversation_comments_id;

  return (
    <li className="group rounded-2xl border border-gray-200 dark:border-slate-700/80 bg-gradient-to-b from-gray-100 dark:from-slate-900/60 to-gray-50 dark:to-slate-900/40 p-5 shadow-lg shadow-gray-200/50 dark:shadow-slate-950/50 transition-all hover:border-gray-300 dark:hover:border-slate-600/80 hover:shadow-xl">
      {/* Header row: thread preview + badges */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex-1 min-w-0">
          <ThreadContextPreview item={item} />
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${priorityStyle}`}
          >
            {item.priority}
          </span>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              item.status === "open"
                ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                : "bg-gray-300 dark:bg-slate-600/40 text-gray-500 dark:text-slate-400 border border-gray-300 dark:border-slate-500/30"
            }`}
          >
            {item.status}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-gray-200 dark:bg-slate-700/50 px-2 py-1 text-xs text-gray-500 dark:text-slate-400">
            {item.conversation_type === "messages" ? (
              <MessageCircle className="h-3 w-3" />
            ) : (
              <MessageSquare className="h-3 w-3" />
            )}
            {item.conversation_type}
          </span>
        </div>
      </div>

      {/* Subject */}
      <p className="mt-2 text-sm text-gray-600 dark:text-slate-300 line-clamp-2">{item.subject}</p>

      {/* Meta + actions */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 dark:border-slate-700/60 pt-3">
        <div className="flex items-center gap-3 text-xs text-gray-400 dark:text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatTimestamp(item.created_at)}
          </span>
          {hasConversationLink && (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View in Dashboard
            </Link>
          )}
        </div>
        <div className="flex items-center gap-2">
          {item.status === "open" && (
            <>
              <button
                type="button"
                onClick={() => setIsReplying(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-600/90 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500 transition-colors"
              >
                Reply
              </button>
              <button
                type="button"
                onClick={handleClose}
                disabled={busy}
                className="rounded-lg px-3 py-1.5 text-xs text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-700 dark:hover:text-slate-300 disabled:opacity-50 transition-colors"
              >
                Close
              </button>
            </>
          )}
        </div>
      </div>

      {/* Reply section */}
      {isReplying && (
        <div className="mt-4 space-y-3 rounded-xl border border-gray-200 dark:border-slate-700/60 bg-gray-50 dark:bg-slate-950/40 p-4">
          {isLoadingDetail ? (
            <div className="h-20 animate-pulse rounded-lg bg-gray-100 dark:bg-slate-800/60" />
          ) : messages.length > 0 ? (
            <div className="space-y-2 max-h-44 overflow-y-auto">
              <span className="text-xs font-medium text-gray-400 dark:text-slate-500">Conversation</span>
              <div className="space-y-1.5">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-lg px-3 py-2 text-sm ${
                      msg.sender_type === "user"
                        ? "ml-6 bg-blue-900/30 text-blue-200 border-l-2 border-blue-500/50"
                        : "mr-6 bg-gray-100 dark:bg-slate-800/50 text-gray-600 dark:text-slate-300 border-l-2 border-gray-300 dark:border-slate-600"
                    }`}
                  >
                    <span className="text-xs font-medium text-gray-400 dark:text-slate-500 capitalize">
                      {msg.sender_type.replace(/_/g, " ")}:
                    </span>{" "}
                    {msg.content}
                    {msg.created_at != null && (
                      <span className="block mt-0.5 text-xs text-gray-400 dark:text-slate-500">
                        {formatTimestamp(msg.created_at)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 mb-1.5">
              Reply to agent
            </label>
            <textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-950/60 px-3 py-2 text-sm text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 resize-none"
              placeholder="Your response for the agent"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSendReply}
              disabled={busy || !replyContent.trim()}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50 transition-colors"
            >
              {isAddingMessage ? "Sending..." : "Send reply"}
            </button>
            <button
              type="button"
              onClick={() => {
                setReplyContent("");
                setIsReplying(false);
              }}
              className="rounded-lg px-4 py-2 text-sm text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-700 dark:hover:text-slate-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function EscalationsPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <EscalationsContent />
    </ProtectedRoute>
  );
}
