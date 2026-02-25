"use client";

import { useCallback, useMemo, useRef, useState, useEffect, Fragment } from "react";
import { useSelector } from "react-redux";
import Image from "next/image";
import { Image as ImageIcon, Globe, Square } from "lucide-react";
import { useAgentSocketEmitters, useSocket, useContextInfo, useRefetchContext } from "../../../../lib/socketio/hooks";
import type { RootState } from "../../../../lib/store/store";
import type { AgentRunTimeline } from "../../../../types/store";
import { customToast } from "../../../../lib/utils/toast";
import { ContextUsageIcon } from "./context-usage-icon";
import { ContextJsonModal } from "./context-json-modal";
import { AddContextMenu, type FBRefTag } from "./add-context-menu";
import { InlineRefInput } from "./inline-ref-input";
import { 
  useGetModelsQuery, 
  useGetOpenAIConversationDetailQuery,
  useUpdateConversationSettingsMutation,
  useUploadFilesMutation,
  useGetConversationSettingsQuery,
} from "../../../../lib/store/api";
import { selectSelectedItemInfo } from "../../../../lib/store/selectors/content";
import { handleErrorWithCustomToast } from "../../../../lib/utils/errorHandler";
import { ModelPickerDropdown } from "../conversation-view/model-picker-dropdown";
import { usePendingAskUserQuestion } from "../../../../lib/socketio/hooks/usePendingAskUserQuestion";
import { useAgentQuestionAnswer } from "../../../../lib/socketio/hooks/useAgentQuestionAnswer";
import { useAgentQuestionContext } from "./agent-question-context";
import type { OpenAIMessageStore } from "../../../../types/store";

interface AgentChatReplyInputProps {
  conversationId?: string;
  branchId?: string;
  onRegisterAddRefHandler?: (handler: (ref: FBRefTag) => void) => void;
}

export function AgentChatReplyInput({
  conversationId,
  branchId,
  onRegisterAddRefHandler,
}: AgentChatReplyInputProps) {
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isContextModalOpen, setIsContextModalOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [webSearchEnabled, setWebSearchEnabled] = useState<boolean>(true);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isUploadingFiles, setIsUploadingFiles] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { triggerAgent, stopAgent } = useAgentSocketEmitters();
  const { socket, isConnected } = useSocket();
  const { refetchContext } = useRefetchContext();
  const isSendingRef = useRef(false);
  const selectedItemInfo = useSelector(selectSelectedItemInfo);
  const [uploadFilesMutation] = useUploadFilesMutation();

  // Fetch allowed models
  const { data: allowedModelsData } = useGetModelsQuery();
  
  // Filter out gpt-5.1 (not supported) - only show: gpt-5-mini, gpt-5-nano, gpt-5, gpt-5.2
  const filteredModels = useMemo(() => {
    if (!allowedModelsData?.models) return [];
    const supportedModels = ['gpt-5-mini', 'gpt-5-nano', 'gpt-5', 'gpt-5.2'];
    const filtered = allowedModelsData.models.filter(model => 
      supportedModels.includes(model.name)
    );
    // Debug: log available models from backend
    console.log('Available models from backend:', allowedModelsData.models.map(m => m.name));
    console.log('Filtered models:', filtered.map(m => m.name));
    return filtered;
  }, [allowedModelsData?.models]);
  
  // Fetch conversation detail to get current settings
  const { data: conversationDetail } = useGetOpenAIConversationDetailQuery(
    { conversationId: conversationId! },
    { skip: !conversationId }
  );

  const [updateConversationSettings, { isLoading: isUpdatingSettings }] = 
    useUpdateConversationSettingsMutation();

  // Initialize selectedModel and webSearchEnabled from conversation settings
  useEffect(() => {
    if (conversationDetail?.settings) {
      const { model, reasoning, verbosity, web_search_enabled } = conversationDetail.settings;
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
      setWebSearchEnabled(web_search_enabled ?? true);
    }
  }, [conversationDetail]);

  // Fetch context info using socket
  const { tokens, context: contextJson, isLoading: isContextLoading } = useContextInfo({
    conversationId: conversationId ?? null,
    branchId: branchId ?? null,
    autoFetch: true,
    includeContext: true,
    includeTokens: true,
  });

  // Fetch user conversation settings to get token limit
  const { data: conversationSettings } = useGetConversationSettingsQuery();

  // Calculate effective token limit: context_token_limit * (1 - context_buffer_percent / 100)
  const tokenLimit = useMemo(() => {
    if (!conversationSettings) {
      return 100000; // Default fallback
    }
    const { context_token_limit, context_buffer_percent } = conversationSettings;
    const bufferMultiplier = 1 - (context_buffer_percent / 100);
    return Math.floor(context_token_limit * bufferMultiplier);
  }, [conversationSettings]);

  // Get current agent run status
  const agentRun = useSelector<RootState, AgentRunTimeline | null>((state) => {
    if (!conversationId || !branchId) return null;
    const branchStore =
      state.agentRuns.runsByConversationId[conversationId]?.[branchId];
    if (!branchStore) return null;

    const latestRunId = branchStore.latestRunId;
    if (!latestRunId) return null;

    return branchStore.runsById[latestRunId] ?? null;
  });

  const isAgentRunning = useMemo(() => {
    return agentRun?.status === "running";
  }, [agentRun?.status]);

  // Get messages to check if latest is AskUserQuestion
  const messages = useSelector((state: RootState): OpenAIMessageStore[] => {
    if (!conversationId || !branchId) return [];
    const branchStore =
      state.openaiConversations.messagesByConversationId[conversationId]?.[
        branchId
      ];
    return branchStore?.messages ?? [];
  });

  // Check if latest message is AskUserQuestion tool_call
  const isLatestMessageAskUserQuestion = useMemo(() => {
    if (!messages || messages.length === 0) return false;

    // Sort messages by timestamp (latest first)
    const sortedMessages = [...messages].sort((a, b) => {
      const aTime =
        typeof a.updated_at === "number"
          ? a.updated_at
          : typeof a.created_at === "number"
            ? a.created_at
            : 0;
      const bTime =
        typeof b.updated_at === "number"
          ? b.updated_at
          : typeof b.created_at === "number"
            ? b.created_at
            : 0;
      return bTime - aTime;
    });

    // Check if the latest message is an AskUserQuestion function_call
    const latestMessage = sortedMessages[0];
    if (!latestMessage) return false;

    const messageType =
      latestMessage.agentMetadata?.messageType ??
      (typeof latestMessage.type === "string" ? latestMessage.type : null);

    return (
      messageType === "function_call" &&
      latestMessage.agentMetadata?.functionName === "ask_user_question" &&
      !!latestMessage.call_id
    );
  }, [messages]);

  // Check for pending AskUserQuestion
  const pendingQuestion = usePendingAskUserQuestion(conversationId, branchId);
  const { sendAnswer } = useAgentQuestionAnswer();
  const { getAnswers, questionState, clearQuestionState } = useAgentQuestionContext();
  
  // Track previous pendingQuestion to detect when it actually disappears (not just initial null)
  const prevPendingQuestionRef = useRef<typeof pendingQuestion>(null);
  
  // Clear question state when pending question disappears (answered)
  // Only clear if we had a pendingQuestion before and now it's gone
  // This prevents clearing during initial load when pendingQuestion is null
  useEffect(() => {
    const hadPendingQuestion = prevPendingQuestionRef.current !== null;
    const hasPendingQuestion = pendingQuestion !== null;
    
    // Only clear if we transitioned from having a question to not having one
    if (hadPendingQuestion && !hasPendingQuestion && questionState) {
      clearQuestionState();
    }
    
    // Update ref for next render
    prevPendingQuestionRef.current = pendingQuestion;
  }, [pendingQuestion, questionState, clearQuestionState]);

  const isSendDisabled = useMemo(() => {
    const hasContent = message.trim() || imageUrls.length > 0;
    return !hasContent || !conversationId || !isConnected || isSending || isStopping;
  }, [message, imageUrls.length, conversationId, isConnected, isSending, isStopping]);

  const handleSend = useCallback(async () => {
    const trimmedMessage = message.trim();

    // Don't send if agent is running - user should use Stop button instead
    if (isAgentRunning) {
      return;
    }

    // Allow sending if there's a message OR images
    if (!trimmedMessage && imageUrls.length === 0) return;
    if (isSendingRef.current) return;

    if (!conversationId) {
      customToast.error("Select a conversation before triggering the agent.");
      return;
    }

    if (!isConnected) {
      customToast.error("Socket disconnected. Please wait for reconnection.");
      return;
    }

    try {
      isSendingRef.current = true;
      setIsSending(true);

      // If latest message is AskUserQuestion, send agent_question_answer instead of agent_trigger
      // Check both: isLatestMessageAskUserQuestion (for latest message check) and pendingQuestion (for data)
      if (isLatestMessageAskUserQuestion && pendingQuestion && pendingQuestion.messageId && pendingQuestion.callId) {
        // Get current selections from QuestionAnswerBlock state (if any)
        const currentSelections = questionState?.selections ?? new Map();
        const currentCustomTexts = questionState?.customTexts ?? new Map();
        
        // Check if there are any selections at all
        const hasAnySelections = currentSelections.size > 0;
        
        // Build selections map with custom texts for "OTHER" options
        // Only process if there are actual selections
        const selectionsWithCustomText = hasAnySelections ? new Map(currentSelections) : new Map();
        
        if (hasAnySelections) {
          pendingQuestion.questionData.questions.forEach((question, index) => {
            const selection = currentSelections.get(index);
            if (selection === "OTHER") {
              const customText = currentCustomTexts.get(index);
              if (customText && customText.trim().length > 0) {
                // Replace "OTHER" with actual custom text
                selectionsWithCustomText.set(index, customText.trim());
              }
            }
          });
        }
        
        // Build active_tab from selectedItemInfo
        let activeTab: { type: "conv_messages" | "conv_comments"; id: string } | undefined;
        if (selectedItemInfo?.id && selectedItemInfo?.type) {
          activeTab = {
            type: selectedItemInfo.type === "conversation" ? "conv_messages" : "conv_comments",
            id: selectedItemInfo.id,
          };
        }

        // Send answer with current answers (empty dict if no selections) + text from reply input + active_tab
        sendAnswer(
          conversationId,
          pendingQuestion.messageId,
          pendingQuestion.callId,
          pendingQuestion.questionData,
          selectionsWithCustomText, // Will be empty Map if no selections, resulting in empty answers dict
          trimmedMessage || undefined, // Text from reply input
          activeTab, // Active tab information
          imageUrls.length > 0 ? imageUrls : undefined, // Image URLs if any
        );
        setMessage("");
        setImageUrls([]);
        
        // Refetch context after sending answer
        if (branchId) {
          refetchContext(conversationId, branchId);
        }
        return;
      }

      // Build active_tab from selectedItemInfo
      let activeTab: { type: "conv_messages" | "conv_comments"; id: string } | undefined;
      if (selectedItemInfo?.id && selectedItemInfo?.type) {
        activeTab = {
          type: selectedItemInfo.type === "conversation" ? "conv_messages" : "conv_comments",
          id: selectedItemInfo.id,
        };
      }

      // Message already contains fb_ref tags inline
      // Use empty string if no message but images are present
      triggerAgent({
        conversation_id: conversationId,
        new_human_mes: trimmedMessage || "",
        active_tab: activeTab,
        image_urls: imageUrls.length > 0 ? imageUrls : undefined,
      });
      setMessage("");
      setImageUrls([]);

      // Refetch context after triggering agent
      if (branchId) {
        refetchContext(conversationId, branchId);
      }
    } catch (error) {
      console.error("Failed to emit agent trigger", error);
      customToast.error("Unable to trigger agent. Please try again.");
    } finally {
      isSendingRef.current = false;
      setIsSending(false);
    }
  }, [conversationId, branchId, isConnected, message, imageUrls, triggerAgent, refetchContext, selectedItemInfo, isAgentRunning, pendingQuestion, sendAnswer, questionState, isLatestMessageAskUserQuestion]);

  const handleStop = useCallback(async () => {
    if (!conversationId || !agentRun?.agentResponseId || isStopping) {
      return;
    }

    if (!isConnected) {
      customToast.error("Socket disconnected. Please wait for reconnection.");
      return;
    }

    try {
      setIsStopping(true);
      stopAgent({
        conversation_id: conversationId,
        agent_response_id: agentRun.agentResponseId,
      });
    } catch (error) {
      console.error("Failed to emit agent stop", error);
      customToast.error("Unable to stop agent. Please try again.");
      setIsStopping(false);
    }
  }, [conversationId, agentRun?.agentResponseId, isConnected, isStopping, stopAgent]);

  // Listen for agent.stop.acknowledged event
  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleStopAcknowledged = () => {
      // Agent stop was acknowledged, keep isStopping true until agent.run.stopped
      customToast.success("Stop signal sent. Agent will stop at next checkpoint.");
    };

    socket.on("agent.stop.acknowledged", handleStopAcknowledged);

    return () => {
      socket.off("agent.stop.acknowledged", handleStopAcknowledged);
    };
  }, [socket]);

  // Reset isStopping when agent run completes or stops
  useEffect(() => {
    if (agentRun?.status !== "running" && isStopping) {
      setIsStopping(false);
    }
  }, [agentRun?.status, isStopping, agentRun]);

  const handleAddRef = useCallback((ref: FBRefTag) => {
    // Insert ref tag into message at current position (or end if no position)
    const tag = `<fb_ref type="${ref.type}" id="${ref.id}" />`;
    
    // Use functional update to ensure we always work with the latest state
    setMessage((currentText) => {
      // If message is empty or ends with space, just append
      if (!currentText || currentText.endsWith(' ')) {
        return currentText + tag + ' ';
      }
      
      // Otherwise, add space before and after
      return currentText + ' ' + tag + ' ';
    });
  }, []);

  // Register handleAddRef with parent for drag and drop
  useEffect(() => {
    if (onRegisterAddRefHandler) {
      onRegisterAddRefHandler(handleAddRef);
    }
  }, [handleAddRef, onRegisterAddRefHandler]);

  // Handle model change - update settings immediately
  const handleModelChange = useCallback(async (newModel: string) => {
    setSelectedModel(newModel);
    
    if (!conversationId) return;
    
    // If empty string, use default settings
    if (newModel === "") {
      try {
        await updateConversationSettings({
          conversationId,
          payload: {
            settings: "gpt-5-mini reasoning: medium, verbosity: low",
          },
        }).unwrap();
      } catch (error) {
        console.error("Failed to update conversation settings to default", error);
        customToast.error("Failed to update default configuration.");
      }
      return;
    }
    
    // Update with selected model settings
    try {
      await updateConversationSettings({
        conversationId,
        payload: {
          settings: newModel,
        },
      }).unwrap();
      customToast.success("Model configuration updated.");
    } catch (error) {
      console.error("Failed to update conversation settings", error);
      customToast.error("Failed to update model configuration. Please try again.");
      // Revert to previous value on error
      if (conversationDetail?.settings) {
        const { model, reasoning, verbosity } = conversationDetail.settings;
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
    }
  }, [conversationId, updateConversationSettings, conversationDetail]);

  // Handle file upload
  const handleFileUpload = useCallback(async (files: FileList | null) => {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/9a79d69a-c734-4894-a3f8-c63a7de34657',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'agent-chat-reply-input.tsx:handleFileUpload:entry',message:'handleFileUpload called',data:{filesLength:files?.length ?? 0},timestamp:Date.now(),hypothesisId:'H4'})}).catch(()=>{});
    // #endregion
    if (!files || files.length === 0) return;
    
    // Validate files - only images for agent chat
    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type.startsWith("image/")) {
        validFiles.push(file);
      }
    }

    if (validFiles.length === 0) {
      customToast.error("Please select valid image files");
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
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/9a79d69a-c734-4894-a3f8-c63a7de34657',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'agent-chat-reply-input.tsx:handleFileUpload:beforeMutation',message:'before uploadFilesMutation',data:{validFilesCount:validFiles.length,purpose:'agent'},timestamp:Date.now(),hypothesisId:'H3'})}).catch(()=>{});
      // #endregion
      // Use purpose='agent' for agent-attached images (7 days retention)
      const response = await uploadFilesMutation({ formData, purpose: 'agent' }).unwrap();
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/9a79d69a-c734-4894-a3f8-c63a7de34657',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'agent-chat-reply-input.tsx:handleFileUpload:unwrapSuccess',message:'unwrap success',data:{hasResults:Array.isArray(response?.results),resultsLength:response?.results?.length},timestamp:Date.now(),hypothesisId:'H5'})}).catch(()=>{});
      // #endregion
      // Extract image URLs from successful uploads
      const uploadedImageUrls: string[] = [];
      
      response.results.forEach((result) => {
        if (result.success && result.url && result.file_type === "image") {
          uploadedImageUrls.push(result.url);
        }
      });

      if (uploadedImageUrls.length > 0) {
        setImageUrls((prev) => [...prev, ...uploadedImageUrls]);
        customToast.success(`Successfully uploaded ${uploadedImageUrls.length} image(s)`);
      } else {
        customToast.error("No files were uploaded successfully");
      }
    } catch (error) {
      // #region agent log
      const err = error as Record<string, unknown>;
      fetch('http://127.0.0.1:7243/ingest/9a79d69a-c734-4894-a3f8-c63a7de34657',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'agent-chat-reply-input.tsx:handleFileUpload:catch',message:'upload catch',data:{name:(error as Error)?.constructor?.name,keys:error&&typeof error==='object'?Object.keys(error):[],status:err?.status,hasData:!!err?.data,dataType:err?.data!=null?typeof err?.data:null,message:(error as Error)?.message,stringified:JSON.stringify(error)},timestamp:Date.now(),hypothesisId:'H1'})}).catch(()=>{});
      // #endregion
      console.error("Upload failed:", error);
      // FETCH_ERROR = request never reached server (CORS, wrong URL, or network)
      if (err?.status === "FETCH_ERROR") {
        customToast.error(
          "Cannot connect to upload server. Check that the API URL is correct and that CORS allows this origin."
        );
      } else {
        handleErrorWithCustomToast(error, "uploadFile");
      }
    } finally {
      setIsUploadingFiles(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }, [uploadFilesMutation]);

  const handleOpenFileModal = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleRemoveImage = useCallback((url: string) => {
    setImageUrls((prev) => prev.filter((u) => u !== url));
  }, []);

  // Handle web search toggle
  const handleWebSearchToggle = useCallback(async () => {
    const newValue = !webSearchEnabled;
    setWebSearchEnabled(newValue);
    
    if (!conversationId) return;
    
    try {
      // Must include all current settings, especially model (required)
      const currentSettings = conversationDetail?.settings;
      await updateConversationSettings({
        conversationId,
        payload: {
          model: currentSettings?.model || "gpt-5-mini",
          reasoning: currentSettings?.reasoning || "medium",
          verbosity: currentSettings?.verbosity || "low",
          web_search_enabled: newValue,
        },
      }).unwrap();
      customToast.success(
        newValue ? "Web Search enabled." : "Web Search disabled."
      );
    } catch (error) {
      console.error("Failed to update web search setting", error);
      customToast.error("Failed to update Web Search settings. Please try again.");
      // Revert on error
      setWebSearchEnabled(!newValue);
    }
  }, [conversationId, webSearchEnabled, updateConversationSettings, conversationDetail]);

  return (
    <>
      <div className="flex-shrink-0 border-t border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/30">
        <div className="p-2 md:p-4">
          {/* Combined Input Container */}
          <div className="bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent">
            {/* Attached Images Preview - at the top */}
            {imageUrls.length > 0 && (
              <div className="px-2 md:px-4 pt-1.5 pb-1.5 md:pt-2 md:pb-2 flex flex-wrap gap-1.5 md:gap-2">
                {imageUrls.map((url, index) => (
                  <div
                    key={`image-${index}`}
                    className="relative group w-9 h-9 md:w-12 md:h-12"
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
                      onClick={() => handleRemoveImage(url)}
                      className="absolute -top-1 -right-1 p-1 bg-gray-200 dark:bg-slate-700 rounded-full text-gray-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors"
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

            {/* Input box in the middle */}
            <div className="px-2 md:px-4 py-1.5 md:py-2">
              <InlineRefInput
                value={message}
                onChange={setMessage}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    // If agent is running, don't send - user should use Stop button
                    if (isAgentRunning) {
                      event.preventDefault();
                      return;
                    }
                    event.preventDefault();
                    void handleSend();
                  }
                }}
                placeholder={
                  conversationId
                    ? "Type a message for the agent..."
                    : "Select a conversation to start"
                }
                disabled={!conversationId || isSending}
                className="w-full bg-transparent text-xs md:text-sm text-gray-900 dark:text-slate-100 placeholder-gray-500 dark:placeholder-slate-400 resize-none focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed min-h-[2rem] md:min-h-0"
                onInsertRef={handleAddRef}
              />
            </div>

            {/* Buttons row - left group shrinks so Send always has space */}
            {conversationId && (
              <div className="px-2 md:px-4 pb-1.5 md:pb-2 flex items-center justify-between gap-1 md:gap-2 border-t border-gray-200 dark:border-slate-700/50 min-h-0">
                {/* Left: model + icons, can shrink */}
                <div className="flex items-center gap-1 md:gap-2 min-w-0 overflow-hidden flex-shrink">
                  {filteredModels.length > 0 && (
                    <ModelPickerDropdown
                      selectedModel={selectedModel}
                      models={filteredModels}
                      onChange={handleModelChange}
                      isUpdating={isSending || isUpdatingSettings}
                      mode="full"
                    />
                  )}
                  <button
                    onClick={handleWebSearchToggle}
                    disabled={isUpdatingSettings}
                    className="h-8 w-8 md:h-9 md:w-9 bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 flex items-center justify-center flex-shrink-0"
                    title={webSearchEnabled ? "Disable web search" : "Enable web search"}
                  >
                    <Globe
                      className={`w-3.5 h-3.5 md:w-4 md:h-4 transition-colors ${
                        webSearchEnabled ? "text-blue-500" : "text-slate-400"
                      }`}
                    />
                  </button>
                  {branchId && (
                    <ContextUsageIcon
                      tokenUsed={tokens}
                      tokenLimit={tokenLimit}
                      onClick={() => setIsContextModalOpen(true)}
                    />
                  )}
                  <div className="relative flex-shrink-0">
                    <AddContextMenu onSelectRef={handleAddRef} selectedRefs={[]} />
                  </div>
                </div>

                {/* Right: Attach + Send, always has space */}
                <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
                  <button
                    onClick={handleOpenFileModal}
                    disabled={isUploadingFiles || !conversationId}
                    className="h-8 w-8 md:h-9 md:w-9 bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed relative flex-shrink-0"
                    title={isUploadingFiles ? "Uploading files..." : "Attach images"}
                  >
                    {isUploadingFiles ? (
                      <div className="animate-spin rounded-full h-3.5 w-3.5 md:h-4 md:w-4 border-b-2 border-slate-300"></div>
                    ) : (
                      <>
                        <ImageIcon className="w-3.5 h-3.5 md:w-4 md:h-4" />
                        {imageUrls.length > 0 && (
                          <span className="absolute -top-0.5 -right-0.5 md:-top-1 md:-right-1 bg-blue-600 text-white text-[10px] md:text-xs rounded-full w-4 h-4 md:w-5 md:h-5 flex items-center justify-center">
                            {imageUrls.length}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e.target.files)}
                    className="hidden"
                  />
                  {isAgentRunning ? (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleStop();
                      }}
                      disabled={isStopping || !isConnected}
                      className="h-8 w-8 md:h-9 md:w-9 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:bg-gray-300 dark:disabled:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-50 flex items-center justify-center flex-shrink-0"
                      title={isStopping ? "Stopping..." : "Stop agent"}
                    >
                      <Square className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleSend();
                      }}
                      disabled={isSendDisabled}
                      className="px-3 py-1.5 md:px-4 md:py-2 bg-blue-600 text-white text-xs md:text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 dark:disabled:bg-slate-600 disabled:text-gray-500 dark:disabled:text-slate-400 disabled:cursor-not-allowed flex items-center justify-center min-w-[52px] md:min-w-[70px] flex-shrink-0"
                    >
                      <span>{isSending ? "Sending..." : "Send"}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Status Row */}
        <div className="px-2 md:px-4 py-1.5 md:py-2 border-t border-gray-200 dark:border-slate-800/50 flex items-center justify-between text-[11px] md:text-xs">
          <div className="flex items-center gap-4">
            {isSending && (
              <div className="flex items-center gap-1.5 text-blue-400">
                <svg
                  className="animate-spin h-3 w-3"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  ></path>
                </svg>
                <span>Sending...</span>
              </div>
            )}
            {isStopping && (
              <div className="flex items-center gap-1.5 text-red-400">
                <svg
                  className="animate-spin h-3 w-3"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  ></path>
                </svg>
                <span>Stopping...</span>
              </div>
            )}
          </div>
          {!conversationId && (
            <span className="text-gray-600 dark:text-slate-500">Select a conversation to start</span>
          )}
        </div>
      </div>

      {/* Context JSON Modal */}
      <ContextJsonModal
        isOpen={isContextModalOpen}
        onClose={() => setIsContextModalOpen(false)}
        contextJson={contextJson}
        isLoading={isContextLoading}
      />
    </>
  );
}

