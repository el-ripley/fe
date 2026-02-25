"use client";

import { useMemo, useRef, useEffect, useState } from "react";
import { MessageSquare, GitBranch } from "lucide-react";

import { OpenAIConversation } from "../../../../types";
import { BranchDropdown } from "./branch-dropdown";

interface ConversationHistoryDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  onSelectConversation?: (itemId: string) => void;
  onRenameConversation?: (conversationId: string, newTitle: string) => Promise<void> | void;
  onSelectBranch?: (conversationId: string, branchId: string) => Promise<void> | void;
  onUpdateBranchName?: (conversationId: string, branchId: string, branchName: string | null) => Promise<void> | void;
  conversations?: OpenAIConversation[];
  isLoading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
}

export function ConversationHistoryDropdown({
  isOpen,
  onClose,
  buttonRef,
  onSelectConversation,
  onRenameConversation,
  onSelectBranch,
  onUpdateBranchName,
  conversations = [],
  isLoading = false,
  hasMore = false,
  onLoadMore,
}: ConversationHistoryDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [openBranchDropdownId, setOpenBranchDropdownId] = useState<string | null>(null);
  const branchButtonRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Position dropdown relative to button
  const [position, setPosition] = useState({ top: 0, right: 0 });

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
      });
    }
  }, [isOpen, buttonRef]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isOpen, onClose, buttonRef]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setEditingId(null);
      setEditValue("");
      setSavingId(null);
      setOpenBranchDropdownId(null);
    }
  }, [isOpen]);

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

      if (openBranchDropdownId) {
        setOpenBranchDropdownId(null);
      }
    };

    if (isOpen && openBranchDropdownId) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isOpen, openBranchDropdownId]);

  const formatTimestamp = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);

    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days}d ago`;
    if (days < 14) return "1w ago";
    if (days < 30) return `${weeks}w ago`;
    if (days < 60) return "1mo ago";
    return `${months}mo ago`;
  };

  const sortTimeLabels = (a: string, b: string) => {
    const order: Record<string, number> = {
      Today: 0,
      Yesterday: 1,
    };

    const aOrder = order[a] ?? 999;
    const bOrder = order[b] ?? 999;

    if (aOrder !== 999 || bOrder !== 999) {
      return aOrder - bOrder;
    }

    const aNum = Number(a.match(/\d+/)?.[0] ?? 0);
    const bNum = Number(b.match(/\d+/)?.[0] ?? 0);

    if (a.includes("d ago") && b.includes("d ago")) return aNum - bNum;
    if (a.includes("w ago") && b.includes("w ago")) return aNum - bNum;
    if (a.includes("mo ago") && b.includes("mo ago")) return aNum - bNum;

    if (a.includes("d ago")) return -1;
    if (b.includes("d ago")) return 1;
    if (a.includes("w ago")) return -1;
    if (b.includes("w ago")) return 1;

    return 0;
  };

  const groupedItems = useMemo(() => {
    if (!isOpen) {
      return {} as Record<string, OpenAIConversation[]>;
    }
    return conversations.reduce((acc, item) => {
      const timeLabel = formatTimestamp(item.created_at);
      if (!acc[timeLabel]) {
        acc[timeLabel] = [];
      }
      acc[timeLabel].push(item);
      return acc;
    }, {} as Record<string, OpenAIConversation[]>);
  }, [conversations, isOpen]);

  const handleStartEdit = (conversation: OpenAIConversation) => {
    setEditingId(conversation.id);
    setEditValue(conversation.title ?? "");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditValue("");
    setSavingId(null);
  };

  const handleSaveEdit = async (conversationId: string) => {
    if (!onRenameConversation) {
      handleCancelEdit();
      return;
    }
    const trimmed = editValue.trim();
    if (trimmed === "") {
      handleCancelEdit();
      return;
    }
    setSavingId(conversationId);
    try {
      await onRenameConversation(conversationId, trimmed);
    } finally {
      setSavingId(null);
      handleCancelEdit();
    }
  };

  if (!isOpen) return null;

  const handleItemClick = (conversationId: string) => {
    onSelectConversation?.(conversationId);
    onClose();
  };

  const handleBranchIconClick = (conversationId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenBranchDropdownId(openBranchDropdownId === conversationId ? null : conversationId);
  };

  const handleBranchSelect = async (conversationId: string, branchId: string) => {
    // First select the conversation, then switch to the branch
    if (onSelectConversation) {
      onSelectConversation(conversationId);
    }
    if (onSelectBranch) {
      await onSelectBranch(conversationId, branchId);
    }
    setOpenBranchDropdownId(null);
    onClose();
  };

  return (
    <div
      ref={dropdownRef}
      className="fixed bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-xl z-[100] flex flex-col"
      style={{
        top: `${position.top}px`,
        right: `${position.right}px`,
        width: "400px",
        maxHeight: "600px",
      }}
    >
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 text-center text-gray-500 dark:text-slate-400 text-sm">
            Loading conversations...
          </div>
        ) : conversations.length === 0 ? (
          <div className="p-4 text-center text-gray-500 dark:text-slate-400 text-sm">
            No agent conversations
          </div>
        ) : (
          Object.entries(groupedItems)
            .sort(([a], [b]) => sortTimeLabels(a, b))
            .map(([timeLabel, items]) => (
              <div key={timeLabel}>
                <div className="px-3 py-2 text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase sticky top-0 bg-gray-100 dark:bg-slate-800 z-10">
                  {timeLabel}
                </div>
                {items.map((item) => {
                  const isEditing = editingId === item.id;
                  const displayTitle =
                    item.title && item.title.trim().length > 0
                      ? item.title
                      : "Untitled conversation";

                  return (
                    <div
                      key={item.id}
                      className="px-3 py-2 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-3 group"
                    >
                      <button
                        onClick={() => handleItemClick(item.id)}
                        className="flex-shrink-0 w-8 h-8 bg-gray-200 dark:bg-slate-700 rounded-full flex items-center justify-center text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200 transition-colors"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                      <div className="flex-1 min-w-0">
                        {isEditing ? (
                          <input
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleSaveEdit(item.id);
                              } else if (e.key === "Escape") {
                                e.preventDefault();
                                handleCancelEdit();
                              }
                            }}
                            onBlur={() => {
                              if (editValue.trim() !== (item.title || "")) {
                                handleSaveEdit(item.id);
                              } else {
                                handleCancelEdit();
                              }
                            }}
                            className="w-full px-2 py-1 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded text-sm text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            autoFocus
                            disabled={savingId === item.id}
                          />
                        ) : (
                          <div 
                            className="w-full text-left"
                            onDoubleClick={(e) => {
                              if (onRenameConversation) {
                                e.stopPropagation();
                                handleStartEdit(item);
                              }
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleItemClick(item.id);
                            }}
                          >
                            <div className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                              {displayTitle}
                            </div>
                          </div>
                        )}
                      </div>
                      {!isEditing && (
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div
                            ref={(el) => {
                              branchButtonRefs.current[item.id] = el;
                            }}
                            className="relative"
                          >
                            <button
                              onClick={(e) => handleBranchIconClick(item.id, e)}
                              className="p-1 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200 transition-colors"
                              title="View branches"
                            >
                              <GitBranch className="w-4 h-4" />
                            </button>
                            {openBranchDropdownId === item.id && (
                              <BranchDropdown
                                isOpen={true}
                                onClose={() => setOpenBranchDropdownId(null)}
                                buttonRef={{
                                  current: branchButtonRefs.current[item.id],
                                }}
                                conversationId={item.id}
                                onSelectBranch={(branchId) =>
                                  handleBranchSelect(item.id, branchId)
                                }
                                onUpdateBranchName={onUpdateBranchName}
                              />
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))
        )}
      </div>
      {hasMore && onLoadMore && (
        <div className="border-t border-gray-200 dark:border-slate-700 p-3">
          <button
            onClick={onLoadMore}
            disabled={isLoading}
            className="w-full px-3 py-2 rounded-md bg-gray-200 dark:bg-slate-700/60 hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-sm text-gray-600 dark:text-slate-300"
          >
            {isLoading ? "Loading..." : "Load More"}
          </button>
        </div>
      )}
    </div>
  );
}

