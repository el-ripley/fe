"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Info, X } from "lucide-react";
import {
  useGetPageMemoryQuery,
  useGetUserMemoryQuery,
  useGetAssignedPlaybooksQuery,
} from "@/lib/store/api";
import type { AssignedPlaybookItem } from "@/types/api/suggest-response.api";

function CollapsibleItem({
  title,
  count,
  defaultOpen,
  children,
  isEmpty,
  emptyLabel,
}: {
  title: string;
  count?: number;
  defaultOpen: boolean;
  children: React.ReactNode;
  isEmpty?: boolean;
  emptyLabel?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-lg border border-slate-700 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 py-2.5 px-3 bg-slate-800/50 hover:bg-slate-700/50 transition-colors text-left"
      >
        <div className="flex items-center gap-2 min-w-0">
          {open ? (
            <ChevronDown className="h-4 w-4 flex-shrink-0 text-slate-400" />
          ) : (
            <ChevronRight className="h-4 w-4 flex-shrink-0 text-slate-400" />
          )}
          <span className="text-sm font-medium text-slate-200 truncate">{title}</span>
          {count != null && count > 0 && (
            <span className="text-xs text-slate-500 flex-shrink-0">{count}</span>
          )}
        </div>
      </button>
      {open && (
        <div className="border-t border-slate-700 bg-slate-800/30 p-3 md:p-4">
          {isEmpty && emptyLabel ? (
            <p className="text-sm text-slate-500 italic">{emptyLabel}</p>
          ) : (
            children
          )}
        </div>
      )}
    </div>
  );
}

interface SystemPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  fanPageId: string;
  psid?: string; // Page-scoped user ID (only for messages)
  promptType: "messages" | "comments";
  userName?: string; // User name for display
}

/**
 * Render rendered_content with markdown formatting and image tags
 * Format: Markdown headers (## Title) + inline image tags like <image index="1" url="...">description</image>
 */
function renderRenderedContent(content: string) {
  // Split content by image tags and process
  const imageRegex = /<image\s+index="(\d+)"\s+url="([^"]+)"(?:\s+description="([^"]*)")?>([^<]*)<\/image>/g;
  
  const parts: Array<{ type: "text" | "header" | "image"; content: string; url?: string; description?: string; index?: number }> = [];
  let lastIndex = 0;
  let match;
  
  // Find all image tags
  const imageMatches: Array<{ index: number; start: number; end: number; url: string; description: string; indexNum: number }> = [];
  while ((match = imageRegex.exec(content)) !== null) {
    imageMatches.push({
      index: match.index!,
      start: match.index!,
      end: match.index! + match[0].length,
      url: match[2],
      description: match[4]?.trim() || match[3]?.trim() || "",
      indexNum: parseInt(match[1], 10),
    });
  }
  
  // Process content with images
  for (const img of imageMatches) {
    // Add text before image
    if (img.index > lastIndex) {
      const textBefore = content.substring(lastIndex, img.index);
      if (textBefore.trim()) {
        // Split by lines to handle headers
        const lines = textBefore.split("\n");
        for (const line of lines) {
          const trimmedLine = line.trim();
          if (trimmedLine.match(/^##\s+/)) {
            parts.push({ type: "header", content: trimmedLine.replace(/^##\s+/, "") });
          } else if (trimmedLine) {
            parts.push({ type: "text", content: trimmedLine });
          } else {
            parts.push({ type: "text", content: "" }); // Preserve empty lines
          }
        }
      }
    }
    
    // Add image
    parts.push({
      type: "image",
      url: img.url,
      description: img.description,
      index: img.indexNum,
      content: img.description || `Image ${img.indexNum}`,
    });
    
    lastIndex = img.end;
  }
  
  // Add remaining text
  if (lastIndex < content.length) {
    const remaining = content.substring(lastIndex);
    if (remaining.trim()) {
      const lines = remaining.split("\n");
      for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine.match(/^##\s+/)) {
          parts.push({ type: "header", content: trimmedLine.replace(/^##\s+/, "") });
        } else if (trimmedLine) {
          parts.push({ type: "text", content: trimmedLine });
        } else {
          parts.push({ type: "text", content: "" }); // Preserve empty lines
        }
      }
    }
  }
  
  // If no images, just parse lines
  if (parts.length === 0) {
    const lines = content.split("\n");
    for (const line of lines) {
      const trimmedLine = line.trim();
      if (trimmedLine.match(/^##\s+/)) {
        parts.push({ type: "header", content: trimmedLine.replace(/^##\s+/, "") });
      } else if (trimmedLine) {
        parts.push({ type: "text", content: trimmedLine });
      } else {
        parts.push({ type: "text", content: "" }); // Preserve empty lines
      }
    }
  }
  
  return (
    <div className="space-y-3">
      {parts.map((part, idx) => {
        if (part.type === "header") {
          return (
            <h3 key={idx} className="text-lg font-semibold text-slate-200 mt-4 first:mt-0">
              {part.content}
            </h3>
          );
        } else if (part.type === "image") {
          return (
            <div key={idx} className="my-3 p-3 bg-slate-800 rounded border border-slate-700">
              <div className="flex items-start gap-3">
                <img
                  src={part.url}
                  alt={part.description || `Image ${part.index}`}
                  className="w-32 h-32 object-cover rounded border border-slate-600"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
                <div className="flex-1">
                  <div className="text-xs text-slate-400 mb-1">Image {part.index}</div>
                  {part.description && (
                    <div className="text-sm text-slate-300">{part.description}</div>
                  )}
                  <div className="text-xs text-slate-500 mt-1 break-all">{part.url}</div>
                </div>
              </div>
            </div>
          );
        } else {
          return (
            <p key={idx} className={`text-sm text-slate-300 ${part.content ? "whitespace-pre-wrap" : "h-2"}`}>
              {part.content || "\u00A0"}
            </p>
          );
        }
      })}
    </div>
  );
}

type ContextTab = "memory" | "playbooks";

export function SystemPromptModal({
  isOpen,
  onClose,
  fanPageId,
  psid,
  promptType,
  userName,
}: SystemPromptModalProps) {
  const [activeTab, setActiveTab] = useState<ContextTab>("memory");

  // Fetch page memory
  const { data: pageMemory, isLoading: isLoadingPageMemory } =
    useGetPageMemoryQuery(
      { fan_page_id: fanPageId!, prompt_type: promptType! },
      { skip: !isOpen || !fanPageId || !promptType }
    );

  // Fetch user memory (only for messages)
  const { data: userMemory, isLoading: isLoadingUserMemory } =
    useGetUserMemoryQuery(
      { fan_page_id: fanPageId, psid: psid! },
      { skip: !isOpen || !fanPageId || !psid || promptType !== "messages" }
    );

  // Fetch assigned playbooks (only when Playbooks tab is active or to prefetch)
  const { data: playbooksData, isLoading: isLoadingPlaybooks } =
    useGetAssignedPlaybooksQuery(
      { fan_page_id: fanPageId!, conversation_type: promptType! },
      { skip: !isOpen || !fanPageId || !promptType }
    );

  if (!isOpen) return null;

  const playbooks: AssignedPlaybookItem[] = playbooksData?.playbooks ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/50">
      <div className="bg-slate-900 border border-slate-700 rounded-lg w-full max-w-4xl max-h-[90vh] flex flex-col m-0 sm:m-4 overflow-hidden">
        {/* Header = Tabs + Close */}
        <div className="flex items-center justify-between gap-2 p-2 md:p-3 border-b border-slate-800 flex-shrink-0">
          <div className="flex gap-1 p-0.5 rounded-lg bg-slate-800/60 border border-slate-700">
            <button
              type="button"
              onClick={() => setActiveTab("memory")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === "memory"
                  ? "bg-slate-700 text-slate-100"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Memory
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("playbooks")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === "playbooks"
                  ? "bg-slate-700 text-slate-100"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Playbooks
            </button>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-100 transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab description – prominent info box */}
        <div className="mx-3 md:mx-4 mt-2 mb-3 flex-shrink-0">
          <div className="flex gap-2.5 rounded-lg border border-blue-700 bg-blue-900/30 p-2.5 md:p-3">
            <Info className="h-4 w-4 flex-shrink-0 text-blue-300 mt-0.5" />
            <p className="text-xs md:text-sm text-blue-200 leading-relaxed">
              {activeTab === "memory"
                ? "This context is loaded by default on every agent turn and applies throughout the conversation."
                : "These playbooks are injected into the agent context only when relevant to the current situation."}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-3 min-h-0">
          {activeTab === "memory" && (
            <div className="space-y-3">
              <CollapsibleItem
                title={`Page Memory (${promptType})`}
                count={pageMemory?.block_count}
                defaultOpen={true}
                isEmpty={!isLoadingPageMemory && !pageMemory}
                emptyLabel="(No memory for this page yet)"
              >
                {isLoadingPageMemory ? (
                  <div className="text-sm text-slate-400">Loading...</div>
                ) : pageMemory ? (
                  renderRenderedContent(pageMemory.rendered_content)
                ) : null}
              </CollapsibleItem>

              {promptType === "messages" && psid && (
                <CollapsibleItem
                  title={`User Memory (${userName || "Page Scope"})`}
                  count={userMemory?.block_count}
                  defaultOpen={true}
                  isEmpty={!isLoadingUserMemory && !userMemory}
                  emptyLabel="(No memory for this user yet)"
                >
                  {isLoadingUserMemory ? (
                    <div className="text-sm text-slate-400">Loading...</div>
                  ) : userMemory ? (
                    renderRenderedContent(userMemory.rendered_content)
                  ) : null}
                </CollapsibleItem>
              )}
            </div>
          )}

          {activeTab === "playbooks" && (
            <div className="space-y-3">
              {isLoadingPlaybooks ? (
                <div className="text-sm text-slate-400 py-2">Loading...</div>
              ) : playbooks.length > 0 ? (
                playbooks.map((pb) => (
                  <CollapsibleItem
                    key={pb.id}
                    title={pb.title}
                    defaultOpen={false}
                  >
                    <PlaybookCardContent playbook={pb} />
                  </CollapsibleItem>
                ))
              ) : (
                <div className="text-sm text-slate-500 italic py-2">
                  (No playbooks assigned for this page yet)
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 md:p-4 border-t border-slate-800 flex justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="px-3 py-1.5 md:px-4 md:py-2 bg-slate-700 text-slate-200 text-xs md:text-sm rounded-lg hover:bg-slate-600 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function PlaybookCardContent({ playbook }: { playbook: AssignedPlaybookItem }) {
  return (
    <div className="space-y-2">
      {playbook.situation && (
        <p className="text-xs text-slate-400">
          <span className="font-medium text-slate-500">When:</span> {playbook.situation}
        </p>
      )}
      <div className="text-sm text-slate-300 whitespace-pre-wrap break-words">
        {playbook.content}
      </div>
    </div>
  );
}
