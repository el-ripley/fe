"use client";

import { useSelector } from "react-redux";
import { selectSelectedContent } from "../../../../lib/store/selectors/content";
import { useConversationView } from "../conversation-view/useConversationView";

interface MobileConversationOverlayProps {
  selectedItemInfo: {
    id: string | null;
    type: "conversation" | "comment" | null;
    viewMode: "list" | "detail";
    isSelected: boolean;
  };
  onClose: () => void;
}

export function MobileConversationOverlay({
  selectedItemInfo,
  onClose,
}: MobileConversationOverlayProps) {
  // Call selector directly where needed
  const selectedContent = useSelector(selectSelectedContent);
  const { currentDraft, updateDraftMessage } = useConversationView();
  if (!selectedContent) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 md:hidden">
      <div className="absolute inset-0" onClick={onClose}></div>

      <div className="absolute bottom-0 left-0 right-0 bg-slate-900 rounded-t-2xl p-6 max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-slate-600 rounded-full flex items-center justify-center">
              <span className="text-slate-300 text-lg font-medium">
                {selectedItemInfo.type === "conversation" ? "💬" : "💭"}
              </span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-100">
                {selectedItemInfo.type === "conversation"
                  ? "Conversation"
                  : "Comment Thread"}
              </h3>
              <p className="text-sm text-slate-400">
                ID: {selectedItemInfo.id}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-100 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4">
          <div className="bg-slate-800 rounded-lg p-4">
            <h4 className="text-sm font-medium text-slate-200 mb-2">
              {selectedContent.type === "conversation"
                ? "Messages"
                : "Comments"}
            </h4>
            <p className="text-slate-300 text-sm">
              {selectedContent.type === "conversation"
                ? `Messages: ${selectedContent.data.messages.length}`
                : `Comments: ${selectedContent.data.comments.length}`}
            </p>
          </div>

          {/* Draft Message Input */}
          <div className="bg-slate-800/50 rounded-lg p-4">
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Draft Message
            </label>
            <textarea
              value={currentDraft.text}
              onChange={(e) => updateDraftMessage(e.target.value)}
              placeholder="Type your message..."
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={3}
            />
            {currentDraft.text && (
              <button
                onClick={() => updateDraftMessage("")}
                className="mt-2 text-xs text-slate-400 hover:text-slate-200"
              >
                Clear draft
              </button>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3 mt-6">
          <button className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors">
            Send Message
          </button>
          <button className="flex-1 bg-slate-700 text-slate-200 py-3 px-4 rounded-lg font-medium hover:bg-slate-600 transition-colors">
            Mark as Read
          </button>
        </div>
      </div>
    </div>
  );
}
