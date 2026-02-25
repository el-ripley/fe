"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, FileJson, GitBranch, Settings } from "lucide-react";
import { ContextUsageIcon } from "./context-usage-icon";
import { ContextJsonModal } from "./context-json-modal";
import { BranchDropdown } from "./branch-dropdown";

interface ToolsPanelProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  conversationId?: string;
  branchId?: string;
  tokenUsed: number;
  tokenLimit: number;
  contextJson: unknown;
  isContextLoading: boolean;
  conversationDetail?: {
    branches?: Array<{ id: string; branch_name?: string | null; is_active: boolean }>;
    current_branch_id?: string | null;
  } | null;
  messageCount?: number;
  onSelectBranch?: (branchId: string) => Promise<void>;
  onUpdateBranchName?: (conversationId: string, branchId: string, branchName: string | null) => Promise<void>;
  onRenameConversation?: () => void;
  branchButtonRef?: React.RefObject<HTMLDivElement | null>;
}

export function ToolsPanel({
  isCollapsed,
  onToggleCollapse,
  conversationId,
  branchId,
  tokenUsed,
  tokenLimit,
  contextJson,
  isContextLoading,
  conversationDetail,
  messageCount = 0,
  onSelectBranch,
  onUpdateBranchName,
  onRenameConversation,
  branchButtonRef,
}: ToolsPanelProps) {
  const [isContextModalOpen, setIsContextModalOpen] = useState(false);
  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);

  const activeBranchId =
    conversationDetail?.current_branch_id ??
    conversationDetail?.branches?.find((branch) => branch.is_active)?.id ??
    undefined;

  const branchCount = conversationDetail?.branches?.length ?? 0;

  if (isCollapsed) {
    return (
      <div className="flex-shrink-0 w-8 border-l border-slate-800 bg-slate-900/40 flex flex-col items-center py-2">
        <button
          onClick={onToggleCollapse}
          className="p-1.5 rounded-md hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
          title="Expand tools panel"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="flex-shrink-0 w-[30%] min-w-[280px] border-l border-slate-800 bg-slate-900/40 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-slate-200">Tools & Context</h3>
          <button
            onClick={onToggleCollapse}
            className="p-1 rounded-md hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
            title="Collapse tools panel"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {/* Context Summary Card */}
          {conversationId && branchId && (
            <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-3">
              <h4 className="text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wide">
                Context Usage
              </h4>
              <div className="flex items-center gap-3 mb-3">
                <ContextUsageIcon 
                  tokenUsed={tokenUsed} 
                  tokenLimit={tokenLimit}
                  onClick={() => setIsContextModalOpen(true)}
                />
                <div className="flex-1">
                  <div className="text-sm font-medium text-slate-100">
                    {tokenUsed.toLocaleString()} / {tokenLimit.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-400">tokens used</div>
                </div>
              </div>
              <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    (tokenUsed / tokenLimit) * 100 >= 90
                      ? "bg-red-500"
                      : (tokenUsed / tokenLimit) * 100 >= 70
                        ? "bg-yellow-500"
                        : "bg-green-500"
                  }`}
                  style={{ width: `${Math.min((tokenUsed / tokenLimit) * 100, 100)}%` }}
                />
              </div>
              <button
                onClick={() => setIsContextModalOpen(true)}
                className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 text-sm bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded-md transition-colors"
              >
                <FileJson className="w-4 h-4" />
                View Full Context
              </button>
            </div>
          )}

          {/* Quick Stats */}
          {conversationId && (
            <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-3">
              <h4 className="text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wide">
                Quick Stats
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-400">Messages</span>
                  <span className="text-sm font-medium text-slate-200">{messageCount}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-400">Branches</span>
                  <span className="text-sm font-medium text-slate-200">{branchCount}</span>
                </div>
              </div>
            </div>
          )}

          {/* Active Branch Info */}
          {conversationId && conversationDetail?.branches && conversationDetail.branches.length > 0 && (
            <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-3">
              <h4 className="text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wide">
                Active Branch
              </h4>
              <div className="space-y-2">
                {activeBranchId && (
                  <div className="flex items-center gap-2">
                    <GitBranch className="w-4 h-4 text-slate-400" />
                    <span className="text-sm font-medium text-slate-200 flex-1">
                      {conversationDetail.branches.find((b) => b.id === activeBranchId)?.branch_name ||
                        "Unnamed branch"}
                    </span>
                    {conversationDetail.branches.find((b) => b.id === activeBranchId)?.is_active && (
                      <span className="px-2 py-0.5 text-xs font-medium bg-green-500/20 text-green-400 rounded">
                        Active
                      </span>
                    )}
                  </div>
                )}
                {branchCount > 1 && (
                  <div className="relative">
                    <button
                      onClick={() => setIsBranchDropdownOpen(!isBranchDropdownOpen)}
                      className="w-full flex items-center justify-between px-3 py-2 text-sm bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded-md transition-colors"
                    >
                      <span>View All Branches ({branchCount})</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    {isBranchDropdownOpen && conversationId && (
                      <div className="absolute top-full left-0 right-0 mt-1 z-10">
                        <BranchDropdown
                          isOpen={true}
                          onClose={() => setIsBranchDropdownOpen(false)}
                          buttonRef={branchButtonRef ?? { current: null }}
                          conversationId={conversationId}
                          onSelectBranch={onSelectBranch ? (branchId) => onSelectBranch(branchId) : undefined}
                          onUpdateBranchName={
                            onUpdateBranchName
                              ? (convId, branchId, branchName) =>
                                  onUpdateBranchName(convId, branchId, branchName)
                              : undefined
                          }
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Session Quick Actions */}
          {conversationId && (
            <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-3">
              <h4 className="text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wide">
                Session Actions
              </h4>
              <div className="space-y-1">
                {onRenameConversation && (
                  <button
                    onClick={onRenameConversation}
                    className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:bg-slate-700/60 rounded-md transition-colors"
                  >
                    <Settings className="w-4 h-4 inline mr-2" />
                    Rename Conversation
                  </button>
                )}
                <button className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:bg-slate-700/60 rounded-md transition-colors">
                  Export Conversation
                </button>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!conversationId && (
            <div className="text-center py-8 text-slate-500 text-sm">
              Select a conversation to view context and tools
            </div>
          )}
        </div>
      </div>

      {/* Context JSON Modal */}
      <ContextJsonModal
        isOpen={isContextModalOpen}
        onClose={() => setIsContextModalOpen(false)}
        contextJson={contextJson}
        isLoading={isContextLoading}
      />
    </>
  );
}

