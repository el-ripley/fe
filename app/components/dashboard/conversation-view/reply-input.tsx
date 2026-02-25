"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { Image as ImageIcon, Lightbulb, ChevronDown, ToggleLeft, ToggleRight } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { customToast } from "../../../../lib/utils/toast";
import { getActionErrorMessage, handleErrorWithCustomToast } from "../../../../lib/utils/errorHandler";
import { useConversationView } from "./useConversationView";
import { useConversationMessages } from "./messages-area/hooks/useConversationMessages";
import { useCommentActions } from "./messages-area/hooks/useCommentActions";
import { useGetAgentSettingsQuery, useUpdateAgentSettingsMutation, useGetModelsQuery, useUpdateSuggestResponseHistoryMutation, useUploadFilesMutation } from "../../../../lib/store/api";
import { useGenerateSuggestionsMutation } from "../../../../lib/store/api";
import { SuggestionsList } from "./suggestions-list";
import type { SuggestionItem, GenerateSuggestionsRequest } from "@/types/api/suggest-response.api";
import { addPendingSuggestRequest, clearSuggestionsCache, clearPendingSuggestRequestByFacebookId, updateDraft, setSkippedSuggestFingerprint } from "../../../../lib/store/slice";
import type { RootState } from "../../../../lib/store/store";
import { selectConversationFingerprint, selectSuggestResponseLookupIds } from "../../../../lib/store/selectors/content";
import { ModelPickerDropdown } from "./model-picker-dropdown";

interface ReplyInputProps {
  selectedItemInfo: {
    id: string | null;
    type: "conversation" | "comment" | null;
    viewMode: "list" | "detail";
    isSelected: boolean;
  };
  onOpenFileModal: () => void;
  onMessageSent?: () => void;
  onFileUpload?: (files: FileList | null) => void;
  isUploadingFiles?: boolean;
  /** When replying to a specific message (conversation only); clear after send */
  replyingToMessage?: {
    id: string;
    text?: string | null;
    photo_url?: string | null;
    video_url?: string | null;
  } | null;
  onClearReplyingTo?: () => void;
  /** Set replying-to (e.g. when user selects a suggestion that has reply_to_message_id) */
  onSetReplyingToMessage?: (payload: {
    id: string;
    text?: string | null;
    photo_url?: string | null;
    video_url?: string | null;
  }) => void;
  /** Resolve message preview by id (for suggest_response reply_to_message_id) */
  getMessagePreviewById?: (messageId: string) => {
    text: string | null;
    photo_url: string | null;
    video_url: string | null;
  } | null;
}

export function ReplyInput({
  selectedItemInfo,
  onMessageSent,
  onFileUpload: externalHandleFileUpload,
  isUploadingFiles: externalIsUploadingFiles,
  replyingToMessage,
  onClearReplyingTo,
  onSetReplyingToMessage,
  getMessagePreviewById,
}: ReplyInputProps) {
  const [isSending, setIsSending] = useState(false);
  const [internalIsUploadingFiles, setInternalIsUploadingFiles] = useState(false);
  const sendingDraftRef = useRef<string>("");
  const blockOnChangeUntilRef = useRef<number>(0);
  // Use external loading state if provided, otherwise use internal
  const isUploadingFiles = externalIsUploadingFiles !== undefined ? externalIsUploadingFiles : internalIsUploadingFiles;
  const dispatch = useDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Timeout ref to clear loading state if socket event doesn't arrive
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { 
    currentDraft, 
    updateDraftMessage: updateDraftMessageOriginal, 
    removeDraftAttachment, 
    addDraftAttachments,
  } = useConversationView();
  
  // Wrapper to handle race condition when sending
  const updateDraftMessage = useCallback((text: string) => {
    // If text is empty, always allow clearing (important for clearing after send)
    if (text === "") {
      // Clear the ref when text is explicitly cleared
      if (sendingDraftRef.current) {
        sendingDraftRef.current = "";
      }
      updateDraftMessageOriginal(text);
      return;
    }
    
    // Block onChange for a short period after sending to prevent race conditions
    const now = Date.now();
    if (now < blockOnChangeUntilRef.current) {
      return;
    }
    
    // If we're sending, block ALL onChange events except empty text (to allow clearing)
    // This prevents race conditions where DOM events fire with stale values
    if (isSending && sendingDraftRef.current) {
      // Only allow empty text when sending (to allow clearing)
      if (text === "") {
        // This case is already handled above, but we check here for safety
        return;
      }
      // Block all other text changes while sending - they're likely race conditions
      return;
    }
    
    updateDraftMessageOriginal(text);
  }, [isSending, updateDraftMessageOriginal]);

  const [uploadFilesMutation] = useUploadFilesMutation();

  // Lookup keys for suggest-response cache/thinking (for comments: root_comment_id + conversation_id UUID)
  const suggestLookup = useSelector(selectSuggestResponseLookupIds);
  const pendingSuggestRequests = useSelector(
    (state: RootState) => state.dashboardUI.pendingSuggestRequests,
  );
  // Get loading state: from draft (user-triggered) or from pending request under any lookup key (e.g. webhook for comments)
  const isGeneratingSuggestions = useMemo(() => {
    if (currentDraft.isGeneratingSuggestions) return true;
    if (!suggestLookup) return false;
    const pending = pendingSuggestRequests[suggestLookup.conversationType];
    return suggestLookup.lookupIds.some((id) => !!pending?.[id]);
  }, [currentDraft.isGeneratingSuggestions, suggestLookup, pendingSuggestRequests]);

  const [generateSuggestions] = useGenerateSuggestionsMutation();
  const [updateSuggestResponseHistory] = useUpdateSuggestResponseHistoryMutation();

  // Settings for suggest response
  const { data: settings } = useGetAgentSettingsQuery();
  const [updateSettings, { isLoading: isUpdatingSettings }] = useUpdateAgentSettingsMutation();
  const { data: allowedModelsData } = useGetModelsQuery();
  
  const filteredModels = useMemo(() => {
    if (!allowedModelsData?.models) return [];
    const supportedModels = ["gpt-5-mini", "gpt-5-nano", "gpt-5", "gpt-5.2"];
    return allowedModelsData.models.filter((model) =>
      supportedModels.includes(model.name)
    );
  }, [allowedModelsData?.models]);

  const [selectedModel, setSelectedModel] = useState<string>("");
  const [allowAutoSuggest, setAllowAutoSuggest] = useState(false);
  const [numSuggestResponse, setNumSuggestResponse] = useState(1);

  // Initialize settings
  useEffect(() => {
    if (settings) {
      setAllowAutoSuggest(settings.allow_auto_suggest);
      setNumSuggestResponse(settings.num_suggest_response);
      const { model, reasoning, verbosity } = settings.settings;
      let modelString = model || "";
      if (reasoning || verbosity) {
        const parts: string[] = [];
        if (reasoning) parts.push(`reasoning: ${reasoning}`);
        if (verbosity) parts.push(`verbosity: ${verbosity}`);
        if (parts.length > 0) {
          modelString = `${model} ${parts.join(", ")}`;
        }
      }
      setSelectedModel(modelString);
    }
  }, [settings]);

  // Handle settings changes
  const handleModelChange = useCallback(async (newModel: string) => {
    setSelectedModel(newModel);
    let model = "";
    let reasoning: string | undefined = undefined;
    let verbosity: string | undefined = undefined;

    if (newModel === "") {
      model = "gpt-5-mini";
      reasoning = "medium";
      verbosity = "low";
    } else {
      const parts = newModel.split(" ");
      model = parts[0];
      const rest = parts.slice(1).join(" ");
      const reasoningMatch = rest.match(/reasoning:\s*(\w+)/);
      const verbosityMatch = rest.match(/verbosity:\s*(\w+)/);
      if (reasoningMatch) reasoning = reasoningMatch[1];
      if (verbosityMatch) verbosity = verbosityMatch[1];
    }

    try {
      await updateSettings({
        settings: { model, reasoning, verbosity },
      }).unwrap();
    } catch (error) {
      console.error("Failed to update settings", error);
    }
  }, [updateSettings]);

  const handleAutoSuggestToggle = useCallback(async () => {
    const newValue = !allowAutoSuggest;
    setAllowAutoSuggest(newValue);
    try {
      // Include current settings to avoid partial update issues
      await updateSettings({ 
        settings: settings?.settings,
        allow_auto_suggest: newValue,
        num_suggest_response: settings?.num_suggest_response,
      }).unwrap();
    } catch (error) {
      console.error("Failed to update auto suggest", error);
      setAllowAutoSuggest(!newValue);
    }
  }, [allowAutoSuggest, updateSettings, settings]);

  const handleNumSuggestChange = useCallback(async (newValue: number) => {
    setNumSuggestResponse(newValue);
    try {
      // Include current settings to avoid partial update issues
      await updateSettings({ 
        settings: settings?.settings,
        allow_auto_suggest: settings?.allow_auto_suggest,
        num_suggest_response: newValue,
      }).unwrap();
    } catch (error) {
      console.error("Failed to update num suggest", error);
      setNumSuggestResponse(numSuggestResponse);
    }
  }, [numSuggestResponse, updateSettings, settings]);

  const { handleSendConversationMessage } = useConversationMessages();

  const { handleReplyToComment, clearCommentForReply, selectedCommentInfo } =
    useCommentActions();

  // Map selectedItemInfo.type to API conversation_type
  const conversationType = useMemo<"messages" | "comments" | undefined>(() => {
    if (selectedItemInfo.type === "conversation") return "messages";
    if (selectedItemInfo.type === "comment") return "comments";
    return undefined;
  }, [selectedItemInfo.type]);

  // Global socket listener handles all events - no need for local listener
  // State is managed in Redux and persists across conversation switches

  // Get suggestions from Redux cache (try all lookup keys so comments match both root_comment_id and conversation_id UUID)
  const suggestionsCache = useSelector(
    (state: RootState) => state.dashboardUI.suggestionsCache,
  );
  const { suggestions, historyId } = useMemo<{ suggestions: SuggestionItem[]; historyId: string | null }>(() => {
    if (!suggestLookup) return { suggestions: [], historyId: null };
    const cache = suggestionsCache[suggestLookup.conversationType];
    for (const id of suggestLookup.lookupIds) {
      const cacheEntry = cache?.[id];
      if (cacheEntry) {
        return {
          suggestions: cacheEntry.suggestions || [],
          historyId: cacheEntry.history_id || null,
        };
      }
    }
    return { suggestions: [], historyId: null };
  }, [suggestionsCache, suggestLookup]);

  // Get thinking state from Redux (legacy - try all lookup keys for comments)
  const suggestResponseThinking = useSelector(
    (state: RootState) => state.dashboardUI.suggestResponseThinking,
  );
  const suggestResponseState = useSelector(
    (state: RootState) => state.dashboardUI.suggestResponseState,
  );
  const { thinkingContent, thinkingStatus, runState } = useMemo<{
    thinkingContent: string;
    thinkingStatus: "idle" | "streaming" | "completed";
    runState: import("@/lib/store/slice/dashboardUISlice").SuggestResponseRunState | null;
  }>(() => {
    if (!suggestLookup)
      return { thinkingContent: "", thinkingStatus: "idle", runState: null };
    const thinking = suggestResponseThinking[suggestLookup.conversationType];
    const runStates = suggestResponseState[suggestLookup.conversationType];
    for (const id of suggestLookup.lookupIds) {
      const runStateEntry = runStates?.[id];
      if (runStateEntry?.run_id) {
        return {
          thinkingContent: "",
          thinkingStatus: "idle" as const,
          runState: runStateEntry,
        };
      }
    }
    for (const id of suggestLookup.lookupIds) {
      const thinkingEntry = thinking?.[id];
      if (thinkingEntry) {
        return {
          thinkingContent: thinkingEntry.content || "",
          thinkingStatus: thinkingEntry.status || "idle",
          runState: null,
        };
      }
    }
    return { thinkingContent: "", thinkingStatus: "idle", runState: null };
  }, [suggestResponseThinking, suggestResponseState, suggestLookup]);

  // Don't clear loading state when conversation changes - let it persist
  // Global socket listener will handle events and update state
  // Only clear timeout when conversation changes
  useEffect(() => {
    // Clear timeout if conversation changes
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    // Don't clear suggestions or loading state - they're managed globally
    // Suggestions will be loaded from cache if available
  }, [selectedItemInfo.id]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);


  // Shared logic to trigger suggest response API (user or auto)
  const triggerSuggestions = useCallback(
    async (triggerType: "user" | "auto", fingerprintForSkipped?: string | null) => {
      if (!selectedItemInfo.id || !conversationType || isGeneratingSuggestions) {
        return;
      }

      try {
        // Only clear cache on user trigger - keep existing suggestions when auto-triggering (e.g. switching tabs)
        if (triggerType === "user") {
          dispatch(clearSuggestionsCache({
            conversationType,
            facebookId: selectedItemInfo.id,
          }));
        }
        dispatch(addPendingSuggestRequest({
          conversationType,
          facebookId: selectedItemInfo.id,
        }));

        const requestPayload: GenerateSuggestionsRequest = {
          conversation_type: conversationType,
          conversation_id: selectedItemInfo.id,
          trigger_type: triggerType,
          ...(currentDraft.text?.trim() ? { hint: currentDraft.text.trim() } : {}),
        };

        const response = await generateSuggestions(requestPayload).unwrap();
        // When skipped, backend may not emit socket events - clear loading state and cache fingerprint
        if (response.skipped && selectedItemInfo.id && conversationType) {
          dispatch(
            clearPendingSuggestRequestByFacebookId({
              conversationType,
              facebookId: selectedItemInfo.id,
            }),
          );
          if (fingerprintForSkipped) {
            dispatch(
              setSkippedSuggestFingerprint({
                conversationType,
                facebookId: selectedItemInfo.id,
                fingerprint: fingerprintForSkipped,
              }),
            );
          }
        }
      } catch (error: unknown) {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        dispatch(
          clearPendingSuggestRequestByFacebookId({
            conversationType,
            facebookId: selectedItemInfo.id,
          }),
        );
        // For auto-trigger, don't show toast on 403 (allow_auto_suggest disabled)
        const is403 =
          error &&
          typeof error === "object" &&
          "status" in error &&
          (error as { status?: number }).status === 403;
        if (triggerType === "user" || !is403) {
          customToast.error(getActionErrorMessage(error, "unknownError"));
        }
      }
    },
    [
      selectedItemInfo.id,
      conversationType,
      currentDraft.text,
      generateSuggestions,
      isGeneratingSuggestions,
      dispatch,
    ],
  );

  const handleGenerateSuggestions = useCallback(() => {
    triggerSuggestions("user");
  }, [triggerSuggestions]);

  // Auto-trigger suggest response when user selects a new conversation and allow_auto_suggest is on
  const previousSelectedIdRef = useRef<string | null>(null);
  const conversationFingerprint = useSelector(selectConversationFingerprint);
  const skippedFingerprints = useSelector(
    (state: RootState) => state.dashboardUI.skippedSuggestFingerprints,
  );
  useEffect(() => {
    const currentId = selectedItemInfo.id;
    if (!currentId) {
      previousSelectedIdRef.current = null;
      return;
    }
    if (
      !conversationType ||
      !settings?.allow_auto_suggest ||
      currentId === previousSelectedIdRef.current
    ) {
      previousSelectedIdRef.current = currentId;
      return;
    }
    // Skip if we have cached skipped with same fingerprint (no content change since last skip)
    const cachedFingerprint = skippedFingerprints[conversationType]?.[currentId];
    if (
      cachedFingerprint &&
      conversationFingerprint &&
      cachedFingerprint === conversationFingerprint
    ) {
      previousSelectedIdRef.current = currentId;
      return;
    }
    previousSelectedIdRef.current = currentId;
    triggerSuggestions("auto", conversationFingerprint ?? undefined);
  }, [
    selectedItemInfo.id,
    conversationType,
    settings?.allow_auto_suggest,
    triggerSuggestions,
    conversationFingerprint,
    skippedFingerprints,
  ]);

  // Handle select suggestion
  const handleSelectSuggestion = useCallback(
    async (suggestion: SuggestionItem, suggestionIndex: number) => {
      // Update history with selected_suggestion_index
      if (historyId) {
        try {
          await updateSuggestResponseHistory({
            history_id: historyId,
            payload: {
              selected_suggestion_index: suggestionIndex,
            },
          }).unwrap();
        } catch (error) {
          console.error("Failed to update suggest response history", error);
          // Continue even if update fails
        }
      }

      // Support both suggest_result nested object and top-level fields
      const suggestResult = suggestion.suggest_result;
      const displayText = suggestResult?.text || suggestion.message;
      const displayImageUrls = suggestResult?.image_urls || suggestion.image_urls;

      // Set message text
      updateDraftMessage(displayText);

      // Handle attachments and reply_to (conversation only)
      if (selectedItemInfo.type === "conversation") {
        // For messages: image_urls and video_url
        const imageUrls = displayImageUrls?.filter(Boolean) || [];
        const videoUrls = suggestion.video_url ? [suggestion.video_url] : [];

        if (imageUrls.length > 0 || videoUrls.length > 0) {
          addDraftAttachments(imageUrls, videoUrls);
        }

        // When suggestion has reply_to_message_id, resolve message preview so chip shows correct content (text/photo/video)
        if (suggestion.reply_to_message_id && onSetReplyingToMessage) {
          const preview = getMessagePreviewById?.(suggestion.reply_to_message_id) ?? null;
          onSetReplyingToMessage({
            id: suggestion.reply_to_message_id,
            text: preview?.text ?? null,
            photo_url: preview?.photo_url ?? null,
            video_url: preview?.video_url ?? null,
          });
        }
      } else if (selectedItemInfo.type === "comment") {
        // For comments: attachment_url (can be image or video)
        if (suggestion.attachment_url) {
          // Determine if it's image or video based on URL extension
          const isVideo = /\.(mp4|webm|ogg|mov)$/i.test(suggestion.attachment_url);
          if (isVideo) {
            addDraftAttachments(undefined, [suggestion.attachment_url]);
          } else {
            addDraftAttachments([suggestion.attachment_url], undefined);
          }
        }
      }

      // Clear suggestions from cache after selection (all lookup keys so comments close too)
      if (suggestLookup) {
        suggestLookup.lookupIds.forEach((id) => {
          dispatch(clearSuggestionsCache({
            conversationType: suggestLookup.conversationType,
            facebookId: id,
          }));
        });
      }
    },
    [
      selectedItemInfo.type,
      suggestLookup,
      historyId,
      updateSuggestResponseHistory,
      updateDraftMessage,
      addDraftAttachments,
      onSetReplyingToMessage,
      getMessagePreviewById,
      dispatch,
    ],
  );

  const handleSend = async () => {
    if (isSending) return;

    if (
      !currentDraft.text.trim() &&
      currentDraft.image_urls.length === 0 &&
      currentDraft.video_urls.length === 0
    )
      return;

    setIsSending(true);

    const draftToSend = { ...currentDraft };
    const textToSend = currentDraft.text;
    
    // Store the text being sent to prevent race condition with rapid typing
    sendingDraftRef.current = textToSend;

    // Clear text and attachments immediately before sending
    // This prevents race condition where user types after clicking send
    if (selectedItemInfo.id) {
      dispatch(updateDraft({ 
        id: selectedItemInfo.id, 
        text: "", 
        image_urls: [], 
        video_urls: [] 
      }));
    }

    try {
      if (selectedItemInfo.type === "conversation") {
        await handleSendConversationMessage(
          draftToSend,
          replyingToMessage?.id ?? undefined,
        );
        onClearReplyingTo?.();
      } else if (selectedItemInfo.type === "comment")
        await handleReplyToComment(draftToSend);

      if (onMessageSent) {
        setTimeout(() => {
          onMessageSent();
        }, 100);
      }
    } catch (error: unknown) {
      const errorMessage = getActionErrorMessage(error, "sendMessage");
      customToast.error(errorMessage);
      // Restore draft on error
      if (selectedItemInfo.id) {
        dispatch(updateDraft({ 
          id: selectedItemInfo.id, 
          text: draftToSend.text,
          image_urls: draftToSend.image_urls,
          video_urls: draftToSend.video_urls
        }));
      }
    } finally {
      setIsSending(false);
      // Clear the sending draft ref after send completes
      sendingDraftRef.current = "";
      
      // Block onChange for 200ms after sending to prevent race conditions
      blockOnChangeUntilRef.current = Date.now() + 200;
      
      // Force clear textarea DOM value to prevent stale values
      // Use setTimeout to ensure this happens after React has updated
      setTimeout(() => {
        if (textareaRef.current && textareaRef.current.value !== "") {
          textareaRef.current.value = "";
        }
      }, 0);
    }
  };

  const handleRemoveAttachment = (
    url: string,
    file_type: "image" | "video",
  ) => {
    removeDraftAttachment(url, file_type);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Tab" && e.shiftKey) {
      e.preventDefault();
      if (selectedItemInfo.id && conversationType && !isGeneratingSuggestions) {
        handleGenerateSuggestions();
      }
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Internal file upload handler (fallback if external handler not provided)
  const handleFileUploadInternal = useCallback(async (files: FileList | null) => {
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

    setInternalIsUploadingFiles(true);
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
      setInternalIsUploadingFiles(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }, [uploadFilesMutation, addDraftAttachments]);

  // Use external handler if provided, otherwise use internal
  const handleFileUpload = useCallback((files: FileList | null) => {
    if (externalHandleFileUpload) {
      externalHandleFileUpload(files);
      // Reset file input when using external handler
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } else {
      handleFileUploadInternal(files);
    }
  }, [externalHandleFileUpload, handleFileUploadInternal]);

  const handleOpenFileModal = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="border-t border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/30">
      {/* Suggestions List - compact on mobile */}
      <SuggestionsList
        suggestions={suggestions}
        historyId={historyId}
        onSelectSuggestion={handleSelectSuggestion}
        onDismiss={() => {
          if (suggestLookup) {
            suggestLookup.lookupIds.forEach((id) => {
              dispatch(clearSuggestionsCache({
                conversationType: suggestLookup.conversationType,
                facebookId: id,
              }));
            });
          }
        }}
        isLoading={isGeneratingSuggestions}
        thinkingContent={thinkingContent}
        thinkingStatus={thinkingStatus}
        runState={runState}
      />

      <div className="p-2 md:p-4">
        {/* Replying to... indicator (comment) */}
      {selectedCommentInfo && selectedItemInfo.type === "comment" && (
        <div className="mb-2 md:mb-3 flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/50 rounded-lg p-1.5 md:p-2">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-blue-600 dark:text-blue-300 font-medium">
              Replying to {selectedCommentInfo.authorName}
            </p>
            <p className="text-xs text-gray-500 dark:text-slate-400 truncate mt-0.5">
              {selectedCommentInfo.message || "(No content)"}
            </p>
          </div>
          <button
            onClick={clearCommentForReply}
            className="ml-2 p-1 text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200 transition-colors flex-shrink-0"
            title="Cancel"
          >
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      )}

        {/* Replying to... indicator (conversation message) */}
      {replyingToMessage && selectedItemInfo.type === "conversation" && (
        <div className="mb-2 md:mb-3 flex items-center justify-between gap-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/50 rounded-lg p-1.5 md:p-2">
          <div className="flex-1 min-w-0 flex items-center gap-2">
            {replyingToMessage.photo_url ? (
              <div className="w-10 h-10 md:w-12 md:h-12 rounded overflow-hidden flex-shrink-0 bg-gray-200 dark:bg-slate-700">
                <Image
                  src={replyingToMessage.photo_url}
                  alt=""
                  width={48}
                  height={48}
                  className="w-full h-full object-cover"
                  unoptimized
                />
              </div>
            ) : replyingToMessage.video_url ? (
              <div className="w-10 h-10 md:w-12 md:h-12 rounded overflow-hidden flex-shrink-0 bg-gray-200 dark:bg-slate-700 flex items-center justify-center">
                <svg className="w-5 h-5 text-gray-500 dark:text-slate-400" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            ) : null}
            <div className="min-w-0">
              <p className="text-xs text-blue-600 dark:text-blue-300 font-medium">
                Replying to message
              </p>
              <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
                {replyingToMessage.text
                  ? replyingToMessage.text
                  : replyingToMessage.photo_url
                    ? "Photo"
                    : replyingToMessage.video_url
                      ? "Video"
                      : "(No text)"}
              </p>
            </div>
          </div>
          <button
            onClick={onClearReplyingTo}
            className="p-1 text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200 transition-colors flex-shrink-0"
            title="Cancel reply"
          >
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      )}

      {/* Combined Input Container */}
      <div className="bg-gray-100 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent">
        {/* Attached Files Preview - at the top */}
        {(currentDraft.image_urls.length > 0 ||
          currentDraft.video_urls.length > 0) && (
          <div className="px-2 md:px-4 pt-1.5 md:pt-2 pb-1.5 md:pb-2 flex flex-wrap gap-1.5 md:gap-2">
            {currentDraft.image_urls.map((url: string, index: number) => (
              <div
                key={`image-${index}`}
                className="relative group w-10 h-10 md:w-12 md:h-12"
              >
                <Image
                  src={url}
                  alt="Attached image"
                  width={48}
                  height={48}
                  className="rounded object-cover w-full h-full"
                  unoptimized
                />
                <button
                  onClick={() => handleRemoveAttachment(url, "image")}
                  className="absolute -top-1 -right-1 p-1 bg-gray-200 dark:bg-slate-700 rounded-full text-gray-500 dark:text-slate-400 hover:text-red-400 hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors"
                  title="Remove"
                >
                  <svg
                    className="w-3 h-3"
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
            ))}

            {currentDraft.video_urls.map((url: string, index: number) => (
              <div
                key={`video-${index}`}
                className="relative group w-10 h-10 md:w-12 md:h-12 bg-gray-200 dark:bg-slate-700 rounded flex items-center justify-center flex-shrink-0"
              >
                <svg
                  className="w-5 h-5 md:w-6 md:h-6 text-gray-500 dark:text-slate-400 flex-shrink-0"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path                     d="M21 3v18H3V3h18m0-2H3c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V3c0-1.1-.9-2-2-2zm-10 10l2.5 3.01L17 10.5l4 5H3l4-5 4 3z" />
                  </svg>
                <button
                  onClick={() => handleRemoveAttachment(url, "video")}
                  className="absolute -top-1 -right-1 p-1 bg-gray-200 dark:bg-slate-700 rounded-full text-gray-500 dark:text-slate-400 hover:text-red-400 hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors"
                  title="Remove"
                >
                  <svg
                    className="w-3 h-3"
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
            ))}
          </div>
        )}

        {/* Textarea in the middle */}
        <div className="px-2 md:px-4 py-1.5 md:py-2">
          <textarea
            ref={textareaRef}
            placeholder={`Reply to ${
              selectedItemInfo.type === "conversation"
                ? "message"
                : "comment"
            }... (or type a hint and click 💡 to suggest)`}
            value={currentDraft.text}
            onChange={(e) => updateDraftMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={2}
            disabled={isGeneratingSuggestions}
            className="w-full bg-transparent text-xs md:text-sm text-gray-900 dark:text-slate-100 placeholder-gray-500 dark:placeholder-slate-400 resize-none focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed min-h-[2.5rem] md:min-h-0"
          />
        </div>

        {/* Buttons row at the bottom - inside container, no clear border */}
        <div className="px-2 md:px-4 pb-1.5 md:pb-2 flex items-center justify-between gap-1.5 md:gap-2 border-t border-gray-200 dark:border-slate-700/50 min-h-0">
          {/* Left side: 4 buttons (Lightbulb + 3 settings) - shrink when space is tight so Send stays visible */}
          <div className="flex items-center gap-1 md:gap-2 min-w-0 overflow-visible">
            {/* Lightbulb Button */}
            <div className="group relative flex-shrink-0">
              <button
                onClick={handleGenerateSuggestions}
                disabled={!selectedItemInfo.id || !conversationType || isGeneratingSuggestions}
                className="h-8 w-8 md:h-9 md:w-9 bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors disabled:bg-gray-300 dark:disabled:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 flex items-center justify-center"
                title="Generate suggest response (Shift + Tab)"
              >
                <Lightbulb className="w-3.5 h-3.5 md:w-4 md:h-4" />
              </button>
              <span className="absolute left-0 bottom-full mb-2 px-2 py-1.5 bg-gray-800 dark:bg-slate-700 border border-gray-600 dark:border-slate-500 text-white text-sm rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-[100] whitespace-nowrap">
                Shift + Tab
              </span>
            </div>

            {/* Settings buttons - only show if models available */}
            {filteredModels.length > 0 && (
              <>
                {/* Model Select Button */}
                <ModelPickerDropdown
                  selectedModel={selectedModel}
                  models={filteredModels}
                  onChange={handleModelChange}
                  isUpdating={isUpdatingSettings}
                />

                {/* Auto-suggest Toggle Button */}
                <button
                  onClick={handleAutoSuggestToggle}
                  disabled={isUpdatingSettings}
                  className={`h-8 w-8 md:h-9 md:w-9 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-50 flex items-center justify-center flex-shrink-0 ${
                    allowAutoSuggest ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-600"
                  }`}
                  title={allowAutoSuggest ? "Auto-suggest: On" : "Auto-suggest: Off"}
                >
                  {allowAutoSuggest ? (
                    <ToggleRight className="w-4 h-4 md:w-5 md:h-5" />
                  ) : (
                    <ToggleLeft className="w-4 h-4 md:w-5 md:h-5" />
                  )}
                </button>

                {/* Number of Suggestions Button */}
                <div className="group relative">
                  <select
                    value={numSuggestResponse}
                    onChange={(e) => handleNumSuggestChange(Number(e.target.value))}
                    disabled={isUpdatingSettings}
                    className="h-8 w-10 md:h-9 md:w-12 bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none cursor-pointer pr-5 md:pr-6 text-center text-[11px] md:text-xs flex-shrink-0"
                    title={`Suggestions: ${numSuggestResponse}`}
                  >
                    {[1, 2, 3].map((num) => (
                      <option key={num} value={num}>
                        {num}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none text-gray-500 dark:text-slate-400" />
                  <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-800 dark:bg-slate-800 text-white dark:text-slate-200 text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                    Suggestions: {numSuggestResponse}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Right side: Image button and Send button - always fully visible */}
          <div className="flex items-center gap-1.5 md:gap-2 flex-shrink-0">
            {/* Attachment Button */}
            <div className="group relative">
              <button
                onClick={handleOpenFileModal}
                disabled={isUploadingFiles}
                className="h-8 w-8 md:h-9 md:w-9 bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed relative flex-shrink-0"
                title={isUploadingFiles ? "Uploading files..." : "Attach files"}
              >
                {isUploadingFiles ? (
                  <div className="animate-spin rounded-full h-3.5 w-3.5 md:h-4 md:w-4 border-b-2 border-gray-300 dark:border-slate-300"></div>
                ) : (
                  <>
                    <ImageIcon className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    {currentDraft.image_urls.length + currentDraft.video_urls.length >
                      0 && (
                      <span className="absolute -top-0.5 -right-0.5 md:-top-1 md:-right-1 bg-blue-600 text-white text-[10px] md:text-xs rounded-full w-4 h-4 md:w-5 md:h-5 flex items-center justify-center">
                        {currentDraft.image_urls.length +
                          currentDraft.video_urls.length}
                      </span>
                    )}
                  </>
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
              />
              <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-800 dark:bg-slate-800 text-white dark:text-slate-200 text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                {isUploadingFiles ? "Uploading files..." : "Attach files"}
              </span>
            </div>

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={
                isSending ||
                (!currentDraft.text.trim() &&
                  currentDraft.image_urls.length === 0 &&
                  currentDraft.video_urls.length === 0)
              }
              className="px-3 py-1.5 md:px-4 md:py-2 bg-blue-600 text-white text-xs md:text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 dark:disabled:bg-slate-600 disabled:text-gray-500 dark:disabled:text-slate-400 disabled:cursor-not-allowed flex items-center justify-center min-w-[56px] md:min-w-[70px] flex-shrink-0"
            >
              <span>{isSending ? "Sending..." : "Send"}</span>
            </button>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
