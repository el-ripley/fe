"use client";

import React, { useState, useEffect } from "react";
import { GitBranch, Timer, Plus } from "lucide-react";
import { OpenAIConversation } from "../../../../types";
import { BranchDropdown } from "./branch-dropdown";

interface ConversationTabsProps {
  conversations: OpenAIConversation[];
  activeConversationId: string | null;
  openBranchDropdownId: string | null;
  branchButtonRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  editingConversationId: string | null;
  editingConversationTitle: string;
  conversationDetails: Record<string, {
    branches?: Array<{ id: string; branch_name?: string | null; is_active: boolean }>;
    current_branch_id?: string | null;
  }>;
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
  onToggleHistoryDropdown: () => void;
  onCreateConversation: () => Promise<void>;
}

export function ConversationTabs({
  conversations,
  activeConversationId,
  openBranchDropdownId,
  branchButtonRefs,
  editingConversationId,
  editingConversationTitle,
  conversationDetails,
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
  onToggleHistoryDropdown,
  onCreateConversation,
}: ConversationTabsProps) {
  const [localOpenBranchDropdownId, setLocalOpenBranchDropdownId] = useState<string | null>(null);

  // Sync with parent state
  useEffect(() => {
    setLocalOpenBranchDropdownId(openBranchDropdownId);
  }, [openBranchDropdownId]);

  const handleBranchIconClick = (conversationId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newState = localOpenBranchDropdownId === conversationId ? null : conversationId;
    setLocalOpenBranchDropdownId(newState);
    onSetOpenBranchDropdownId(newState);
  };

  const handleBranchSelect = async (conversationId: string, branchId: string) => {
    if (onSelectConversation) {
      const conversation = conversations.find(c => c.id === conversationId);
      if (conversation) {
        onSelectConversation(conversation);
      }
    }
    if (onSelectBranch) {
      await onSelectBranch(conversationId, branchId);
    }
    setLocalOpenBranchDropdownId(null);
    onSetOpenBranchDropdownId(null);
  };

  // Close branch dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Check if click is inside any branch button or dropdown
      const clickedInsideBranchButton = Object.values(branchButtonRefs.current).some((ref) => {
        return ref && ref.contains(event.target as Node);
      });
      
      if (clickedInsideBranchButton) {
        return; // Don't close if clicking inside a branch button
      }

      // Check if click is inside the branch dropdown itself
      const target = event.target as HTMLElement;
      if (target && target.closest('[data-branch-dropdown="true"]')) {
        return; // Don't close if clicking inside the dropdown
      }

      if (localOpenBranchDropdownId) {
        setLocalOpenBranchDropdownId(null);
        onSetOpenBranchDropdownId(null);
      }
    };

    if (localOpenBranchDropdownId) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [localOpenBranchDropdownId, branchButtonRefs, onSetOpenBranchDropdownId]);

  return (
    <div className="flex-shrink-0 border-b border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/50">
      <div className="flex items-center justify-between px-3 py-2 h-[44px]">
        {/* Left Side: Conversation Tabs */}
        <div className="flex items-center gap-1.5 flex-1 min-w-0 overflow-x-auto">
          {conversations.length > 0 ? conversations.map((conversation) => {
        const isActive = conversation.id === activeConversationId;
        const isEditing = editingConversationId === conversation.id;
        const detail = conversationDetails[conversation.id];
        const isBranchDropdownOpen = localOpenBranchDropdownId === conversation.id;
        const displayName = conversation.title || "Untitled conversation";

        return (
          <div
            key={conversation.id}
            onClick={() => {
              if (!isEditing) {
                onSelectConversation(conversation);
              }
            }}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-md transition-colors group cursor-pointer ${
              isActive
                ? "bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700"
                : "bg-gray-100 dark:bg-slate-800/50 hover:bg-gray-100 dark:hover:bg-slate-800/70"
            }`}
          >
            {/* Active Indicator */}
            {isActive && (
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full flex-shrink-0"></div>
            )}

            {/* Conversation Title */}
            {isEditing ? (
              <input
                type="text"
                value={editingConversationTitle}
                onChange={(e) => onSetEditingConversationTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    onSaveEditConversation(conversation.id);
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    onCancelEditConversation();
                  }
                }}
                onBlur={() => {
                  if (editingConversationTitle.trim() !== (conversation.title || "")) {
                    onSaveEditConversation(conversation.id);
                  } else {
                    onCancelEditConversation();
                  }
                }}
                className="px-1.5 py-0.5 text-xs font-medium bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500 min-w-0 flex-1"
                autoFocus
                maxLength={255}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <>
                <span
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    onDoubleClickConversation(conversation, e);
                  }}
                  className="text-xs font-medium text-gray-900 dark:text-slate-100 truncate hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex-1 min-w-0 cursor-text"
                  title="Double click to rename"
                >
                  {displayName}
                </span>

                {/* Branch Button - Always show if conversation has branches or is active */}
                {(detail?.branches && detail.branches.length > 0) || isActive ? (
                  <div
                    ref={(el) => {
                      branchButtonRefs.current[conversation.id] = el;
                    }}
                    className="relative flex-shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={(e) => handleBranchIconClick(conversation.id, e)}
                      className="p-1 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-700 rounded transition-colors"
                      title="View branches"
                    >
                      <GitBranch className="w-3 h-3" />
                    </button>
                    {isBranchDropdownOpen && (
                      <BranchDropdown
                        isOpen={true}
                        onClose={() => {
                          setLocalOpenBranchDropdownId(null);
                          onSetOpenBranchDropdownId(null);
                        }}
                        buttonRef={{
                          current: branchButtonRefs.current[conversation.id],
                        }}
                        conversationId={conversation.id}
                        onSelectBranch={(branchId) =>
                          handleBranchSelect(conversation.id, branchId)
                        }
                        onUpdateBranchName={onUpdateBranchName}
                      />
                    )}
                  </div>
                ) : null}
              </>
            )}
          </div>
        );
      }) : (
        <div className="text-xs text-gray-500 dark:text-slate-400 px-2">
          No conversations yet
        </div>
      )}
        </div>

        {/* Right Side: Quick Actions */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            ref={timerButtonRef}
            onClick={onToggleHistoryDropdown}
            className={`flex items-center justify-center w-7 h-7 rounded-md transition-colors ${
              isHistoryDropdownOpen
                ? "bg-blue-600 text-white"
                : "bg-gray-200 dark:bg-slate-700/50 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700"
            }`}
            title="Conversation History"
          >
            <Timer className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onCreateConversation}
            className="flex items-center justify-center w-7 h-7 rounded-md bg-gray-200 dark:bg-slate-700/50 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={createConversationStatus.isLoading}
            title="Add new session"
          >
            {createConversationStatus.isLoading ? (
              <svg
                className="animate-spin h-3.5 w-3.5 text-gray-600 dark:text-slate-300"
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
              <Plus className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

