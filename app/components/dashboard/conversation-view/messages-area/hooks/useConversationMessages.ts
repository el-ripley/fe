"use client";

import { useCallback } from "react";
import { useSelector } from "react-redux";
import { useConversations } from "@/lib/hooks/useConversations";
import {
  selectSelectedItemInfo,
  selectSelectedMessagesPagination,
} from "@/lib/store/selectors/content";

export function useConversationMessages() {
  // Hooks
  const conversations = useConversations();

  // Selectors
  const selectedItemInfo = useSelector(selectSelectedItemInfo);
  const messagesPagination = useSelector(selectSelectedMessagesPagination);

  // Load more messages for selected conversation
  const loadMoreMessages = useCallback(async () => {
    if (
      selectedItemInfo.isSelected &&
      selectedItemInfo.type === "conversation" &&
      selectedItemInfo.id
    ) {
      await conversations.fetchConversationMessages(selectedItemInfo.id);
    }
  }, [selectedItemInfo, conversations]);

  // Send conversation message
  const handleSendConversationMessage = useCallback(
    async (
      currentDraft: {
        text: string;
        image_urls: string[];
        video_urls: string[];
      },
      replyToMessageId?: string | null,
    ) => {
      if (!selectedItemInfo.id || !currentDraft) return;

      const { text, image_urls, video_urls } = currentDraft;

      await conversations.sendMessage(
        selectedItemInfo.id,
        text || undefined,
        video_urls[0], // single video_url
        image_urls.length > 0 ? image_urls : undefined, // image_urls array
        undefined, // metadata
        replyToMessageId,
      );
    },
    [selectedItemInfo, conversations],
  );

  return {
    loadMoreMessages,
    handleSendConversationMessage,
    messagesPagination,
  };
}
