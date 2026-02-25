"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import { MessageStatus } from "./MessageBlock";

interface GetSkillBlockProps {
  arguments?: Record<string, unknown> | null;
  result?: unknown | null;
  status?: MessageStatus;
  timestamp?: string;
  isHidden?: boolean;
  defaultCollapsed?: boolean;
}

const getSkillName = (
  args: Record<string, unknown> | null | undefined,
  result: unknown
): string => {
  const resultObj =
    result && typeof result === "object"
      ? (result as Record<string, unknown>)
      : null;
  if (resultObj?.skill_name && typeof resultObj.skill_name === "string") {
    return resultObj.skill_name;
  }
  if (args?.skill_name && typeof args.skill_name === "string") {
    return args.skill_name;
  }
  return "Skill";
};

const getSkillContent = (result: unknown): string => {
  if (!result || typeof result !== "object") return "";
  const obj = result as Record<string, unknown>;
  if (obj.content && typeof obj.content === "string") {
    return obj.content;
  }
  return "";
};

const getResultSuccess = (result: unknown): boolean | null => {
  if (result === null || result === undefined) return null;
  if (typeof result === "object" && result !== null && "success" in result) {
    return Boolean((result as Record<string, unknown>).success);
  }
  return null;
};

export function GetSkillBlock({
  arguments: args,
  result,
  status = "completed",
  timestamp,
  isHidden,
  defaultCollapsed = true,
}: GetSkillBlockProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  const hasResult = result !== null && result !== undefined;
  const isExecuting = status === "in_progress" || status === "streaming";
  const skillName = getSkillName(args ?? null, result);
  const skillContent = getSkillContent(result);
  const resultSuccess = getResultSuccess(result);

  if (isHidden) return null;

  return (
    <div className="rounded bg-slate-700/20 transition-colors">
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex items-center justify-between py-2 px-3 cursor-pointer hover:bg-slate-700/30 transition-colors rounded gap-2"
        type="button"
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {/* Skill icon (lightbulb – knowledge/capability, distinct from playbook book) */}
          <svg
            className="h-4 w-4 flex-shrink-0 text-slate-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
            />
          </svg>
          <span className="text-sm text-slate-200 truncate">{skillName}</span>
          {!isExecuting && hasResult && resultSuccess === true && (
            <svg
              className="h-4 w-4 flex-shrink-0 text-emerald-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
          {!isExecuting && hasResult && resultSuccess === false && (
            <svg
              className="h-4 w-4 flex-shrink-0 text-red-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          )}
          {isExecuting && (
            <svg
              className="h-3.5 w-3.5 flex-shrink-0 animate-spin text-slate-400"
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
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          )}
          {timestamp && (
            <span className="text-[11px] text-slate-500 flex-shrink-0">
              {timestamp}
            </span>
          )}
        </div>
        <svg
          className={`h-4 w-4 text-slate-400 flex-shrink-0 transition-transform ${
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
        <div className="px-3 pb-3">
          <div className="border-t border-slate-600/30 pt-3">
            {isExecuting && !skillContent && (
              <div className="flex items-center gap-2 text-sm text-slate-400">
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
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                <span>Loading skill...</span>
              </div>
            )}
            {skillContent && (
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown
                  components={{
                    h1: ({ children }) => (
                      <h1 className="text-base font-bold text-slate-100 mt-3 mb-2 first:mt-0">
                        {children}
                      </h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="text-sm font-bold text-slate-100 mt-3 mb-1">
                        {children}
                      </h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="text-sm font-semibold text-slate-200 mt-2 mb-1">
                        {children}
                      </h3>
                    ),
                    p: ({ children }) => (
                      <p className="text-slate-200 mb-2 leading-relaxed text-sm">
                        {children}
                      </p>
                    ),
                    ul: ({ children }) => (
                      <ul className="list-disc list-inside mb-2 text-slate-200 space-y-1 text-sm">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="list-decimal list-inside mb-2 text-slate-200 space-y-1 text-sm">
                        {children}
                      </ol>
                    ),
                    li: ({ children }) => (
                      <li className="text-slate-200">{children}</li>
                    ),
                    code: ({ children, className }) => {
                      const isInline = !className;
                      return isInline ? (
                        <code className="bg-slate-800/50 px-1.5 py-0.5 rounded text-xs font-mono text-blue-300">
                          {children}
                        </code>
                      ) : (
                        <code className="block bg-slate-900/70 p-3 rounded-md text-xs font-mono text-slate-200 overflow-x-auto mb-2 whitespace-pre-wrap">
                          {children}
                        </code>
                      );
                    },
                    pre: ({ children }) => <pre className="mb-2">{children}</pre>,
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-slate-600 pl-3 italic text-slate-300 mb-2 text-sm">
                        {children}
                      </blockquote>
                    ),
                  }}
                >
                  {skillContent}
                </ReactMarkdown>
              </div>
            )}
            {!skillContent && !isExecuting && (
              <p className="text-xs italic text-slate-500">
                No skill content available.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
