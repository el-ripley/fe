"use client";

import React, { memo, useMemo, useCallback, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { Reply } from "lucide-react";
import { formatTime } from "@/lib/utils/formatTime";
import { MediaImage, MediaVideo, TextWithPhoneParser, PostbackInfo } from "./shared";
import { useConversationMessages, useConversationScroll } from "./hooks";
import { selectSelectedContent } from "../../../../../lib/store/selectors/content";
import { isMessageSentByAI } from "@/lib/utils/messageUtils";
import type { MessageStore } from "@/types/store";
import Image from "next/image";

interface ConversationMessagesAreaProps {
  onScrollToBottomReady?: (scrollToBottom: () => void) => void;
  onReplyToMessage?: (messageId: string, text?: string | null) => void;
  replyingToMessageId?: string | null;
}

interface MessageItemProps {
  message: MessageStore;
  isFromPage: boolean;
  /** True when message was sent by suggest_response AI agent (auto-reply) */
  isFromAI: boolean;
  senderName: string;
  senderAvatar: string | null;
  showSeenIndicator: boolean;
  userAvatar: string | null;
  userName: string;
  toTimestamp: (timestamp: number) => number;
  onAvatarClick?: (avatarUrl: string) => void;
  /** When user clicks Reply on this message */
  onReplyToMessage?: (
    messageId: string,
    text?: string | null,
    photo_url?: string | null,
    video_url?: string | null,
  ) => void;
  /** Quoted message when this message is a reply (for "Replying to ..." UI) */
  quotedMessage?: MessageStore | null;
  isReplyingTo?: boolean;
  /** Scroll container ref for scroll-to-referenced-message */
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
}

const MessageItem = memo(function MessageItem({
  message,
  isFromPage,
  isFromAI,
  senderName,
  senderAvatar,
  showSeenIndicator,
  userAvatar,
  userName,
  toTimestamp,
  onAvatarClick,
  onReplyToMessage,
  quotedMessage,
  isReplyingTo,
  scrollContainerRef,
}: MessageItemProps) {
  const handleAvatarClick = useCallback(() => {
    if (senderAvatar && onAvatarClick) {
      onAvatarClick(senderAvatar);
    }
  }, [senderAvatar, onAvatarClick]);

  const handleReplyClick = useCallback(() => {
    if (onReplyToMessage) {
      onReplyToMessage(
        message.id,
        message.text ?? null,
        message.photo_url ?? null,
        message.video_url ?? null,
      );
    }
  }, [onReplyToMessage, message.id, message.text, message.photo_url, message.video_url]);

  const handleQuotedClick = useCallback(() => {
    if (!message.reply_to_message_id || !scrollContainerRef?.current) return;
    const target = scrollContainerRef.current.querySelector(
      `[data-message-id="${message.reply_to_message_id}"]`,
    ) as HTMLElement | null;
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.classList.add("animate-reply-highlight");
    const onEnd = () => {
      target.classList.remove("animate-reply-highlight");
      target.removeEventListener("animationend", onEnd);
    };
    target.addEventListener("animationend", onEnd);
  }, [message.reply_to_message_id, scrollContainerRef]);

  const quotedPreviewContent = (() => {
    if (!quotedMessage) return "Message";
    if (quotedMessage.text) return quotedMessage.text;
    if (quotedMessage.photo_url) return "Photo";
    if (quotedMessage.video_url) return "Video";
    if (quotedMessage.audio_url) return "Audio";
    return "Message";
  })();

  return (
    <div
      data-message-id={message.id}
      className={`flex flex-col ${isFromPage ? "items-end" : "items-start"}`}
    >
      {/* Reply reference preview — bubble above the main message bubble */}
      {message.reply_to_message_id && (
        <button
          type="button"
          onClick={handleQuotedClick}
          className={`group/ref flex items-center gap-1.5 mb-1 max-w-[85%] sm:max-w-xs lg:max-w-md ${
            isFromPage ? "mr-9 md:mr-11" : "ml-9 md:ml-11"
          }`}
        >
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[10px] md:text-xs truncate transition-opacity opacity-70 group-hover/ref:opacity-100 ${
              isFromPage
                ? "bg-blue-50 dark:bg-blue-700/40 border-blue-200 dark:border-blue-500/40 text-blue-700 dark:text-blue-200"
                : "bg-gray-100 dark:bg-slate-700/60 border-gray-300 dark:border-slate-600 text-gray-600 dark:text-slate-300"
            }`}
          >
            <Reply className="w-3 h-3 flex-shrink-0" aria-hidden />
            <span className="truncate max-w-[160px] md:max-w-[240px]">
              {quotedPreviewContent}
            </span>
          </span>
        </button>
      )}

      <div
        className={`flex items-start space-x-2 md:space-x-3 ${
          isFromPage ? "flex-row-reverse space-x-reverse" : ""
        }`}
      >
        <div 
          className={`w-6 h-6 md:w-8 md:h-8 bg-gray-300 dark:bg-slate-600 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden relative ${
            senderAvatar ? "cursor-pointer hover:opacity-80 transition-opacity" : ""
          }`}
          onClick={handleAvatarClick}
        >
          {senderAvatar ? (
            <MediaImage
              src={senderAvatar}
              alt={senderName || "Sender"}
              fill
              className="object-cover"
            />
          ) : (
            <span className="text-gray-600 dark:text-slate-300 text-[10px] md:text-xs font-medium">
              {(senderName || "U").charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0 group">
          <div
            className={`rounded-lg p-2 md:p-3 max-w-[85%] sm:max-w-xs lg:max-w-md break-words ${
              isFromPage ? "bg-blue-100 dark:bg-blue-600 ml-auto" : "bg-gray-200 dark:bg-slate-800"
            } ${isFromAI ? "ring-1 ring-violet-500/50" : ""} ${isReplyingTo ? "ring-1 ring-blue-400/60" : ""}`}
          >
            <div className="flex items-center gap-1.5 flex-wrap mb-0.5 md:mb-1">
              <p className={`text-[11px] md:text-xs font-medium ${isFromPage ? "text-blue-900 dark:text-slate-200" : "text-gray-600 dark:text-slate-300"}`}>
                {senderName}
              </p>
              {isFromAI && (
                <span
                  className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-violet-100 dark:bg-violet-900/80 text-violet-700 dark:text-violet-200"
                  title="Auto message from Ripley"
                >
                  Ripley
                </span>
              )}
              {isFromPage && message.metadata?.sent_by === "admin" && (
                <span
                  className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-sky-100 dark:bg-sky-900/80 text-sky-700 dark:text-sky-200"
                  title="Sent by Admin"
                >
                  Admin
                </span>
              )}
            </div>
            {message.text && (
              <TextWithPhoneParser
                text={message.text}
                onCopyText={() => {}}
                className={`text-xs md:text-sm ${isFromPage ? "text-blue-900 dark:text-white" : "text-gray-900 dark:text-slate-100"}`}
              />
            )}
            {message.photo_url && (
              <div className="mt-1.5 md:mt-2 rounded overflow-hidden">
                <MediaImage
                  src={message.photo_url}
                  alt="Photo"
                  width={300}
                  height={200}
                  className="max-w-[200px] max-h-[220px] md:max-w-[280px] md:max-h-[300px] w-auto h-auto object-contain"
                />
              </div>
            )}
            {message.video_url && (
              <div className="mt-2 rounded overflow-hidden">
                <MediaVideo
                  src={message.video_url}
                  className="w-full h-auto"
                />
              </div>
            )}
            {message.audio_url && (
              <div className="mt-2">
                <audio
                  src={message.audio_url}
                  controls
                  className="w-full"
                />
              </div>
            )}
            <PostbackInfo templateData={message.template_data} />
            <div className="flex items-center justify-between mt-0.5 md:mt-1">
              <p className={`text-[10px] md:text-xs ${isFromPage ? "text-blue-800 dark:text-blue-200" : "text-gray-600 dark:text-slate-400"}`}>
                {formatTime(
                  new Date(
                    toTimestamp(
                      message.facebook_timestamp || message.created_at,
                    ),
                  ),
                )}
              </p>
              <div className="flex items-center space-x-2">
                {onReplyToMessage && (
                  <button
                    type="button"
                    onClick={handleReplyClick}
                    className={`opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 ${isFromPage ? "text-blue-800 dark:text-blue-200" : "text-gray-600 dark:text-slate-400"}`}
                    title="Reply"
                  >
                    <Reply className="w-3.5 h-3.5 md:w-4 md:h-4 flex-shrink-0" aria-hidden />
                  </button>
                )}
                {message.isPending && (
                  <div className="flex items-center space-x-1">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-300"></div>
                    <span className={`text-xs ${isFromPage ? "text-blue-800 dark:text-blue-200" : "text-gray-600 dark:text-slate-400"}`}>
                      Sending...
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {showSeenIndicator && (
        <div className="flex items-center space-x-1 mt-1 mr-11">
          <div className="w-4 h-4 rounded-full overflow-hidden bg-gray-300 dark:bg-slate-600 flex-shrink-0">
            {userAvatar ? (
              <MediaImage
                src={userAvatar}
                alt={userName}
                width={16}
                height={16}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-gray-600 dark:text-slate-300 text-[8px] font-medium flex items-center justify-center h-full">
                {userName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <span className="text-xs text-gray-600 dark:text-slate-400">Seen</span>
        </div>
      )}
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function for memo
  return (
    prevProps.message.id === nextProps.message.id &&
    prevProps.message.text === nextProps.message.text &&
    prevProps.message.isPending === nextProps.message.isPending &&
    prevProps.message.photo_url === nextProps.message.photo_url &&
    prevProps.message.video_url === nextProps.message.video_url &&
    prevProps.message.audio_url === nextProps.message.audio_url &&
    prevProps.message.reply_to_message_id === nextProps.message.reply_to_message_id &&
    prevProps.message.metadata?.sent_by === nextProps.message.metadata?.sent_by &&
    prevProps.isFromAI === nextProps.isFromAI &&
    prevProps.isReplyingTo === nextProps.isReplyingTo &&
    prevProps.quotedMessage?.id === nextProps.quotedMessage?.id &&
    prevProps.senderAvatar === nextProps.senderAvatar &&
    prevProps.userAvatar === nextProps.userAvatar &&
    prevProps.showSeenIndicator === nextProps.showSeenIndicator &&
    prevProps.senderName === nextProps.senderName &&
    prevProps.userName === nextProps.userName &&
    prevProps.onAvatarClick === nextProps.onAvatarClick &&
    prevProps.onReplyToMessage === nextProps.onReplyToMessage
  );
});

export function ConversationMessagesArea({
  onScrollToBottomReady,
  onReplyToMessage,
  replyingToMessageId,
}: ConversationMessagesAreaProps) {
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const selectedContent = useSelector(selectSelectedContent);
  const { loadMoreMessages, messagesPagination } = useConversationMessages();
  const { scrollRef, scrollToBottom, showScrollButton, hasNewMessages } =
    useConversationScroll();

  const isLoadingOlderRef = React.useRef(false);
  const prevHeightRef = React.useRef(0);
  const prevTopRef = React.useRef(0);

  // Expose scrollToBottom to parent via callback
  React.useEffect(() => {
    if (onScrollToBottomReady) {
      onScrollToBottomReady(scrollToBottom);
    }
  }, [scrollToBottom, onScrollToBottomReady]);

  // Helper function to convert timestamp to milliseconds
  const toTimestamp = useCallback((timestamp: number): number => {
    return timestamp < 10000000000 ? timestamp * 1000 : timestamp;
  }, []);

  // Load older messages when near top, and keep viewport anchored
  const tryLoadOlder = React.useCallback(async () => {
    if (isLoadingOlderRef.current) return;
    if (!messagesPagination.hasMore) return;
    const container = scrollRef.current;
    if (!container) return;

    isLoadingOlderRef.current = true;
    prevHeightRef.current = container.scrollHeight;
    prevTopRef.current = container.scrollTop;

    await loadMoreMessages();

    if (scrollRef.current) {
      const delta = scrollRef.current.scrollHeight - prevHeightRef.current;
      scrollRef.current.scrollTop = prevTopRef.current + delta;
    }

    isLoadingOlderRef.current = false;
  }, [loadMoreMessages, messagesPagination.hasMore, scrollRef]);

  // Infinite scroll: load when reaching near top
  React.useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const onScroll = () => {
      if (container.scrollTop <= 120) {
        void tryLoadOlder();
      }
    };

    container.addEventListener("scroll", onScroll);
    return () => container.removeEventListener("scroll", onScroll);
  }, [tryLoadOlder, scrollRef]);

  // Map message id -> message for reply-to lookup (top-level hook, not inside another useMemo)
  const messageById = useMemo(() => {
    if (!selectedContent || selectedContent.type !== "conversation") return new Map<string, MessageStore>();
    const messages = selectedContent.data.messages;
    const map = new Map<string, MessageStore>();
    messages.forEach((m) => map.set(m.id, m));
    return map;
  }, [selectedContent]);

  // Memoize messages list - must be called before early return
  const messagesList = useMemo(() => {
    if (!selectedContent || selectedContent.type !== "conversation") {
      return null;
    }

    const messages = selectedContent.data.messages;
    const latestPageIndex = (() => {
      for (let i = messages.length - 1; i >= 0; i -= 1) {
        if (messages[i].is_echo) return i;
      }
      return -1;
    })();

    const conversation = selectedContent.item.conversation;
    const pageName = conversation.page_name || "Page";
    const userName = conversation.user_info?.name || "User";
    const pageAvatar = conversation.page_avatar;
    const userAvatar = conversation.user_info?.profile_pic || null;
    const userSeenAt = conversation.user_seen_at;

    return messages.map((message, index) => {
      const isFromPage = message.is_echo;
      const isFromAI = isFromPage && isMessageSentByAI(message);
      const senderName = isFromPage ? pageName : userName;
      const senderAvatar = isFromPage ? pageAvatar : userAvatar;
      const isLatestPageMessage = isFromPage && index === latestPageIndex;
      const showSeenIndicator = Boolean(isLatestPageMessage && userSeenAt && !message.isPending);
      const quotedMessage = message.reply_to_message_id
        ? messageById.get(message.reply_to_message_id) ?? null
        : undefined;
      const isReplyingTo = replyingToMessageId === message.id;

      return (
        <MessageItem
          key={message.id}
          message={message}
          isFromPage={isFromPage}
          isFromAI={isFromAI}
          senderName={senderName}
          senderAvatar={senderAvatar}
          showSeenIndicator={showSeenIndicator}
          userAvatar={userAvatar}
          userName={userName}
          toTimestamp={toTimestamp}
          onAvatarClick={setLightboxImage}
          onReplyToMessage={onReplyToMessage}
          quotedMessage={quotedMessage}
          isReplyingTo={isReplyingTo}
          scrollContainerRef={scrollRef}
        />
      );
    });
  }, [selectedContent, toTimestamp, onReplyToMessage, replyingToMessageId, messageById, scrollRef]);

  // Early return if no content or not conversation type
  if (!selectedContent || selectedContent.type !== "conversation") {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-gray-600 dark:text-slate-400">No conversation selected</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col relative">
      {/* Scroll Container */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-2 md:p-4 space-y-2 md:space-y-4 min-h-0"
        style={{ maxHeight: '100%' }}
      >
        {/* Messages Content */}
        <div className="space-y-2 md:space-y-4">
        {messagesList}
        </div>

      </div>

      {/* Scroll to Bottom Button */}
      {showScrollButton && (
        <div className="absolute bottom-16 md:bottom-20 right-3 md:right-4 z-10">
          <button
            onClick={scrollToBottom}
            className="relative bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2 md:p-3 shadow-lg transition-all duration-200 hover:scale-105"
            title="Scroll to bottom"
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
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
            {/* New Messages Badge */}
            {hasNewMessages && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            )}
          </button>
        </div>
      )}

      {/* Avatar Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-h-[90vh] max-w-[90vw]">
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute -top-10 right-0 text-white hover:text-gray-600 dark:text-slate-300 transition-colors"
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
