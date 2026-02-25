"use client";

import { useRef, useEffect, useState } from "react";
import { MessageSquare, Search, GitBranch } from "lucide-react";
import { OpenAIConversation } from "../../../../types";
import { BranchDropdown } from "./branch-dropdown";

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectConversation?: (itemId: string) => void;
  onRenameConversation?: (conversationId: string, newTitle: string) => Promise<void> | void;
  onSelectBranch?: (conversationId: string, branchId: string) => Promise<void> | void;
  onUpdateBranchName?: (conversationId: string, branchId: string, branchName: string | null) => Promise<void> | void;
  conversations?: OpenAIConversation[];
  isLoading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  buttonRef?: React.RefObject<HTMLButtonElement | null>;
}

export function HistoryPanel({
  isOpen,
  onClose,
  onSelectConversation,
  onRenameConversation,
  onSelectBranch,
  onUpdateBranchName,
  conversations = [],
  isLoading = false,
  hasMore = false,
  onLoadMore,
  buttonRef,
}: HistoryPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [openBranchDropdownId, setOpenBranchDropdownId] = useState<string | null>(null);
  const branchButtonRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const panelRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, right: 0 });

  useEffect(() => {
    if (!isOpen) {
      setEditingId(null);
      setEditValue("");
      setSavingId(null);
      setSearchQuery("");
      setOpenBranchDropdownId(null);
    }
  }, [isOpen]);

  // Calculate position based on button ref
  useEffect(() => {
    if (isOpen && buttonRef?.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const panelHeight = 600; // max height
      const spaceBelow = window.innerHeight - buttonRect.bottom;
      const spaceAbove = buttonRect.top;
      
      let top = buttonRect.bottom + 8; // 8px gap
      let right = window.innerWidth - buttonRect.right;
      
      // If not enough space below, show above
      if (spaceBelow < panelHeight && spaceAbove > spaceBelow) {
        top = buttonRect.top - panelHeight - 8;
      }
      
      // Ensure panel doesn't go off screen
      if (top < 8) top = 8;
      if (top + panelHeight > window.innerHeight - 8) {
        top = window.innerHeight - panelHeight - 8;
      }
      
      setPosition({ top, right });
    }
  }, [isOpen, buttonRef]);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    
    const handleClickOutside = (event: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node) &&
        buttonRef?.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose, buttonRef]);

  // Convert timestamp to milliseconds if it's in seconds
  const toMilliseconds = (timestamp: number): number => {
    // If timestamp is less than a reasonable date in seconds (year 2000), assume it's in seconds
    // Otherwise assume it's already in milliseconds
    if (timestamp < 946684800000) { // Jan 1, 2000 in milliseconds
      return timestamp * 1000;
    }
    return timestamp;
  };

  const formatTimestamp = (timestamp: number) => {
    const timestampMs = toMilliseconds(timestamp);
    const now = Date.now();
    const diff = now - timestampMs;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);

    if (minutes < 60) return "Today";
    if (hours < 24) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days}d ago`;
    if (days < 14) return "1w ago";
    if (days < 30) return `${weeks}w ago`;
    if (days < 60) return "1mo ago";
    return `${months}mo ago`;
  };

  const formatItemTime = (timestamp: number) => {
    const timestampMs = toMilliseconds(timestamp);
    const now = Date.now();
    const diff = now - timestampMs;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);

    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days === 1) return "1d";
    if (days < 7) return `${days}d`;
    if (days < 14) return "1w";
    if (days < 30) return `${weeks}w`;
    if (days < 60) return "1mo";
    return `${months}mo`;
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

  // Filter conversations based on search query
  const filteredConversations = conversations.filter((item) => {
    if (!searchQuery.trim()) return true;
    const title = item.title?.toLowerCase() || "";
    const searchLower = searchQuery.toLowerCase();
    return title.includes(searchLower);
  });

  const groupedItems = filteredConversations.reduce((acc, item) => {
    const timeLabel = formatTimestamp(item.created_at);
    if (!acc[timeLabel]) {
      acc[timeLabel] = [];
    }
    acc[timeLabel].push(item);
    return acc;
  }, {} as Record<string, OpenAIConversation[]>);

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

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop - lighter, less intrusive */}
      <div
        className="fixed inset-0 bg-black/20 z-40"
        onClick={onClose}
      />
      {/* Panel - positioned dropdown */}
      <div
        ref={panelRef}
        className="fixed bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-50 flex flex-col"
        style={{
          top: `${position.top}px`,
          right: `${position.right}px`,
          width: "400px",
          maxHeight: "600px",
        }}
      >
        {/* Search Bar */}
        <div className="px-4 py-3 border-b border-slate-700">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-600 rounded-md text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
            />
          </div>
        </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 text-center text-slate-400 text-sm">
            Loading conversations...
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="p-4 text-center text-slate-400 text-sm">
            {searchQuery ? "No conversations found" : "No agent conversations"}
          </div>
        ) : (
          Object.entries(groupedItems)
            .sort(([a], [b]) => sortTimeLabels(a, b))
            .map(([timeLabel, items]) => (
              <div key={timeLabel}>
                <div className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase sticky top-0 bg-slate-800 z-10">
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
                      className="px-4 py-2.5 hover:bg-slate-700/50 transition-colors flex items-center gap-3 group cursor-pointer"
                      onClick={() => !isEditing && handleItemClick(item.id)}
                    >
                      <div className="flex-shrink-0 w-8 h-8 bg-slate-700 rounded flex items-center justify-center text-slate-400">
                        <MessageSquare className="w-4 h-4" />
                      </div>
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
                            onClick={(e) => e.stopPropagation()}
                            onBlur={() => {
                              if (editValue.trim() !== (item.title || "")) {
                                handleSaveEdit(item.id);
                              } else {
                                handleCancelEdit();
                              }
                            }}
                            className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            autoFocus
                            disabled={savingId === item.id}
                          />
                        ) : (
                          <div 
                            className="flex items-center gap-2 flex-1 min-w-0"
                            onDoubleClick={(e) => {
                              if (onRenameConversation) {
                                e.stopPropagation();
                                handleStartEdit(item);
                              }
                            }}
                          >
                            <div className="text-sm font-medium text-slate-100 truncate cursor-pointer hover:text-blue-400 transition-colors">
                              {displayTitle}
                            </div>
                            <span className="text-xs text-slate-500 flex-shrink-0">
                              {formatItemTime(item.created_at)}
                            </span>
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
                              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-600 rounded transition-colors"
                              title="View branches"
                            >
                              <GitBranch className="w-3.5 h-3.5" />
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

      {/* Footer */}
      {hasMore && onLoadMore && (
        <div className="border-t border-slate-700 p-3">
          <button
            onClick={onLoadMore}
            disabled={isLoading}
            className="w-full px-3 py-2 rounded-md bg-slate-700/60 hover:bg-slate-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-sm text-slate-300"
          >
            {isLoading ? "Loading..." : "Load More"}
          </button>
        </div>
      )}
      </div>
    </>
  );
}

