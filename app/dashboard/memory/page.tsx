"use client";

import Link from "next/link";
import ReactMarkdown from "react-markdown";
import ProtectedRoute from "../../components/ProtectedRoute";
import { DashboardHeader } from "../../components/dashboard/header/dashboard-header";
import {
  useGetCurrentUserMemoryQuery,
  useDeleteCurrentUserMemoryMutation,
} from "@/lib/store/api";
import { customToast } from "@/lib/utils/toast";
import { getErrorMessage } from "@/lib/utils/errorHandler";
import type { MemoryBlockItem } from "@/types/api/user-memory.api";

/**
 * Normalize content so markdown parses correctly: literal \n (backslash-n) from API
 * become real newlines; optional trim.
 */
function normalizeMarkdownContent(raw: string): string {
  if (!raw) return "";
  return raw.replace(/\\n/g, "\n").trim();
}

/** Render memory block content as markdown with readable styling */
function MemoryBlockMarkdown({ content }: { content: string }) {
  const normalized = normalizeMarkdownContent(content);
  return (
    <div className="prose prose-sm max-w-none text-gray-600 dark:text-slate-400 [&_strong]:text-gray-800 dark:[&_strong]:text-slate-200 [&_p]:mb-2 [&_p]:leading-relaxed [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-5 [&_ol]:pl-5 [&_li]:my-0.5">
      <ReactMarkdown
        components={{
          h1: ({ children }) => <h1 className="text-base font-semibold text-gray-800 dark:text-slate-200 mt-3 mb-2 first:mt-0">{children}</h1>,
          h2: ({ children }) => <h2 className="text-sm font-semibold text-gray-800 dark:text-slate-200 mt-2 mb-1">{children}</h2>,
          h3: ({ children }) => <h3 className="text-sm font-medium text-gray-700 dark:text-slate-300 mt-2 mb-1">{children}</h3>,
          p: ({ children }) => <p className="text-sm text-gray-600 dark:text-slate-400 mb-2 leading-relaxed">{children}</p>,
          strong: ({ children }) => <strong className="font-semibold text-gray-800 dark:text-slate-200">{children}</strong>,
          em: ({ children }) => <em className="italic text-gray-600 dark:text-slate-400">{children}</em>,
          ul: ({ children }) => <ul className="list-disc pl-5 mb-2 space-y-0.5 text-gray-600 dark:text-slate-400">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-5 mb-2 space-y-0.5 text-gray-600 dark:text-slate-400">{children}</ol>,
          li: ({ children }) => <li className="text-sm">{children}</li>,
          code: ({ children, className }) => {
            const isInline = !className;
            return isInline ? (
              <code className="bg-gray-200 dark:bg-slate-700/60 px-1 py-0.5 rounded text-xs font-mono text-gray-700 dark:text-slate-300">{children}</code>
            ) : (
              <code className="block bg-gray-100 dark:bg-slate-800/60 p-2 rounded text-xs font-mono text-gray-700 dark:text-slate-300 overflow-x-auto mb-2">{children}</code>
            );
          },
          pre: ({ children }) => <pre className="mb-2 overflow-x-auto">{children}</pre>,
          blockquote: ({ children }) => <blockquote className="border-l-2 border-gray-300 dark:border-slate-600 pl-3 italic text-gray-500 dark:text-slate-500 mb-2 text-sm">{children}</blockquote>,
          a: ({ children, href }) => (
            <a href={href} className="text-blue-600 dark:text-blue-400 hover:underline" target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {normalized}
      </ReactMarkdown>
    </div>
  );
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

function MemoryContent() {
  const { data: memory, isLoading } = useGetCurrentUserMemoryQuery();
  const [deleteMemory, { isLoading: isDeleting }] = useDeleteCurrentUserMemoryMutation();

  const handleDelete = async () => {
    if (!confirm("Delete your active memory? This will soft-deactivate it. You can’t undo from this page.")) return;
    const toastId = customToast.loading("Deleting memory...");
    try {
      const result = await deleteMemory().unwrap();
      if (result.deleted) {
        customToast.success("Memory deleted.");
      } else {
        customToast.success("No active memory to delete.");
      }
    } catch (err) {
      customToast.error(
        getErrorMessage(err, "Failed to delete memory."),
      );
    } finally {
      customToast.dismiss(toastId);
    }
  };

  const hasMemory = memory?.id != null && memory?.is_active && (memory?.blocks?.length ?? 0) > 0;

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">
      <DashboardHeader />

      <main className="max-w-4xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6">
        <div className="flex items-center gap-2 md:gap-3">
          <Link
            href="/dashboard"
            className="rounded-lg border border-gray-200 dark:border-slate-700 p-1.5 md:p-2 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Back to dashboard"
          >
            ←
          </Link>
          <h1 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
            My memory
          </h1>
        </div>

        <p className="text-sm text-gray-500 dark:text-slate-400">
          Memory is managed by the agent (read-only here). You can view blocks and deactivate your current memory.
        </p>

        {isLoading ? (
          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-900/40 p-6">
            <div className="h-48 animate-pulse rounded-xl bg-gray-100 dark:bg-slate-800/60" />
          </div>
        ) : !hasMemory ? (
          <div className="rounded-2xl border border-dashed border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/30 p-8 text-center">
            <p className="text-gray-500 dark:text-slate-400">
              No active memory. The agent will build memory as you use conversations.
            </p>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-900/40 p-4 md:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs md:text-sm text-gray-400 dark:text-slate-500">
                  Created {formatTimestamp(memory?.created_at)} · by {memory?.created_by_type ?? "—"}
                </div>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="rounded-lg border border-red-300 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 px-3 py-1.5 text-sm font-medium text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/40 transition-colors disabled:opacity-50"
                >
                  {isDeleting ? "Deleting..." : "Delete memory"}
                </button>
              </div>

              <div className="space-y-3">
                <h2 className="text-sm font-medium text-gray-600 dark:text-slate-300">Blocks</h2>
                <ul className="space-y-3">
                  {([...(memory?.blocks ?? [])] as MemoryBlockItem[])
                    .sort((a, b) => a.display_order - b.display_order)
                    .map((block) => (
                      <li
                        key={block.id}
                        className="rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-950/60 p-3 md:p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs text-gray-400 dark:text-slate-500 font-mono">
                            {block.block_key}
                          </span>
                          <span className="text-xs text-gray-400 dark:text-slate-500">
                            {formatTimestamp(block.created_at)} · {block.created_by_type}
                          </span>
                        </div>
                        {block.title && (
                          <h3 className="mt-1 text-sm font-medium text-gray-700 dark:text-slate-200">
                            {block.title}
                          </h3>
                        )}
                        <div className="mt-1">
                          <MemoryBlockMarkdown content={block.content ?? ""} />
                        </div>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default function MemoryPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <MemoryContent />
    </ProtectedRoute>
  );
}
