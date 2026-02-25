"use client";

import { useRef, useEffect, useState } from "react";
import { GitBranch, Loader2, Edit2 } from "lucide-react";

import { useGetOpenAIBranchesQuery } from "../../../../lib/store/api";
import { OpenAIBranch } from "../../../../types";

interface BranchDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  buttonRef: { current: HTMLDivElement | null };
  conversationId: string;
  onSelectBranch?: (branchId: string) => Promise<void> | void;
  onUpdateBranchName?: (
    conversationId: string,
    branchId: string,
    branchName: string | null,
  ) => Promise<void> | void;
}

export function BranchDropdown({
  isOpen,
  onClose,
  buttonRef,
  conversationId,
  onSelectBranch,
  onUpdateBranchName,
}: BranchDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  const {
    data: branches,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetOpenAIBranchesQuery(
    { conversationId },
    {
      skip: !isOpen,
    },
  );

  const [updatingBranchId, setUpdatingBranchId] = useState<string | null>(null);
  const [editingBranchId, setEditingBranchId] = useState<string | null>(null);
  const [editingBranchName, setEditingBranchName] = useState<string>("");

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

  // Refetch when opening
  useEffect(() => {
    if (isOpen) {
      refetch();
    }
  }, [isOpen, refetch]);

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

  if (!isOpen) return null;

  const handleItemClick = async (branch: OpenAIBranch) => {
    if (updatingBranchId || editingBranchId) return;

    if (!onSelectBranch) {
      onClose();
      return;
    }

    try {
      setUpdatingBranchId(branch.id);
      await onSelectBranch(branch.id);
      onClose();
    } catch (error) {
      console.error("Failed to switch branch", error);
    } finally {
      setUpdatingBranchId(null);
    }
  };

  const handleStartEdit = (branch: OpenAIBranch, event: React.MouseEvent) => {
    event.stopPropagation();
    setEditingBranchId(branch.id);
    setEditingBranchName(branch.branch_name || "");
  };

  const handleCancelEdit = () => {
    setEditingBranchId(null);
    setEditingBranchName("");
  };

  const handleSaveEdit = async (branch: OpenAIBranch) => {
    if (!onUpdateBranchName) return;

    try {
      await onUpdateBranchName(
        conversationId,
        branch.id,
        editingBranchName.trim() || null,
      );
      setEditingBranchId(null);
      setEditingBranchName("");
      refetch();
    } catch (error) {
      console.error("Failed to update branch name", error);
    }
  };

  const renderContent = () => {
    if (isLoading || isFetching) {
      return (
        <div className="p-4 text-center text-gray-500 dark:text-slate-400 text-sm">
          Loading branches...
        </div>
      );
    }

    if (isError) {
      return (
        <div className="p-4 text-center text-red-400 text-sm">
          Failed to load branches
        </div>
      );
    }

    if (!branches || branches.length === 0) {
      return (
        <div className="p-4 text-center text-gray-500 dark:text-slate-400 text-sm">No branches</div>
      );
    }

    return (
      <div className="py-2">
        {branches.map((branch) => {
          const isUpdating = updatingBranchId === branch.id;
          const isEditing = editingBranchId === branch.id;

          return (
            <div
              key={branch.id}
              className={`w-full px-3 py-2 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors flex items-center gap-3 ${
                branch.is_active ? "bg-gray-100 dark:bg-slate-700/50" : ""
              }`}
            >
              <div
                className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  branch.is_active ? "bg-blue-600" : "bg-gray-200 dark:bg-slate-700"
                }`}
              >
                {isUpdating ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <GitBranch
                    className={`w-4 h-4 ${
                      branch.is_active ? "text-white" : "text-gray-500 dark:text-slate-400"
                    }`}
                  />
                )}
              </div>

              <div className="flex-1 min-w-0">
                {isEditing ? (
                  <input
                    type="text"
                    value={editingBranchName}
                    onChange={(e) => setEditingBranchName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSaveEdit(branch);
                      } else if (e.key === "Escape") {
                        e.preventDefault();
                        handleCancelEdit();
                      }
                    }}
                    onBlur={() => {
                      if (editingBranchName.trim() !== (branch.branch_name || "")) {
                        handleSaveEdit(branch);
                      } else {
                        handleCancelEdit();
                      }
                    }}
                    className="w-full px-2 py-1 text-sm bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    autoFocus
                    maxLength={255}
                  />
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleItemClick(branch);
                      }}
                      disabled={!!updatingBranchId || !!editingBranchId}
                      className="flex-1 flex items-center gap-2 text-left disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <span className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">
                        {branch.branch_name || "Unnamed branch"}
                      </span>
                      {branch.is_active && (
                        <span className="px-2 py-0.5 text-xs font-medium bg-green-500/20 text-green-400 rounded">
                          Active
                        </span>
                      )}
                    </button>
                    {onUpdateBranchName && (
                      <button
                        onClick={(e) => handleStartEdit(branch, e)}
                        disabled={!!updatingBranchId || !!editingBranchId}
                        className="p-1 hover:bg-gray-200 dark:hover:bg-slate-600 rounded transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        title="Edit branch name"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-gray-500 dark:text-slate-400" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      ref={dropdownRef}
      data-branch-dropdown="true"
      className="fixed bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-xl z-[100] flex flex-col"
      style={{
        top: `${position.top}px`,
        right: `${position.right}px`,
        width: "320px",
        maxHeight: "360px",
      }}
    >
      <div className="flex-1 overflow-y-auto">{renderContent()}</div>
    </div>
  );
}

