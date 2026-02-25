"use client";

import { SelectedContent } from "../../../../lib/store/selectors/content";
import Image from "next/image";
import { useMemo, useState } from "react";
import { History, ShieldOff, Shield } from "lucide-react";
import { SystemPromptModal } from "./system-prompt-modal";
import { SuggestResponseHistoryModal } from "./suggest-response-history-modal";
import { AgentBlockModal } from "./agent-block-modal";
import {
  useGetConversationAgentBlockQuery,
  useUpsertConversationAgentBlockMutation,
} from "@/lib/store/api/messagesApiSlice";
import {
  useGetCommentThreadAgentBlockQuery,
  useUpsertCommentThreadAgentBlockMutation,
} from "@/lib/store/api/commentsApiSlice";
import { customToast } from "@/lib/utils/toast";
import { getErrorMessage } from "@/lib/utils/errorHandler";

interface ConversationItemHeaderProps {
  selectedContent: SelectedContent | null;
  onMarkAsUnread?: () => Promise<void>;
  onBack?: () => void;
}

export function ConversationItemHeader({ 
  selectedContent, 
  onMarkAsUnread,
  onBack,
}: ConversationItemHeaderProps) {
  const [copySuccess, setCopySuccess] = useState(false);
  const [isSystemPromptModalOpen, setIsSystemPromptModalOpen] = useState(false);
  const [isSuggestHistoryModalOpen, setIsSuggestHistoryModalOpen] = useState(false);
  const [isAgentBlockModalOpen, setIsAgentBlockModalOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Extract fan_page_id, psid, promptType, conversationId, userName, and suggest-history filter params
  const { fanPageId, psid, promptType, conversationId, userName, suggestHistoryParams } = useMemo(() => {
    if (!selectedContent) {
      return { 
        fanPageId: undefined, 
        psid: undefined, 
        promptType: undefined,
        conversationId: undefined,
        userName: undefined,
        suggestHistoryParams: undefined,
      };
    }

    if (selectedContent.type === "conversation") {
      return {
        fanPageId: selectedContent.item.conversation.fan_page_id,
        psid: selectedContent.item.conversation.facebook_page_scope_user_id,
        promptType: "messages" as const,
        conversationId: selectedContent.item.conversation.id,
        userName: selectedContent.item.conversation.user_info?.name,
        suggestHistoryParams: {
          conversationType: "messages" as const,
          facebookConversationMessagesId: selectedContent.item.conversation.id,
          facebookConversationCommentsId: undefined,
        },
      };
    } else {
      return {
        fanPageId: selectedContent.item.fan_page_id,
        psid: undefined,
        promptType: "comments" as const,
        conversationId: selectedContent.item.root_comment_id,
        userName: undefined,
        suggestHistoryParams: {
          conversationType: "comments" as const,
          facebookConversationMessagesId: undefined,
          facebookConversationCommentsId: selectedContent.item.conversation_id,
        },
      };
    }
  }, [selectedContent]);

  // Agent block: fetch status for messages or comments (only one is active per selection)
  const { data: messagesAgentBlock, isLoading: messagesAgentBlockLoading } =
    useGetConversationAgentBlockQuery(
      { conversationId: conversationId ?? "" },
      { skip: !conversationId || promptType !== "messages" },
    );
  const { data: commentsAgentBlock, isLoading: commentsAgentBlockLoading } =
    useGetCommentThreadAgentBlockQuery(
      { rootCommentId: conversationId ?? "" },
      { skip: !conversationId || promptType !== "comments" },
    );

  const agentBlockStatus = promptType === "messages" ? messagesAgentBlock : commentsAgentBlock;
  const agentBlockLoading = promptType === "messages" ? messagesAgentBlockLoading : commentsAgentBlockLoading;

  const [upsertMessagesBlock, { isLoading: upsertMessagesLoading }] =
    useUpsertConversationAgentBlockMutation();
  const [upsertCommentsBlock, { isLoading: upsertCommentsLoading }] =
    useUpsertCommentThreadAgentBlockMutation();

  const handleAgentBlockSave = async (payload: {
    is_active: boolean;
    reason: string | null;
  }) => {
    if (!conversationId) return;
    const toastId = customToast.loading("Updating block status...");
    try {
      if (promptType === "messages") {
        await upsertMessagesBlock({
          conversationId,
          body: {
            is_active: payload.is_active,
            reason: payload.reason ?? undefined,
          },
        }).unwrap();
      } else {
        await upsertCommentsBlock({
          rootCommentId: conversationId,
          body: {
            is_active: payload.is_active,
            reason: payload.reason ?? undefined,
          },
        }).unwrap();
      }
      customToast.success("Block status updated.");
    } catch (err) {
      customToast.error(
        getErrorMessage(err, "Failed to update block status."),
      );
      throw err;
    } finally {
      customToast.dismiss(toastId);
    }
  };

  const displayInfo = useMemo(() => {
    if (!selectedContent) {
      return {
        title: "",
        subtitle: "",
        mainAvatar: null,
        secondaryAvatar: null,
        remaining: 0,
      };
    }

    if (selectedContent.type === "conversation") {
      return {
        title: selectedContent.item.conversation.user_info?.name || "Unknown User",
        subtitle: selectedContent.item.conversation.page_name || "",
        mainAvatar:
          selectedContent.item.conversation.user_info?.profile_pic ||
          selectedContent.item.conversation.page_avatar ||
          null,
        secondaryAvatar: null,
        remaining: 0,
      };
    }

    // comment thread
    const participantNames = [
      selectedContent.item.root_comment.fpsu_name ||
        selectedContent.item.root_comment.page_name ||
        "Anonymous",
      ...(selectedContent.item.participants?.map((p) => p.name || "Anonymous") ??
        []),
    ].filter(Boolean) as string[];

    const maxNames = 3;
    const title =
      participantNames.length <= maxNames
        ? participantNames.join(", ")
        : `${participantNames.slice(0, maxNames).join(", ")} +${
            participantNames.length - maxNames
          }`;

    const mainAvatar =
      selectedContent.item.root_comment.author_kind === "page"
        ? selectedContent.item.root_comment.page_avatar
        : selectedContent.item.root_comment.fpsu_profile_pic ||
          selectedContent.item.root_comment.page_avatar ||
          null;

    const latestAvatar =
      selectedContent.item.latest_comment &&
      !selectedContent.item.latest_comment.is_from_page
        ? selectedContent.item.latest_comment.fpsu_profile_pic
        : null;

    const participantAvatar =
      selectedContent.item.participants.find(
        (p) => p.avatar && p.avatar !== mainAvatar,
      )?.avatar || null;

    const secondaryAvatar =
      (latestAvatar && latestAvatar !== mainAvatar ? latestAvatar : null) ||
      participantAvatar;

    return {
      title: title || "Unknown",
      subtitle: selectedContent.item.page.name || "",
      mainAvatar,
      secondaryAvatar,
      remaining: Math.max(
        0,
        participantNames.length - 1 - (secondaryAvatar ? 1 : 0),
      ),
    };
  }, [selectedContent]);

  // Function to copy text to clipboard
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000); // Hide success message after 2 seconds
    } catch (err) {
      console.error('Failed to copy text: ', err);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      } catch (fallbackErr) {
        console.error('Fallback copy failed: ', fallbackErr);
      }
      document.body.removeChild(textArea);
    }
  };

  if (!selectedContent) return null;

  const hasMultipleAvatars =
    (selectedContent.type === "comment" &&
      !!displayInfo.secondaryAvatar) ||
    (selectedContent.type === "conversation" &&
      !!displayInfo.secondaryAvatar);

  return (
    <div className="p-2 md:p-4 border-b border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/30">
      <div className="flex items-center justify-between">
        {/* Back button - only visible on mobile */}
        {onBack && (
          <button
            onClick={onBack}
            className="md:hidden p-1.5 -ml-1.5 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 transition-colors mr-0.5"
            aria-label="Back to conversations"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
        )}

        <div className="flex items-center space-x-2 md:space-x-3 flex-1 min-w-0">
          <div className="relative">
            <div className="relative flex items-center">
              {/* Main avatar */}
              <div
                className={`relative z-0 rounded-full overflow-hidden border-2 border-gray-200 dark:border-slate-800 flex-shrink-0 ${
                  hasMultipleAvatars ? "w-8 h-8 md:w-9 md:h-9" : "w-10 h-10 md:w-12 md:h-12"
                } ${selectedContent.type === "conversation" ? "cursor-move" : displayInfo.mainAvatar ? "cursor-pointer" : ""}`}
                draggable={selectedContent.type === "conversation"}
                onDragStart={selectedContent.type === "conversation" ? (e) => {
                  e.dataTransfer.effectAllowed = "move";
                  const psid = selectedContent.item.conversation.facebook_page_scope_user_id;
                  const userInfo = selectedContent.item.conversation.user_info;
                  const refData = {
                    type: "user" as const,
                    id: psid,
                    displayName: userInfo?.name || "Unknown User",
                    displayAvatar: userInfo?.profile_pic || null,
                  };
                  e.dataTransfer.setData("application/json", JSON.stringify({ type: "fb_ref", data: refData }));
                  (e.currentTarget as HTMLElement).style.opacity = "0.5";
                } : undefined}
                onDragEnd={selectedContent.type === "conversation" ? (e) => {
                  (e.currentTarget as HTMLElement).style.opacity = "1";
                } : undefined}
                onClick={(e) => {
                  // Only open lightbox if not dragging and avatar exists
                  if (displayInfo.mainAvatar && !e.defaultPrevented) {
                    e.stopPropagation();
                    setLightboxImage(displayInfo.mainAvatar);
                  }
                }}
              >
                {displayInfo.mainAvatar ? (
                  <Image
                    src={displayInfo.mainAvatar}
                    alt="Main participant"
                    width={hasMultipleAvatars ? 36 : 48}
                    height={hasMultipleAvatars ? 36 : 48}
                    className="object-cover w-full h-full"
                  />
                ) : null}
                <div
                  className={`absolute inset-0 bg-gray-300 dark:bg-slate-600 rounded-full flex items-center justify-center ${
                    displayInfo.mainAvatar ? "hidden" : "flex"
                  }`}
                >
                  <span
                    className={`text-gray-600 dark:text-slate-300 font-medium ${
                      hasMultipleAvatars ? "text-xs md:text-sm" : "text-sm md:text-lg"
                    }`}
                  >
                    {displayInfo.title.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Second avatar (if exists) */}
              {displayInfo.secondaryAvatar && (
                <div 
                  className="relative z-10 -ml-5 mt-3 w-7 h-7 md:-ml-6 md:mt-4 md:w-9 md:h-9 rounded-full overflow-hidden border-2 border-gray-200 dark:border-slate-800 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxImage(displayInfo.secondaryAvatar!);
                  }}
                >
                  <Image
                    src={displayInfo.secondaryAvatar}
                    alt="Secondary participant"
                    width={36}
                    height={36}
                    className="object-cover"
                  />
                  {displayInfo.remaining > 0 && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="text-white text-xs font-semibold">
                        +{displayInfo.remaining}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h3 
              className="font-semibold text-gray-900 dark:text-slate-100 truncate cursor-pointer hover:text-blue-400 transition-colors select-none text-sm md:text-base"
              onClick={() => copyToClipboard(displayInfo.title)}
              title="Click to copy name"
            >
              {displayInfo.title}
            </h3>
            <p className="text-xs md:text-sm text-gray-600 dark:text-slate-400 truncate">
              {displayInfo.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-1 md:space-x-2">
          {/* Copy Success Feedback */}
          {copySuccess && (
            <div className="flex items-center space-x-1 text-green-400 text-sm">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span>Copied!</span>
            </div>
          )}

          {/* Agent block status (visual) + open modal on click */}
          {conversationId && (
            <button
              onClick={() => setIsAgentBlockModalOpen(true)}
              className="p-1.5 md:p-2 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-slate-800"
              title={agentBlockStatus?.is_blocked ? "Agent blocked – click to change" : "Block suggest_response agent"}
              aria-label="Agent block settings"
            >
              {agentBlockLoading ? (
                <span className="w-4 h-4 md:w-5 md:h-5 block rounded-full border-2 border-gray-400 dark:border-slate-500 border-t-transparent animate-spin" />
              ) : agentBlockStatus?.is_blocked ? (
                <ShieldOff className="w-4 h-4 md:w-5 md:h-5 text-amber-400" />
              ) : (
                <Shield className="w-4 h-4 md:w-5 md:h-5 text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300" />
              )}
            </button>
          )}

          {/* Suggest Response History Button */}
          {suggestHistoryParams && (
            <button
              onClick={() => setIsSuggestHistoryModalOpen(true)}
              className="p-1.5 md:p-2 text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title="Suggest response history"
            >
              <History className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          )}

          {/* System Prompt Button */}
          {fanPageId && promptType && (
            <button
              onClick={() => setIsSystemPromptModalOpen(true)}
              className="p-1.5 md:p-2 text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title="System Prompt"
            >
              <svg
                className="w-4 h-4 md:w-5 md:h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </button>
          )}

          {/* Mark as Unread Button */}
          {onMarkAsUnread && (
            <button 
              onClick={onMarkAsUnread}
              className="p-1.5 md:p-2 text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title="Mark as unread"
            >
              <svg
                className="w-4 h-4 md:w-5 md:h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </button>
          )}

        </div>
      </div>

      {/* Agent block modal: toggle + reason, Save triggers upsert */}
      {conversationId && (
        <AgentBlockModal
          isOpen={isAgentBlockModalOpen}
          onClose={() => setIsAgentBlockModalOpen(false)}
          currentStatus={agentBlockStatus}
          onSave={handleAgentBlockSave}
          isLoading={upsertMessagesLoading || upsertCommentsLoading}
        />
      )}

      {/* Suggest Response History Modal */}
      {suggestHistoryParams && (
        <SuggestResponseHistoryModal
          isOpen={isSuggestHistoryModalOpen}
          onClose={() => setIsSuggestHistoryModalOpen(false)}
          conversationType={suggestHistoryParams.conversationType}
          facebookConversationMessagesId={suggestHistoryParams.facebookConversationMessagesId}
          facebookConversationCommentsId={suggestHistoryParams.facebookConversationCommentsId}
        />
      )}

      {/* System Prompt Modal */}
      {fanPageId && promptType && (
        <SystemPromptModal
          isOpen={isSystemPromptModalOpen}
          onClose={() => setIsSystemPromptModalOpen(false)}
          fanPageId={fanPageId}
          psid={psid}
          promptType={promptType}
          userName={userName}
        />
      )}

      {/* Avatar Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 md:p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-h-[90vh] max-w-[90vw]">
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute -top-10 right-0 text-gray-900 dark:text-white hover:text-gray-700 dark:hover:text-slate-300 transition-colors"
            >
              <svg
                className="w-8 h-8"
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
            <Image
              src={lightboxImage}
              alt="Avatar full size"
              width={800}
              height={800}
              className="max-h-[90vh] max-w-[90vw] w-auto h-auto object-contain rounded-full"
              unoptimized
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
}
