"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import type { AgentBlockResponse } from "@/types/api/agent-block.api";

interface AgentBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Current block status from API (for initial toggle/reason). */
  currentStatus: AgentBlockResponse | undefined;
  /** Called when user clicks Save. Modal does not call API; parent performs upsert. */
  onSave: (payload: { is_active: boolean; reason: string | null }) => Promise<void>;
  isLoading?: boolean;
}

export function AgentBlockModal({
  isOpen,
  onClose,
  currentStatus,
  onSave,
  isLoading = false,
}: AgentBlockModalProps) {
  const [isActive, setIsActive] = useState(false);
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setIsActive(currentStatus?.is_blocked ?? false);
    setReason(currentStatus?.reason ?? "");
  }, [isOpen, currentStatus?.is_blocked, currentStatus?.reason]);

  const handleSave = async () => {
    try {
      await onSave({
        is_active: isActive,
        reason: reason.trim() || null,
      });
      onClose();
    } catch {
      // Parent shows toast; rethrow so caller knows not to close
      throw new Error("Save failed");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div
        className="w-full max-w-md rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-200 dark:border-slate-700 px-4 py-3">
          <h3 className="text-base font-semibold text-slate-100">
            Block suggest_response agent
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <p className="text-sm text-slate-400">
            When blocked, the AI agent will not suggest replies for this conversation.
          </p>

          <div className="flex items-center justify-between">
            <label htmlFor="agent-block-toggle" className="text-sm font-medium text-slate-200">
              Block agent
            </label>
            <button
              id="agent-block-toggle"
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => setIsActive((v) => !v)}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${
                isActive ? "bg-amber-500/80" : "bg-slate-600"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition ${
                  isActive ? "translate-x-5" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <div>
            <label htmlFor="agent-block-reason" className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1">
              Reason (optional)
            </label>
            <textarea
              id="agent-block-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. user requested to disable"
              rows={3}
              className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-950/60 px-3 py-2 text-sm text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:border-blue-500 focus:outline-none resize-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-200 dark:border-slate-700 px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isLoading}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-gray-900 dark:text-white hover:bg-blue-500 transition-colors disabled:opacity-50"
          >
            {isLoading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
