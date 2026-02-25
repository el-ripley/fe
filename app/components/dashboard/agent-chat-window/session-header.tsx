"use client";

import React, { useState, useRef, useEffect } from "react";
import { Timer, GitBranch, Plus, X, Check, ChevronDown } from "lucide-react";
import { OpenAIConversation } from "../../../../types";
import { BranchDropdown } from "./branch-dropdown";

interface SessionHeaderProps {
  activeConversation: OpenAIConversation | null;
  activeConversationId: string | null;
  conversations: OpenAIConversation[];
  conversationsLoading: boolean;
  editingConversationId: string | null;
  editingConversationTitle: string;
  openBranchDropdownId: string | null;
  branchButtonRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  isHistoryDropdownOpen: boolean;
  timerButtonRef: React.RefObject<HTMLButtonElement | null>;
  createConversationStatus: { isLoading: boolean };
  onSelectConversation: (conversation: OpenAIConversation) => void;
  onDoubleClickConversation: (conversation: OpenAIConversation, event: React.MouseEvent) => void;
  onSaveEditConversation: (conversationId: string) => void;
  onCancelEditConversation: () => void;
  onSetEditingConversationTitle: (title: string) => void;
  onSetOpenBranchDropdownId: (id: string | null) => void;
  onSelectBranch: (conversationId: string, branchId: string) => Promise<void>;
  onUpdateBranchName: (conversationId: string, branchId: string, branchName: string | null) => Promise<void>;
  onCreateConversation: () => Promise<void>;
  onToggleHistoryDropdown: () => void;
  conversationDetail?: {
    branches?: Array<{ id: string; branch_name?: string | null; is_active: boolean }>;
    current_branch_id?: string | null;
  } | null;
}

export function SessionHeader({
  activeConversation,
  activeConversationId,
  conversationsLoading,
  editingConversationId,
  editingConversationTitle,
  openBranchDropdownId,
  branchButtonRefs,
  isHistoryDropdownOpen,
  timerButtonRef,
  createConversationStatus,
  onSelectConversation,
  onDoubleClickConversation,
  onSaveEditConversation,
  onCancelEditConversation,
  onSetEditingConversationTitle,
  onSetOpenBranchDropdownId,
  onSelectBranch,
  onUpdateBranchName,
  onCreateConversation,
  onToggleHistoryDropdown,
  conversationDetail,
}: SessionHeaderProps) {
  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);
  const branchDropdownRef = useRef<HTMLDivElement>(null);

  const activeBranchId = React.useMemo(() => {
    if (!conversationDetail) return undefined;
    return (
      conversationDetail.current_branch_id ??
      conversationDetail.branches?.find((branch) => branch.is_active)?.id ??
      undefined
    );
  }, [conversationDetail]);

  const activeBranch = React.useMemo(() => {
    if (!conversationDetail?.branches || !activeBranchId) return null;
    return conversationDetail.branches.find((b) => b.id === activeBranchId) ?? null;
  }, [conversationDetail?.branches, activeBranchId]);

  const branchCount = conversationDetail?.branches?.length ?? 0;
  const displayName = activeConversation?.title || "Untitled conversation";
  const isEditing = editingConversationId === activeConversationId;

  // Close branch dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        branchDropdownRef.current &&
        !branchDropdownRef.current.contains(event.target as Node) &&
        branchButtonRefs.current[activeConversationId ?? ""] &&
        !branchButtonRefs.current[activeConversationId ?? ""]?.contains(event.target as Node)
      ) {
        setIsBranchDropdownOpen(false);
        onSetOpenBranchDropdownId(null);
      }
    };

    if (isBranchDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isBranchDropdownOpen, activeConversationId, branchButtonRefs, onSetOpenBranchDropdownId]);

  const handleBranchDropdownToggle = () => {
    if (!activeConversationId) return;
    const newState = !isBranchDropdownOpen;
    setIsBranchDropdownOpen(newState);
    onSetOpenBranchDropdownId(newState ? activeConversationId : null);
  };

  return (
    <div className="flex-shrink-0 border-b border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/50">
      <div className="flex items-center justify-between px-2 md:px-4 py-2 md:py-3 h-[52px] md:h-[60px]">
        {/* Left Side: Session Title & Branch */}
        <div className="flex items-center gap-2 md:gap-3 flex-1 min-w-0">
          {conversationsLoading && !activeConversation ? (
            <div className="text-xs md:text-sm text-gray-500 dark:text-slate-400">Loading conversations...</div>
          ) : activeConversation ? (
            <>
              {/* Active Indicator */}
              <div className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0"></div>

              {/* Session Title */}
              {isEditing ? (
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <input
                    type="text"
                    value={editingConversationTitle}
                    onChange={(e) => onSetEditingConversationTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        onSaveEditConversation(activeConversation.id);
                      } else if (e.key === "Escape") {
                        onCancelEditConversation();
                      }
                    }}
                    className="flex-1 px-2 md:px-3 py-1 md:py-1.5 text-sm md:text-base font-semibold bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-md text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-0"
                    autoFocus
                    maxLength={255}
                  />
                  <button
                    onClick={() => onSaveEditConversation(activeConversation.id)}
                    className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-700 rounded transition-colors"
                    title="Save"
                  >
                    <Check className="w-4 h-4 text-green-400" />
                  </button>
                  <button
                    onClick={onCancelEditConversation}
                    className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-700 rounded transition-colors"
                    title="Cancel"
                  >
                    <X className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              ) : (
                <h2
                  className="text-sm md:text-base font-semibold text-gray-900 dark:text-slate-100 truncate cursor-pointer hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
                  onDoubleClick={(e) => onDoubleClickConversation(activeConversation, e)}
                  title="Double click to rename"
                >
                  {displayName}
                </h2>
              )}

              {/* Branch Indicator */}
              {activeBranchId && conversationDetail?.branches && conversationDetail.branches.length > 0 && (
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div
                    ref={(el) => {
                      if (activeConversationId) {
                        branchButtonRefs.current[activeConversationId] = el;
                      }
                    }}
                    className="relative"
                  >
                    <button
                      onClick={handleBranchDropdownToggle}
                      className="flex items-center gap-1 md:gap-1.5 px-2 md:px-2.5 py-1 md:py-1.5 rounded-md bg-gray-100 dark:bg-slate-800/60 hover:bg-gray-200 dark:hover:bg-slate-700 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-200 text-xs md:text-sm transition-colors"
                    >
                      <GitBranch className="w-3 h-3 md:w-3.5 md:h-3.5" />
                      <span className="font-medium">
                        {activeBranch?.branch_name || "Unnamed branch"}
                      </span>
                      {branchCount > 1 && (
                        <span className="px-1.5 py-0.5 bg-gray-200 dark:bg-slate-700 rounded text-xs">
                          {branchCount}
                        </span>
                      )}
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    {isBranchDropdownOpen && activeConversationId && (
                      <div ref={branchDropdownRef}>
                        <BranchDropdown
                          isOpen={true}
                          onClose={() => {
                            setIsBranchDropdownOpen(false);
                            onSetOpenBranchDropdownId(null);
                          }}
                          buttonRef={{
                            current: branchButtonRefs.current[activeConversationId],
                          }}
                          conversationId={activeConversationId}
                          onSelectBranch={(branchId) =>
                            onSelectBranch(activeConversationId, branchId)
                          }
                          onUpdateBranchName={(convId, branchId, branchName) =>
                            onUpdateBranchName(convId, branchId, branchName)
                          }
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-sm text-gray-500 dark:text-slate-400">No conversation selected</div>
          )}
        </div>

        {/* Right Side: Quick Actions */}
        <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
          <button
            ref={timerButtonRef}
            onClick={onToggleHistoryDropdown}
            className={`flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-md transition-colors ${
              isHistoryDropdownOpen
                ? "bg-blue-600 text-white"
                : "bg-gray-200 dark:bg-slate-700/50 text-gray-600 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-700"
            }`}
            title="Conversation History"
          >
            <Timer className="w-3.5 h-3.5 md:w-4 md:h-4" />
          </button>
          <button
            onClick={onCreateConversation}
            className="flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-md bg-gray-200 dark:bg-slate-700/50 text-gray-600 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={createConversationStatus.isLoading}
            title="Add new session"
          >
            {createConversationStatus.isLoading ? (
              <svg
                className="animate-spin h-4 w-4 text-gray-600 dark:text-slate-300"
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
            ) : (
              <Plus className="w-3.5 h-3.5 md:w-4 md:h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

