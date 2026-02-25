"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { useSelector } from "react-redux";
import { selectSelectedContent } from "../../../../lib/store/selectors/content";
// Force TypeScript refresh
import { ConversationItemHeader } from "./conversation-header";
import { MessagesArea } from "./messages-area";
import { ReplyInput } from "./reply-input";
import { EmptyState } from "./empty-state";
import { AdContextBanner } from "./ad-context-banner";
import { useConversationView } from "./useConversationView";
import { useUploadFilesMutation } from "../../../../lib/store/api";
import { customToast } from "../../../../lib/utils/toast";
import { handleErrorWithCustomToast } from "../../../../lib/utils/errorHandler";

interface ConversationViewProps {
  selectedItemInfo: {
    id: string | null;
    type: "conversation" | "comment" | null;
    viewMode: "list" | "detail";
    isSelected: boolean;
  };
  onOpenFileModal: () => void;
  onMarkAsUnread?: () => Promise<void>;
  onOpenSendMessageModal?: (data: {
    commentId: string;
    commenterName: string;
    commenterAvatar: string | null;
    commentText: string;
  }) => void;
  onBack?: () => void;
}

export function ConversationView({
  selectedItemInfo,
  onOpenFileModal,
  onMarkAsUnread,
  onOpenSendMessageModal,
  onBack,
}: ConversationViewProps) {
  // Call selector directly where needed
  const selectedContent = useSelector(selectSelectedContent);

  // Get error state from hook
  const { errorChatWindow, addDraftAttachments } = useConversationView();
  const [uploadFilesMutation] = useUploadFilesMutation();
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isUploadingFiles, setIsUploadingFiles] = useState(false);
  const fileUploadHandlerRef = useRef<((files: FileList | null) => void) | null>(null);

  // When user clicks "Reply" on a message, we send the next message as reply to that message
  const [replyingToMessage, setReplyingToMessage] = useState<{
    id: string;
    text?: string | null;
    photo_url?: string | null;
    video_url?: string | null;
  } | null>(null);

  // Look up message preview by id (for reply chip + suggest_response reply_to_message_id)
  const getMessagePreviewById = useCallback(
    (messageId: string): { text: string | null; photo_url: string | null; video_url: string | null } | null => {
      if (!selectedContent || selectedContent.type !== "conversation") return null;
      const msg = selectedContent.data.messages.find((m) => m.id === messageId);
      if (!msg) return null;
      return {
        text: msg.text ?? null,
        photo_url: msg.photo_url ?? null,
        video_url: msg.video_url ?? null,
      };
    },
    [selectedContent],
  );

  // Clear reply target when switching conversation
  useEffect(() => {
    setReplyingToMessage(null);
  }, [selectedItemInfo.id]);

  // Store scrollToBottom function from messages area
  const scrollToBottomRef = useRef<(() => void) | null>(null);

  const handleScrollToBottomReady = (scrollToBottom: () => void) => {
    scrollToBottomRef.current = scrollToBottom;
  };

  const handleMessageSent = () => {
    // Scroll to bottom after sending a message
    if (scrollToBottomRef.current) {
      scrollToBottomRef.current();
    }
  };

  // File upload handler - shared between drag & drop and ReplyInput
  const handleFileUpload = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    // Validate files
    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
        validFiles.push(file);
      }
    }

    if (validFiles.length === 0) {
      customToast.error("Please select valid image or video files");
      return;
    }

    if (validFiles.length > 10) {
      customToast.error("Maximum 10 files allowed per upload");
      return;
    }

    setIsUploadingFiles(true);
    const formData = new FormData();
    validFiles.forEach((file) => {
      formData.append("files", file);
    });

    try {
      // Use purpose='facebook' for Facebook conversation files (1 day retention)
      const response = await uploadFilesMutation({ formData, purpose: 'facebook' }).unwrap();
      
      // Extract URLs from successful uploads
      const imageUrls: string[] = [];
      const videoUrls: string[] = [];
      
      response.results.forEach((result) => {
        if (result.success && result.url) {
          if (result.file_type === "image") {
            imageUrls.push(result.url);
          } else if (result.file_type === "video") {
            videoUrls.push(result.url);
          }
        }
      });

      // Add URLs to draft attachments
      if (imageUrls.length > 0 || videoUrls.length > 0) {
        addDraftAttachments(imageUrls, videoUrls);
        customToast.success(`Successfully uploaded ${imageUrls.length + videoUrls.length} file(s)`);
      } else {
        customToast.error("No files were uploaded successfully");
      }
    } catch (error) {
      console.error("Upload failed:", error);
      handleErrorWithCustomToast(error, "uploadFile");
    } finally {
      setIsUploadingFiles(false);
    }
  }, [uploadFilesMutation, addDraftAttachments]);

  // Drag & Drop handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedItemInfo.isSelected) return; // Only enable when conversation is selected
    setIsDraggingOver(true);
  }, [selectedItemInfo.isSelected]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set to false if we're leaving the component entirely
    const relatedTarget = e.relatedTarget as Node;
    const currentTarget = e.currentTarget as Node;
    if (!currentTarget.contains(relatedTarget)) {
      setIsDraggingOver(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    if (!selectedItemInfo.isSelected) return; // Only enable when conversation is selected

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileUpload(files);
    }
  }, [handleFileUpload, selectedItemInfo.isSelected]);

  // Show conversation view on mobile only when a conversation is selected
  const showOnMobile = selectedItemInfo.isSelected;

  return (
    <div 
      className={`flex-col h-full w-full relative ${showOnMobile ? 'flex' : 'hidden md:flex'} transition-all duration-200 ${
        isDraggingOver ? "ring-2 ring-blue-500 ring-inset" : ""
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag Over Indicator */}
      {isDraggingOver && selectedItemInfo.isSelected && (
        <div className="absolute inset-0 bg-blue-500/10 border-2 border-dashed border-blue-400 rounded-lg flex items-center justify-center z-50 pointer-events-none">
          <div className="text-center">
            <svg
              className="w-16 h-16 mx-auto mb-3 text-blue-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <p className="text-blue-300 font-medium text-lg">Drop files here to upload</p>
            <p className="text-blue-400 text-sm mt-1">Images and videos will be attached to your message</p>
          </div>
        </div>
      )}
      
      {selectedItemInfo.isSelected ? (
        selectedContent ? (
          <>
            <ConversationItemHeader
              selectedContent={selectedContent}
              onMarkAsUnread={onMarkAsUnread}
              onBack={onBack}
            />
            {selectedContent.type === "conversation" && 
             selectedContent.item.conversation.ad_context && (
              <AdContextBanner
                adContext={selectedContent.item.conversation.ad_context}
                pageId={selectedContent.item.conversation.fan_page_id}
              />
            )}
            <MessagesArea
              onOpenSendMessageModal={onOpenSendMessageModal}
              onScrollToBottomReady={handleScrollToBottomReady}
              onReplyToMessage={(id, text, photo_url, video_url) =>
                setReplyingToMessage({ id, text, photo_url, video_url })
              }
              replyingToMessageId={replyingToMessage?.id ?? null}
            />
            <ReplyInput
              selectedItemInfo={selectedItemInfo}
              onOpenFileModal={onOpenFileModal}
              onMessageSent={handleMessageSent}
              onFileUpload={handleFileUpload}
              isUploadingFiles={isUploadingFiles}
              replyingToMessage={replyingToMessage}
              onClearReplyingTo={() => setReplyingToMessage(null)}
              onSetReplyingToMessage={(payload) => setReplyingToMessage(payload)}
              getMessagePreviewById={getMessagePreviewById}
            />
          </>
        ) : errorChatWindow ? (
          // Show error state
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 bg-red-900/20 border border-red-500/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <div className="w-6 h-6 bg-red-500 rounded-full"></div>
              </div>
              <h3 className="text-lg font-medium text-red-300 mb-2">
                Failed to load content
              </h3>
              <p className="text-red-400 mb-4">
                {selectedItemInfo.type === "conversation"
                  ? "Failed to load conversation messages"
                  : "Failed to load comment thread"}
              </p>
              <p className="text-gray-500 dark:text-slate-400 mb-4">
                {typeof errorChatWindow === "string"
                  ? errorChatWindow
                  : "Unknown error"}
              </p>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          </div>
        ) : (
          // Show loading state when selected but no content yet
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
              <h3 className="text-lg font-medium text-gray-700 dark:text-slate-300 mb-2">
                Loading...
              </h3>
              <p className="text-gray-500 dark:text-slate-400">
                {selectedItemInfo.type === "conversation"
                  ? "Loading conversation messages"
                  : "Loading comment thread"}
              </p>
            </div>
          </div>
        )
      ) : (
        <EmptyState />
      )}
    </div>
  );
}
