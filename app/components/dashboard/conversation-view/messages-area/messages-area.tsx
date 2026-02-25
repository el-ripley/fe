"use client";

import { useSelector } from "react-redux";
import { selectSelectedContent } from "../../../../../lib/store/selectors/content";
import { ConversationMessagesArea } from "./conversation-messages-area";
import { CommentMessagesArea } from "./comment-messages-area";
import { useConversationView } from "../useConversationView";

interface MessagesAreaProps {
  onOpenSendMessageModal?: (data: {
    commentId: string;
    commenterName: string;
    commenterAvatar: string | null;
    commentText: string;
  }) => void;
  onScrollToBottomReady?: (scrollToBottom: () => void) => void;
  /** When user clicks Reply on a message (conversation only) */
  onReplyToMessage?: (
    messageId: string,
    text?: string | null,
    photo_url?: string | null,
    video_url?: string | null,
  ) => void;
  replyingToMessageId?: string | null;
}

export function MessagesArea({ 
  onOpenSendMessageModal,
  onScrollToBottomReady,
  onReplyToMessage,
  replyingToMessageId,
}: MessagesAreaProps) {
  const selectedContent = useSelector(selectSelectedContent);
  const { isLoadingChatWindow } = useConversationView();
  
  if (!selectedContent) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-gray-600 dark:text-slate-400">No content selected</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {selectedContent.type === 'conversation' ? (
        <ConversationMessagesArea
          onScrollToBottomReady={onScrollToBottomReady}
          onReplyToMessage={onReplyToMessage}
          replyingToMessageId={replyingToMessageId}
        />
      ) : (
        <CommentMessagesArea 
          selectedContent={selectedContent}
          onOpenSendMessageModal={onOpenSendMessageModal}
          onScrollToBottomReady={onScrollToBottomReady}
        />
      )}

      {/* Loading indicator */}
      {isLoadingChatWindow && (
        <div className="flex justify-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-400"></div>
        </div>
      )}
    </div>
  );
}
