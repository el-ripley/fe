"use client";

import React, { memo, useMemo, useState, useCallback } from "react";
import { formatTime } from "@/lib/utils/formatTime";
import {
  MediaImage,
  MediaVideo,
  TextWithPhoneParser,
  PostEngagement,
} from "./shared";
import { useCommentActions, useCommentScroll } from "./hooks";
import { DeleteConfirmationModal } from "./delete-confirmation-modal";
import type { SelectedContent } from "@/lib/store/selectors/content";
import { useComments } from "@/lib/hooks/useComments";
import type { CommentStore } from "@/types/store";
import Image from "next/image";

interface CommentMessagesAreaProps {
  selectedContent: SelectedContent & { type: "comment" };
  onOpenSendMessageModal?: (data: {
    commentId: string;
    commenterName: string;
    commenterAvatar: string | null;
    commentText: string;
  }) => void;
  onScrollToBottomReady?: (scrollToBottom: () => void) => void;
}

interface CommentItemProps {
  comment: CommentStore;
  isFromPage: boolean;
  commenterName: string;
  commenterAvatar: string | null;
  isSelected: boolean;
  isValid: boolean;
  onSelectComment: (comment: CommentStore) => void;
  onOpenSendMessageModal: (comment: CommentStore) => void;
  onToggleHide: (comment: CommentStore) => void;
  onRemove: (comment: CommentStore) => void;
  toTimestamp: (timestamp: number) => number;
  onAvatarClick?: (avatarUrl: string) => void;
}

const CommentItem = memo(
  function CommentItem({
    comment,
    isFromPage,
    commenterName,
    commenterAvatar,
    isSelected,
    isValid,
    onSelectComment,
    onOpenSendMessageModal,
    onToggleHide,
    onRemove,
    toTimestamp,
    onAvatarClick,
  }: CommentItemProps) {
    const handleAvatarClick = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        if (commenterAvatar && onAvatarClick) {
          onAvatarClick(commenterAvatar);
        }
      },
      [commenterAvatar, onAvatarClick],
    );

    const handleContentClick = useCallback(
      (e: React.MouseEvent) => {
        // Only trigger if clicking on text/timestamp/name, not on interactive elements
        const target = e.target as HTMLElement;
        const isInteractive =
          target.tagName === "A" ||
          target.tagName === "BUTTON" ||
          target.closest("button") ||
          target.closest("a");

        if (!isInteractive && isValid) {
          // Select comment for reply when clicking on content
          onSelectComment(comment);
        }
      },
      [isValid, comment, onSelectComment],
    );

    return (
      <div
        key={comment.id}
        className={`flex items-start space-x-2 md:space-x-3 relative ${
          isFromPage ? "flex-row-reverse space-x-reverse" : ""
        } ${!isValid || comment.isPending ? "opacity-60" : ""}`}
      >
        <div
          className={`w-6 h-6 md:w-8 md:h-8 bg-gray-300 dark:bg-slate-600 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden relative ${
            !isFromPage && comment.fpsu_id
              ? "cursor-move"
              : commenterAvatar
              ? "cursor-pointer hover:opacity-80 transition-opacity"
              : ""
          }`}
          draggable={!isFromPage && !!comment.fpsu_id}
          onDragStart={
            !isFromPage && comment.fpsu_id
              ? (e) => {
                  e.dataTransfer.effectAllowed = "move";
                  const refData = {
                    type: "user" as const,
                    id: comment.fpsu_id,
                    displayName: comment.fpsu_name || "Unknown User",
                    displayAvatar: comment.fpsu_profile_pic || null,
                  };
                  e.dataTransfer.setData(
                    "application/json",
                    JSON.stringify({ type: "fb_ref", data: refData }),
                  );
                  (e.currentTarget as HTMLElement).style.opacity = "0.5";
                }
              : undefined
          }
          onDragEnd={
            !isFromPage && comment.fpsu_id
              ? (e) => {
                  (e.currentTarget as HTMLElement).style.opacity = "1";
                }
              : undefined
          }
          onClick={handleAvatarClick}
        >
          {commenterAvatar ? (
            <MediaImage
              src={commenterAvatar}
              alt={commenterName}
              fill
              className="object-cover"
            />
          ) : (
            <span className="text-gray-500 dark:text-slate-300 text-[10px] md:text-xs font-medium">A</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div
            className={`rounded-lg p-2 md:p-3 max-w-[85%] sm:max-w-xs lg:max-w-md break-words transition-all ${
              isSelected
                ? `ring-2 ring-blue-500 ${
                    isFromPage ? "bg-blue-200 dark:bg-blue-700 ml-auto" : "bg-gray-200 dark:bg-slate-700"
                  }`
                : comment.deleted_at
                ? `bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700/50 opacity-75 ${
                    isFromPage ? "ml-auto" : ""
                  }`
                : comment.is_hidden
                ? `bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700/50 opacity-90 ${
                    isFromPage ? "ml-auto" : ""
                  }`
                : isFromPage
                ? "bg-blue-100 dark:bg-blue-600 ml-auto"
                : "bg-gray-100 dark:bg-slate-800"
            } ${
              commenterAvatar
                ? "cursor-pointer hover:opacity-90 transition-opacity"
                : ""
            }`}
            onClick={handleContentClick}
            style={{ cursor: isValid ? "pointer" : "not-allowed" }}
          >
            <div className="flex items-center justify-between mb-0.5 md:mb-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <p className={`text-[11px] md:text-xs font-medium truncate ${isFromPage ? "text-blue-900 dark:text-slate-200" : "text-gray-600 dark:text-slate-300"}`}>
                  {commenterName}
                </p>
                {comment.metadata?.sent_by === "ai_agent" && (
                  <span
                    className="flex-shrink-0 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-violet-100 dark:bg-violet-900/80 text-violet-700 dark:text-violet-200"
                    title="Sent by Ripley"
                  >
                    Ripley
                  </span>
                )}
                {comment.metadata?.sent_by === "admin" && (
                  <span
                    className="flex-shrink-0 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-sky-100 dark:bg-sky-900/80 text-sky-700 dark:text-sky-200"
                    title="Sent by Admin"
                  >
                    Admin
                  </span>
                )}
              </div>
              {/* Status Indicators */}
              <div className="flex items-center space-x-1 flex-shrink-0">
                {comment.deleted_at && (
                  <span
                    className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200"
                    title={`Deleted at: ${formatTime(
                      new Date(comment.deleted_at),
                    )}`}
                  >
                    <svg
                      className="w-3 h-3 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                    Deleted
                  </span>
                )}
                {comment.is_hidden && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-200">
                    <svg
                      className="w-3 h-3 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                      />
                    </svg>
                    Hidden
                  </span>
                )}
              </div>
            </div>
            {comment.message && (
              <div onClick={(e) => e.stopPropagation()}>
                <TextWithPhoneParser
                  text={comment.message}
                  onCopyText={() => {}}
                  className={`text-xs md:text-sm ${isFromPage ? "text-blue-900 dark:text-white" : "text-gray-900 dark:text-slate-100"}`}
                />
              </div>
            )}
            {comment.photo_url && (
              <div className="mt-1.5 md:mt-2 rounded overflow-hidden">
                <MediaImage
                  src={comment.photo_url}
                  alt="Photo"
                  width={300}
                  height={200}
                  className="max-w-[200px] max-h-[220px] md:max-w-[280px] md:max-h-[300px] w-auto h-auto object-contain"
                />
              </div>
            )}
            {comment.video_url && (
              <div className="mt-2 rounded overflow-hidden">
                <MediaVideo src={comment.video_url} className="w-full h-auto" />
              </div>
            )}
            {(comment.like_count > 0 || comment.reply_count > 0) && (
              <div className="flex items-center gap-3 mt-2 pt-2 border-t border-gray-200 dark:border-slate-700/30">
                {comment.like_count > 0 && (
                  <div className="flex items-center gap-1.5">
                    <svg
                      className="w-3.5 h-3.5 text-gray-400 dark:text-slate-400"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.834a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                    <span className="text-xs text-gray-500 dark:text-slate-400">
                      {comment.like_count}
                    </span>
                  </div>
                )}
                {comment.reply_count > 0 && (
                  <div className="flex items-center gap-1.5">
                    <svg
                      className="w-3.5 h-3.5 text-gray-400 dark:text-slate-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                    <span className="text-xs text-gray-500 dark:text-slate-400">
                      {comment.reply_count}{" "}
                      {comment.reply_count === 1 ? "reply" : "replies"}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between mt-1">
              <p className={`text-xs ${isFromPage ? "text-blue-800 dark:text-blue-200" : "text-gray-500 dark:text-slate-400"}`}>
                {comment.isPending
                  ? "Just now"
                  : formatTime(
                      new Date(
                        toTimestamp(
                          comment.facebook_created_time || comment.created_at,
                        ),
                      ),
                    )}
              </p>
              <div className="flex items-center space-x-2">
                {comment.isPending && (
                  <div className="flex items-center space-x-1">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-300"></div>
                    <span className={`text-xs ${isFromPage ? "text-blue-800 dark:text-blue-200" : "text-gray-500 dark:text-slate-400"}`}>Sending...</span>
                  </div>
                )}
                {!comment.deleted_at && !comment.isPending && (
                  <div className="flex items-center space-x-1">
                    {!isFromPage && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenSendMessageModal(comment);
                        }}
                        className="p-1.5 rounded-full transition-colors bg-gray-300 dark:bg-slate-600 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-600 dark:text-slate-300"
                        title="Send Direct Message"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                          />
                        </svg>
                      </button>
                    )}

                    {!isFromPage && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleHide(comment);
                        }}
                        disabled={comment.isPending}
                        className="p-1.5 rounded-full transition-colors bg-gray-300 dark:bg-slate-600 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-600 dark:text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        title={
                          comment.is_hidden ? "Show Comment" : "Hide Comment"
                        }
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove(comment);
                      }}
                      disabled={comment.isPending}
                      className="p-1.5 rounded-full transition-colors bg-gray-300 dark:bg-slate-600 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-600 dark:text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Remove Comment"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison function for memo
    return (
      prevProps.comment.id === nextProps.comment.id &&
      prevProps.comment.message === nextProps.comment.message &&
      prevProps.comment.isPending === nextProps.comment.isPending &&
      prevProps.comment.deleted_at === nextProps.comment.deleted_at &&
      prevProps.comment.is_hidden === nextProps.comment.is_hidden &&
      prevProps.comment.photo_url === nextProps.comment.photo_url &&
      prevProps.comment.video_url === nextProps.comment.video_url &&
      prevProps.comment.like_count === nextProps.comment.like_count &&
      prevProps.comment.reply_count === nextProps.comment.reply_count &&
      prevProps.comment.metadata?.sent_by === nextProps.comment.metadata?.sent_by &&
      prevProps.commenterAvatar === nextProps.commenterAvatar &&
      prevProps.isSelected === nextProps.isSelected &&
      prevProps.isValid === nextProps.isValid &&
      prevProps.commenterName === nextProps.commenterName &&
      prevProps.onAvatarClick === nextProps.onAvatarClick
    );
  },
);

export function CommentMessagesArea({
  selectedContent,
  onOpenSendMessageModal,
  onScrollToBottomReady,
}: CommentMessagesAreaProps) {
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const commentsApi = useComments();
  const {
    handleOpenSendMessageModal,
    handleToggleHide,
    handleRemove,
    handleSelectComment,
    isCommentValidForReply,
    selectedCommentIdForReply,
    deleteModal,
    handleConfirmDelete,
    handleCloseDeleteModal,
  } = useCommentActions({
    onOpenSendMessageModal,
  });

  const { scrollRef, scrollToBottom, showScrollButton, hasNewMessages } =
    useCommentScroll();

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
  const toTimestamp = (timestamp: number): number => {
    // If timestamp is in seconds (< year 3000 in seconds), convert to milliseconds
    return timestamp < 10000000000 ? timestamp * 1000 : timestamp;
  };

  // Load older comments when near top, keep viewport anchored
  const tryLoadOlder = React.useCallback(async () => {
    if (isLoadingOlderRef.current) return;
    if (!selectedContent.data.hasMore) return;
    const container = scrollRef.current;
    if (!container) return;

    isLoadingOlderRef.current = true;
    prevHeightRef.current = container.scrollHeight;
    prevTopRef.current = container.scrollTop;

    await commentsApi.fetchCommentThread(
      selectedContent.item.root_comment_id,
      true,
    );

    if (scrollRef.current) {
      const delta = scrollRef.current.scrollHeight - prevHeightRef.current;
      scrollRef.current.scrollTop = prevTopRef.current + delta;
    }

    isLoadingOlderRef.current = false;
  }, [
    commentsApi,
    selectedContent.data.hasMore,
    selectedContent.item.root_comment_id,
    scrollRef,
  ]);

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

  return (
    <div className="h-full flex flex-col relative">
      {/* Scroll Container */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-2 md:p-4 space-y-2 md:space-y-4 min-h-0"
        style={{ maxHeight: "100%" }}
      >
        {/* Post Information for Comments */}
        <div
          className="bg-gray-100 dark:bg-slate-800 rounded-lg p-4 border border-gray-200 dark:border-slate-700 cursor-move hover:bg-gray-200 dark:hover:bg-slate-700/50 transition-colors"
          draggable
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = "move";
            const refData = {
              type: "post" as const,
              id: selectedContent.data.post.id,
              displayName: selectedContent.data.post.message
                ? selectedContent.data.post.message.substring(0, 50) +
                  (selectedContent.data.post.message.length > 50 ? "..." : "")
                : "Post",
              displayAvatar: null,
            };
            e.dataTransfer.setData(
              "application/json",
              JSON.stringify({ type: "fb_ref", data: refData }),
            );
            (e.currentTarget as HTMLElement).style.opacity = "0.5";
          }}
          onDragEnd={(e) => {
            (e.currentTarget as HTMLElement).style.opacity = "1";
          }}
        >
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 bg-gray-300 dark:bg-slate-600 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden relative">
              {selectedContent.data.page.avatar ? (
                <MediaImage
                  src={selectedContent.data.page.avatar}
                  alt={selectedContent.data.page.name || "Page"}
                  fill
                  className="object-cover"
                />
              ) : (
                <span className="text-gray-500 dark:text-slate-300 text-sm font-medium">
                  {(selectedContent.data.page.name || "P")
                    .charAt(0)
                    .toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h3 className="font-semibold text-gray-900 dark:text-slate-100">
                  {selectedContent.data.page.name || "Unknown Page"}
                </h3>
                <span className="text-xs text-gray-500 dark:text-slate-400">
                  {formatTime(
                    new Date(
                      toTimestamp(
                        selectedContent.data.post.facebook_created_time ||
                          selectedContent.data.post.created_at,
                      ),
                    ),
                  )}
                </span>
              </div>
              {selectedContent.data.post.message && (
                <p className="text-sm text-gray-700 dark:text-slate-200 mb-3">
                  {selectedContent.data.post.message}
                </p>
              )}
              {(() => {
                const post = selectedContent.data.post;
                const postImageUrl =
                  post.photo_link ||
                  ("full_picture" in post &&
                  typeof post.full_picture === "string"
                    ? post.full_picture
                    : null);
                return postImageUrl ? (
                  <div className="mb-3 rounded overflow-hidden">
                    <MediaImage
                      src={postImageUrl}
                      alt="Post photo"
                      width={200}
                      height={150}
                      className="w-auto h-auto max-w-xs rounded"
                    />
                  </div>
                ) : null;
              })()}
              {selectedContent.data.post.video_link && (
                <div className="mb-3 rounded overflow-hidden">
                  <MediaVideo
                    src={selectedContent.data.post.video_link}
                    className="w-full h-auto max-w-md"
                  />
                </div>
              )}
              {/* Post Engagement Metrics */}
              <PostEngagement post={selectedContent.data.post} />
            </div>
          </div>
        </div>

        {/* Comments */}
        {useMemo(() => {
          const rootComment = selectedContent.item.root_comment;
          const pageName = rootComment.page_name || "Page";
          const pageAvatar = rootComment.page_avatar;

          return selectedContent.data.comments.map((comment) => {
            const isFromPage = comment.author_kind === "page";
            const commenterName = isFromPage
              ? pageName
              : comment.fpsu_name || "Anonymous";
            const commenterAvatar = isFromPage
              ? pageAvatar
              : comment.fpsu_profile_pic || null;
            const isSelected = selectedCommentIdForReply === comment.id;
            const isValid = isCommentValidForReply(comment.id, selectedContent);

            return (
              <CommentItem
                key={comment.id}
                comment={comment}
                isFromPage={isFromPage}
                commenterName={commenterName}
                commenterAvatar={commenterAvatar}
                isSelected={isSelected}
                isValid={isValid}
                onSelectComment={handleSelectComment}
                onOpenSendMessageModal={handleOpenSendMessageModal}
                onToggleHide={handleToggleHide}
                onRemove={handleRemove}
                toTimestamp={toTimestamp}
                onAvatarClick={setLightboxImage}
              />
            );
          });
        }, [
          selectedContent.data.comments,
          selectedContent.item.root_comment,
          selectedCommentIdForReply,
          handleSelectComment,
          handleOpenSendMessageModal,
          handleToggleHide,
          handleRemove,
          isCommentValidForReply,
          toTimestamp,
        ])}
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

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        commentText={deleteModal.comment?.message ?? undefined}
        commenterName={
          deleteModal.comment?.author_kind === "page"
            ? selectedContent.item.root_comment.page_name || "Page"
            : deleteModal.comment?.fpsu_name || "Anonymous"
        }
        commenterAvatar={
          deleteModal.comment?.author_kind === "page"
            ? selectedContent.item.root_comment.page_avatar
            : deleteModal.comment?.fpsu_profile_pic || null
        }
        isLoading={deleteModal.isLoading}
      />

      {/* Avatar Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-h-[90vh] max-w-[90vw]">
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute -top-10 right-0 text-white hover:text-gray-700 dark:hover:text-slate-300 transition-colors"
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
