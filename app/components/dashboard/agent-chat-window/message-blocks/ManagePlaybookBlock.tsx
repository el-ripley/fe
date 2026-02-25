"use client";

import React, { useState } from "react";
import { MessageStatus } from "./MessageBlock";

const CONTENT_PREVIEW_LENGTH = 200;
const DESCRIPTION_TRUNCATE_LENGTH = 50;

interface ManagePlaybookBlockProps {
  arguments?: Record<string, unknown> | null;
  result?: unknown | null;
  status?: MessageStatus;
  timestamp?: string;
  isHidden?: boolean;
  defaultCollapsed?: boolean;
}

type PlaybookMode = "create" | "update" | "delete" | "search";

const MODE_LABELS: Record<PlaybookMode, string> = {
  create: "Create",
  update: "Update",
  delete: "Delete",
  search: "Search",
};

const getMode = (args: Record<string, unknown> | null | undefined): PlaybookMode | null => {
  const m = args?.mode;
  if (m === "create" || m === "update" || m === "delete" || m === "search") return m;
  return null;
};

const getResultSuccess = (result: unknown): boolean | null => {
  if (result === null || result === undefined) return null;
  if (typeof result === "object" && result !== null && "success" in result) {
    return Boolean((result as Record<string, unknown>).success);
  }
  return null;
};

const safeStr = (v: unknown): string => {
  if (v == null) return "";
  if (typeof v === "string") return v;
  return String(v);
};

const truncate = (text: string, maxLen: number): string => {
  if (!text || text.length <= maxLen) return text;
  return text.slice(0, maxLen).trim() + "…";
};

/** Get display value: prefer result, fallback to args */
function fieldFromResultOrArgs(
  result: Record<string, unknown> | null,
  args: Record<string, unknown> | null,
  key: string
): string {
  const fromResult = result?.[key];
  if (fromResult != null && typeof fromResult === "string") return fromResult;
  const fromArgs = args?.[key];
  if (fromArgs != null && typeof fromArgs === "string") return fromArgs;
  return "";
}

export function ManagePlaybookBlock({
  arguments: args,
  result,
  status = "completed",
  timestamp,
  isHidden,
  defaultCollapsed = true,
}: ManagePlaybookBlockProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  const hasResult = result !== null && result !== undefined;
  const isExecuting = status === "in_progress" || status === "streaming";
  const resultObj = (hasResult && typeof result === "object" && result !== null
    ? result as Record<string, unknown>
    : null);
  const argsObj = (args && typeof args === "object" ? args : null) as Record<string, unknown> | null;
  const mode = getMode(argsObj) ?? getMode(resultObj as Record<string, unknown> | null);
  const resultSuccess = getResultSuccess(result);
  const isFailed = hasResult && resultSuccess === false;
  const description = safeStr(argsObj?.description ?? "").trim();
  const truncatedDesc = truncate(description, DESCRIPTION_TRUNCATE_LENGTH);

  if (isHidden) return null;

  return (
    <div className="rounded bg-gray-100 dark:bg-slate-700/20 transition-colors">
      {/* Header row */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex items-center justify-between py-2 px-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-slate-700/30 transition-colors rounded gap-2"
        type="button"
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <svg
            className="h-4 w-4 flex-shrink-0 text-gray-600 dark:text-slate-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          {mode != null && (
            <span
              className={`flex-shrink-0 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                mode === "create"
                  ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                  : mode === "update"
                    ? "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300"
                    : mode === "delete"
                      ? "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-300"
                      : "bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300"
              }`}
            >
              {MODE_LABELS[mode]}
            </span>
          )}
          {!isExecuting && hasResult && resultSuccess === true && (
            <svg
              className="h-4 w-4 flex-shrink-0 text-emerald-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
          {!isExecuting && hasResult && resultSuccess === false && (
            <svg
              className="h-4 w-4 flex-shrink-0 text-red-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
          {isExecuting && (
            <svg
              className="h-3.5 w-3.5 flex-shrink-0 animate-spin text-gray-500 dark:text-slate-400"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
          {description && (
            <span className="text-xs text-gray-600 dark:text-slate-500 truncate ml-1">{truncatedDesc}</span>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {timestamp && <span className="text-[11px] text-gray-500 dark:text-slate-500">{timestamp}</span>}
          <svg
            className={`h-4 w-4 text-gray-500 dark:text-slate-400 transition-transform ${isCollapsed ? "" : "rotate-90"}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </button>

      {/* Expanded content */}
      {!isCollapsed && (
        <div className="px-3 pb-3">
          <div className="border-t border-gray-300 dark:border-slate-600/30 pt-3 space-y-3">
            {/* Status */}
            {!isExecuting && hasResult && (
              <div className="flex items-center gap-1.5">
                {resultSuccess === true ? (
                  <>
                    <svg className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-xs text-emerald-600 dark:text-emerald-400">Success</span>
                  </>
                ) : (
                  <>
                    <svg className="h-3.5 w-3.5 text-red-500 dark:text-red-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span className="text-xs text-red-600 dark:text-red-400">Failed</span>
                    {resultObj?.error_type != null && resultObj.error_type !== "" ? (
                      <span className="text-[11px] text-gray-500 dark:text-slate-500">({safeStr(resultObj.error_type)})</span>
                    ) : null}
                  </>
                )}
              </div>
            )}

            {isExecuting ? (
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-300">
                <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span>Managing playbook…</span>
              </div>
            ) : null}

            {/* Error message */}
            {isFailed && resultObj?.error != null && resultObj.error !== "" ? (
              <p className="text-sm text-red-600 dark:text-red-300">{safeStr(resultObj.error)}</p>
            ) : null}

            {/* create: title, situation, content, playbook_id */}
            {mode === "create" && !isFailed && (
              <>
                <FieldRow label="Title" value={fieldFromResultOrArgs(resultObj, argsObj, "title")} />
                <FieldRow label="Situation" value={fieldFromResultOrArgs(resultObj, argsObj, "situation")} />
                <FieldRow label="Content" value={fieldFromResultOrArgs(resultObj, argsObj, "content")} multiline />
                {resultObj?.playbook_id != null && String(resultObj.playbook_id) !== "" ? (
                  <FieldRow label="Playbook ID" value={safeStr(resultObj.playbook_id)} mono />
                ) : null}
              </>
            )}

            {/* update: playbook_id, updated_fields, then title/situation/content if present */}
            {mode === "update" && !isFailed && (
              <>
                <FieldRow label="Playbook ID" value={safeStr(resultObj?.playbook_id ?? argsObj?.playbook_id)} mono />
                {Array.isArray(resultObj?.updated_fields) && resultObj.updated_fields.length > 0 && (
                  <FieldRow label="Updated fields" value={(resultObj.updated_fields as string[]).join(", ")} />
                )}
                {fieldFromResultOrArgs(resultObj, argsObj, "title") && (
                  <FieldRow label="Title" value={fieldFromResultOrArgs(resultObj, argsObj, "title")} />
                )}
                {fieldFromResultOrArgs(resultObj, argsObj, "situation") && (
                  <FieldRow label="Situation" value={fieldFromResultOrArgs(resultObj, argsObj, "situation")} />
                )}
                {fieldFromResultOrArgs(resultObj, argsObj, "content") && (
                  <FieldRow label="Content" value={fieldFromResultOrArgs(resultObj, argsObj, "content")} multiline />
                )}
                {argsObj?.tags != null && Array.isArray(argsObj.tags) && (argsObj.tags as string[]).length > 0 && (
                  <FieldRow label="Tags" value={(argsObj.tags as string[]).join(", ")} />
                )}
              </>
            )}

            {/* delete: playbook_id */}
            {mode === "delete" && !isFailed && (
              <FieldRow label="Playbook ID" value={safeStr(resultObj?.playbook_id ?? argsObj?.playbook_id)} mono />
            )}

            {/* search: query, result_count, results list */}
            {mode === "search" && !isFailed && (
              <>
                {argsObj?.query != null && String(argsObj.query) !== "" ? (
                  <FieldRow label="Query" value={safeStr(argsObj.query)} />
                ) : null}
                {typeof resultObj?.result_count === "number" && (
                  <FieldRow label="Results" value={`${resultObj.result_count} playbook(s)`} />
                )}
                {Array.isArray(resultObj?.results) && (resultObj.results as Record<string, unknown>[]).length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs text-gray-600 dark:text-slate-400">Matches</p>
                    <ul className="space-y-2">
                      {(resultObj.results as Record<string, unknown>[]).map((item, idx) => (
                        <li
                          key={String(item.playbook_id ?? idx)}
                          className="rounded border border-gray-300 dark:border-slate-600/50 bg-gray-50 dark:bg-slate-800/50 p-2 text-xs"
                        >
                          {item.title != null && String(item.title) !== "" ? (
                            <p className="font-medium text-gray-800 dark:text-slate-200">{safeStr(item.title)}</p>
                          ) : null}
                          {item.situation != null && safeStr(item.situation) ? (
                            <p className="mt-0.5 text-gray-600 dark:text-slate-400">{truncate(safeStr(item.situation), 120)}</p>
                          ) : null}
                          {item.content != null && safeStr(item.content) ? (
                            <p className="mt-0.5 text-gray-600 dark:text-slate-500 whitespace-pre-wrap break-words">
                              {truncate(safeStr(item.content), CONTENT_PREVIEW_LENGTH)}
                            </p>
                          ) : null}
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            {typeof item.score === "number" && (
                              <span className="text-[10px] text-gray-500 dark:text-slate-500">score: {item.score.toFixed(2)}</span>
                            )}
                            {Array.isArray(item.tags) && (item.tags as string[]).length > 0 && (
                              <span className="text-[10px] text-gray-500 dark:text-slate-500">
                                {(item.tags as string[]).join(", ")}
                              </span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}

            {/* Full description when expanded */}
            {description && (
              <p className="text-xs text-gray-600 dark:text-slate-500 border-t border-gray-300 dark:border-slate-600/30 pt-2">{description}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function FieldRow({
  label,
  value,
  multiline,
  mono,
}: { label: string; value: string; multiline?: boolean; mono?: boolean }) {
  if (!value) return null;
  return (
    <div className="min-w-0">
      <p className="text-xs text-gray-600 dark:text-slate-400 mb-0.5">{label}</p>
      <p
        className={`text-sm text-gray-800 dark:text-slate-200 whitespace-pre-wrap break-words ${mono ? "font-mono text-xs" : ""}`}
      >
        {multiline ? value : value.length > CONTENT_PREVIEW_LENGTH ? truncate(value, CONTENT_PREVIEW_LENGTH) : value}
      </p>
    </div>
  );
}
