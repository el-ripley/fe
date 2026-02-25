"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import { MessageBlock, MessageStatus } from "./MessageBlock";

interface AssistantMessageBlockProps {
  content: unknown;
  status?: MessageStatus;
  timestamp?: string;
  isHidden?: boolean;
  label?: string;
  subagentType?: string | null;
}

/**
 * Extract text and annotations from content array structure
 */
const parseContentArray = (
  content: unknown,
): { text: string; annotations: Array<{ type: "url_citation"; start_index: number; end_index: number; url: string; title: string }> } => {
  // If string, try to parse as JSON first
  if (typeof content === "string") {
    try {
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        return parseContentArray(parsed);
      }
    } catch {
      return { text: content, annotations: [] };
    }
    return { text: content, annotations: [] };
  }

  // Array format
  if (Array.isArray(content) && content.length > 0) {
    const firstItem = content[0];
    if (
      firstItem &&
      typeof firstItem === "object" &&
      "type" in firstItem &&
      firstItem.type === "output_text" &&
      "text" in firstItem &&
      typeof firstItem.text === "string"
    ) {
      const text = firstItem.text;
      const annotations =
        Array.isArray(firstItem.annotations) &&
        firstItem.annotations.length > 0
          ? firstItem.annotations.map((ann: unknown) => {
              if (
                ann &&
                typeof ann === "object" &&
                "type" in ann &&
                ann.type === "url_citation" &&
                "start_index" in ann &&
                "end_index" in ann &&
                "url" in ann &&
                "title" in ann
              ) {
                return {
                  type: "url_citation" as const,
                  start_index: typeof ann.start_index === "number" ? ann.start_index : 0,
                  end_index: typeof ann.end_index === "number" ? ann.end_index : 0,
                  url: typeof ann.url === "string" ? ann.url : "",
                  title: typeof ann.title === "string" ? ann.title : "",
                };
              }
              return null;
            }).filter((ann: unknown): ann is { type: "url_citation"; start_index: number; end_index: number; url: string; title: string } => ann !== null)
          : [];

      return { text, annotations };
    }
  }

  // Fallback
  return { text: String(content), annotations: [] };
};

/**
 * Render markdown content with custom styling
 */
const MarkdownContent = ({ text }: { text: string }) => {
  return (
    <div className="prose prose-sm max-w-none text-xs md:text-sm dark:prose-invert">
      <ReactMarkdown
        components={{
          h1: ({ children }) => <h1 className="text-lg font-bold text-gray-900 dark:text-slate-100 mt-4 mb-2">{children}</h1>,
          h2: ({ children }) => <h2 className="text-base font-bold text-gray-900 dark:text-slate-100 mt-3 mb-2">{children}</h2>,
          h3: ({ children }) => <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100 mt-2 mb-1">{children}</h3>,
          p: ({ children }) => <p className="text-gray-800 dark:text-slate-100 mb-2 leading-relaxed">{children}</p>,
          strong: ({ children }) => <strong className="font-semibold text-gray-900 dark:text-slate-100">{children}</strong>,
          em: ({ children }) => <em className="italic text-gray-700 dark:text-slate-200">{children}</em>,
          ul: ({ children }) => <ul className="list-disc list-inside mb-2 text-gray-800 dark:text-slate-100 space-y-1">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal list-inside mb-2 text-gray-800 dark:text-slate-100 space-y-1">{children}</ol>,
          li: ({ children }) => <li className="text-gray-800 dark:text-slate-100">{children}</li>,
          code: ({ children, className }) => {
            const isInline = !className;
            return isInline ? (
              <code className="bg-gray-100 dark:bg-slate-800/50 px-1.5 py-0.5 rounded text-xs font-mono text-blue-600 dark:text-blue-300">{children}</code>
            ) : (
              <code className="block bg-gray-100 dark:bg-slate-900/70 p-3 rounded-md text-xs font-mono text-gray-700 dark:text-slate-200 overflow-x-auto mb-2">{children}</code>
            );
          },
          pre: ({ children }) => <pre className="mb-2">{children}</pre>,
          blockquote: ({ children }) => <blockquote className="border-l-4 border-gray-300 dark:border-slate-600 pl-4 italic text-gray-600 dark:text-slate-300 mb-2">{children}</blockquote>,
          a: ({ children, href }) => <a href={href} className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 underline" target="_blank" rel="noopener noreferrer">{children}</a>,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
};

/**
 * Render content with citations
 */
const renderContentWithCitations = (content: unknown): React.ReactNode => {
  const { text, annotations } = parseContentArray(content);

  if (!annotations || annotations.length === 0) {
    return <MarkdownContent text={text} />;
  }

  // For text with citations, we'll render markdown for the full text
  // and add citation markers inline, then show citation cards below
  const sortedAnnotations = [...annotations].sort(
    (a, b) => a.start_index - b.start_index,
  );

  // Build text with citation markers inserted inline
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;

  sortedAnnotations.forEach((annotation, idx) => {
    if (lastIndex < annotation.start_index) {
      const textBefore = text.substring(lastIndex, annotation.start_index);
      parts.push(
        <MarkdownContent key={`text-before-${idx}`} text={textBefore} />
      );
    }

    const citedText = text.substring(annotation.start_index, annotation.end_index);
    parts.push(
      <span key={`citation-${idx}`} className="inline">
        <MarkdownContent text={citedText} />
        <sup className="text-blue-400 font-semibold ml-0.5 text-[10px] bg-blue-500/10 px-0.5 rounded">
          [{idx + 1}]
        </sup>
      </span>
    );

    lastIndex = annotation.end_index;
  });

  if (lastIndex < text.length) {
    const textAfter = text.substring(lastIndex);
    parts.push(
      <MarkdownContent key="text-end" text={textAfter} />
    );
  }

  return (
    <div className="space-y-3">
      <div className="prose prose-invert prose-sm max-w-none text-xs md:text-sm">
        {parts}
      </div>
      
      {/* Citation Cards */}
      <div className="space-y-2 pt-2 border-t border-slate-700/40">
        {sortedAnnotations.map((annotation, idx) => (
          <a
            key={`citation-card-${idx}`}
            href={annotation.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-2 p-2.5 rounded-lg bg-gray-100 dark:bg-slate-800/40 border border-gray-200 dark:border-slate-700/50 hover:border-blue-500/50 hover:bg-slate-800/60 transition-all group"
          >
            <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 text-[10px] font-semibold mt-0.5">
              {idx + 1}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-start gap-2">
                <svg
                  className="flex-shrink-0 w-4 h-4 text-gray-600 dark:text-slate-400 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors mt-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                  />
                </svg>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700 dark:text-slate-200 group-hover:text-blue-300 transition-colors truncate">
                    {annotation.title}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-slate-500 group-hover:text-gray-800 dark:group-hover:text-slate-400 transition-colors truncate mt-0.5">
                    {new URL(annotation.url).hostname}
                  </p>
                </div>
                <svg
                  className="flex-shrink-0 w-3.5 h-3.5 text-gray-600 dark:text-slate-500 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors mt-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

export function AssistantMessageBlock({
  content,
  status = "completed",
  timestamp,
  isHidden,
  label,
  subagentType,
}: AssistantMessageBlockProps) {
  const { text } = parseContentArray(content);
  const hasContent = text && text.trim().length > 0;
  const showStreamingPlaceholder = status === "streaming" && !hasContent;

  return (
    <MessageBlock
      type="assistant"
      status={status}
      timestamp={timestamp}
      label={label}
      isHidden={isHidden}
    >
      <div className="text-xs md:text-sm text-slate-100">
        {showStreamingPlaceholder ? (
          <div className="flex items-center gap-2 text-slate-300">
            <svg
              className="h-4 w-4 animate-spin text-amber-200"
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
            <span>
              {subagentType ? (
                <>
                  <span className="font-medium">{subagentType}</span> is composing a reply…
                </>
              ) : (
                "Agent is composing a reply…"
              )}
            </span>
          </div>
        ) : (
          <div className="relative">
            {renderContentWithCitations(content)}
            {/* Typing cursor for streaming */}
            {status === "streaming" && hasContent && (
              <span className="inline-block w-0.5 h-4 bg-blue-400 animate-pulse ml-0.5 align-middle"></span>
            )}
          </div>
        )}
      </div>
    </MessageBlock>
  );
}

