"use client";

import React from "react";
import { X } from "lucide-react";

interface ContextJsonModalProps {
  isOpen: boolean;
  onClose: () => void;
  contextJson: unknown;
  isLoading?: boolean;
}

export function ContextJsonModal({
  isOpen,
  onClose,
  contextJson,
  isLoading = false,
}: ContextJsonModalProps) {
  const jsonString = React.useMemo(() => {
    if (!contextJson) return "";
    try {
      return JSON.stringify(contextJson, null, 2);
    } catch (error) {
      console.error("Failed to stringify JSON", error);
      return String(contextJson);
    }
  }, [contextJson]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl h-[80vh] bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-slate-800">
          <h2 className="text-lg font-semibold text-gray-700 dark:text-slate-200">
            Context JSON (Raw)
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto mb-4"></div>
                <p className="text-gray-500 dark:text-slate-400">Loading context...</p>
              </div>
            </div>
          ) : jsonString ? (
            <pre className="text-sm text-gray-600 dark:text-slate-300 font-mono whitespace-pre-wrap break-words">
              {jsonString}
            </pre>
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500 dark:text-slate-400">No context available</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 p-4 border-t border-gray-200 dark:border-slate-800">
          <button
            onClick={handleCopy}
            disabled={!jsonString || isLoading}
            className="px-4 py-2 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200 rounded-md hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Copy JSON
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

