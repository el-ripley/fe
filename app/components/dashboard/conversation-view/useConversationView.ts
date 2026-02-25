"use client";

import { useCallback, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { 
  updateDraft,
  addDraftAttachments as addDraftAttachmentsAction,
  removeDraftAttachment as removeDraftAttachmentAction,
  setGeneratingSuggestions,
} from "../../../../lib/store/slice";
import { selectCurrentDraft, selectSelectedItemInfo } from "../../../../lib/store/selectors/content";
import { useComments } from "../../../../lib/hooks/useComments";
import { useConversations } from "../../../../lib/hooks/useConversations";

export function useConversationView() {
  const dispatch = useDispatch();
  
  // Hooks
  const comments = useComments();
  const conversations = useConversations();
  
  // Selectors
  const currentDraft = useSelector(selectCurrentDraft);
  const selectedItemInfo = useSelector(selectSelectedItemInfo);

  // Draft message actions
  const updateDraftMessage = useCallback(
    (text: string) => {
      if (selectedItemInfo.id) {
        dispatch(updateDraft({ id: selectedItemInfo.id, text }));
      }
    },
    [dispatch, selectedItemInfo.id],
  );

  const addDraftAttachments = useCallback(
    (image_urls?: string[], video_urls?: string[]) => {
      if (selectedItemInfo.id) {
        dispatch(
          addDraftAttachmentsAction({
            id: selectedItemInfo.id,
            image_urls,
            video_urls,
          }),
        );
      }
    },
    [dispatch, selectedItemInfo.id],
  );

  const removeDraftAttachment = useCallback(
    (url: string, file_type: "image" | "video") => {
      if (selectedItemInfo.id) {
        dispatch(
          removeDraftAttachmentAction({
            id: selectedItemInfo.id,
            url,
            file_type,
          }),
        );
      }
    },
    [dispatch, selectedItemInfo.id],
  );

  // Set generating suggestions state
  const setGeneratingSuggestionsState = useCallback(
    (isGenerating: boolean) => {
      if (selectedItemInfo.id) {
        dispatch(
          setGeneratingSuggestions({
            id: selectedItemInfo.id,
            isGenerating,
          }),
        );
      }
    },
    [dispatch, selectedItemInfo.id],
  );

  // Loading state for the conversation view (chat window)
  const isLoadingChatWindow = useMemo(
    () => comments.isLoading.commentThread || conversations.isLoading.conversationMessages,
    [comments.isLoading.commentThread, conversations.isLoading.conversationMessages]
  );

  // Error state for the conversation view (chat window)
  const errorChatWindow = useMemo(
    () => comments.error.commentThread || conversations.error.conversationMessages,
    [comments.error.commentThread, conversations.error.conversationMessages]
  );

  return {
    currentDraft,
    updateDraftMessage,
    addDraftAttachments,
    removeDraftAttachment,
    setGeneratingSuggestionsState,
    isLoadingChatWindow,
    errorChatWindow,
  };
}
