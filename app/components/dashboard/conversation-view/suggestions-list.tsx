"use client";

import React, { useState } from "react";
import { ThumbsUp, ThumbsDown, X, Sparkles } from "lucide-react";
import type { SuggestionItem } from "@/types/api/suggest-response.api";
import { useUpdateSuggestResponseHistoryMutation } from "@/lib/store/api";
import { SuggestResponseThinkingBlock } from "./suggest-response-thinking-block";
import { SuggestResponseRunDisplay } from "./suggest-response-run-display";
import type { SuggestResponseRunState } from "@/lib/store/slice/dashboardUISlice";

interface SuggestionsListProps {
  suggestions: SuggestionItem[];
  historyId: string | null;
  onSelectSuggestion: (suggestion: SuggestionItem, index: number) => void;
  onDismiss?: () => void;
  isLoading?: boolean;
  thinkingContent?: string;
  thinkingStatus?: "idle" | "streaming" | "completed";
  runState?: SuggestResponseRunState | null;
}

export function SuggestionsList({
  suggestions,
  historyId,
  onSelectSuggestion,
  onDismiss,
  isLoading = false,
  thinkingContent = "",
  thinkingStatus = "idle",
  runState = null,
}: SuggestionsListProps) {
  const [updateSuggestResponseHistory] = useUpdateSuggestResponseHistoryMutation();
  const [currentReaction, setCurrentReaction] = useState<"like" | "dislike" | null>(null);
  const [isUpdatingReaction, setIsUpdatingReaction] = useState(false);

  const handleReaction = async (reaction: "like" | "dislike") => {
    if (!historyId || isUpdatingReaction) return;

    const newReaction = currentReaction === reaction ? null : reaction;
    
    setIsUpdatingReaction(true);
    try {
      await updateSuggestResponseHistory({
        history_id: historyId,
        payload: {
          reaction: newReaction,
        },
      }).unwrap();
      setCurrentReaction(newReaction);
    } catch (error) {
      console.error("Failed to update reaction", error);
    } finally {
      setIsUpdatingReaction(false);
    }
  };
  const showRunDisplay = runState?.run_id && (runState.iterations.length > 0 || runState.error);
  const showThinking = !showRunDisplay && thinkingContent && thinkingContent.trim().length > 0;
  const showGenerating = isLoading && !showRunDisplay && !showThinking;
  const hasSuggestions = suggestions.length > 0;

  if (showGenerating && !showRunDisplay && !showThinking && !hasSuggestions) {
    return (
      <div className="px-3 md:px-4 py-2 bg-gray-100 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-800">
        <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-slate-400">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
          <span>Generating suggestions...</span>
        </div>
      </div>
    );
  }

  if (!showRunDisplay && !showThinking && !hasSuggestions) {
    return null;
  }

  return (
    <div className="px-3 md:px-4 py-2 bg-gray-100 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-800">
      <div className="space-y-2">
        {/* Header bar: always visible with label, reaction, and dismiss */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="font-medium">AI Suggestions</span>
          </div>
          <div className="flex items-center gap-0.5">
            {historyId && (
              <>
                <button
                  onClick={() => handleReaction("like")}
                  disabled={isUpdatingReaction}
                  className={`p-1 transition-colors rounded ${
                    currentReaction === "like"
                      ? "text-blue-400 bg-blue-400/20"
                      : "text-gray-500 dark:text-slate-500 hover:text-blue-500 dark:hover:text-blue-400"
                  } disabled:opacity-50`}
                  title="Like"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleReaction("dislike")}
                  disabled={isUpdatingReaction}
                  className={`p-1 transition-colors rounded ${
                    currentReaction === "dislike"
                      ? "text-red-400 bg-red-400/20"
                      : "text-gray-500 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400"
                  } disabled:opacity-50`}
                  title="Dislike"
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="p-1 text-gray-500 dark:text-slate-500 hover:text-gray-800 dark:hover:text-slate-200 transition-colors rounded ml-1"
                title="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Multi-iteration run display (reasoning + tool calls) */}
        {showRunDisplay && <SuggestResponseRunDisplay runState={runState!} />}
        {/* Legacy thinking block */}
        {showThinking && (
          <SuggestResponseThinkingBlock
            content={thinkingContent}
            status={thinkingStatus}
            defaultCollapsed={true}
          />
        )}
        
        {/* Generating indicator */}
        {isLoading && (
          <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-slate-400">
            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-400"></div>
            <span>Generating suggestions...</span>
          </div>
        )}
        
        {/* Suggestion cards */}
        {hasSuggestions && (
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion, index) => {
              const suggestResult = suggestion.suggest_result;
              const displayText = suggestResult?.text || suggestion.message;
              const displayImageUrls = suggestResult?.image_urls || suggestion.image_urls;
              
              const hasImages = displayImageUrls && displayImageUrls.length > 0;
              const hasVideo = !!suggestion.video_url;
              const hasAttachment = !!suggestion.attachment_url;
              
              return (
                <button
                  key={index}
                  onClick={() => onSelectSuggestion(suggestion, index)}
                  className="text-left bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-800 dark:text-slate-200 rounded-lg transition-colors border border-gray-300 dark:border-slate-600 hover:border-gray-400 dark:hover:border-slate-500 max-w-full overflow-hidden"
                  title={displayText}
                >
                  {/* Images preview */}
                  {hasImages && (
                    <div className="flex gap-1 p-2 pb-1">
                      {displayImageUrls!.slice(0, 3).map((imageUrl, imgIndex) => (
                        <div
                          key={imgIndex}
                          className="relative flex-shrink-0 w-12 h-12 md:w-16 md:h-16 rounded overflow-hidden bg-gray-300 dark:bg-slate-800"
                        >
                          <img
                            src={imageUrl}
                            alt={`Preview ${imgIndex + 1}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                            }}
                          />
                        </div>
                      ))}
                      {displayImageUrls!.length > 3 && (
                        <div className="flex-shrink-0 w-12 h-12 md:w-16 md:h-16 rounded bg-gray-300 dark:bg-slate-800 flex items-center justify-center text-xs text-gray-500 dark:text-slate-400">
                          +{displayImageUrls!.length - 3}
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Video indicator */}
                  {hasVideo && !hasImages && (
                    <div className="p-2 pb-1">
                      <div className="w-12 h-12 md:w-16 md:h-16 rounded bg-gray-300 dark:bg-slate-800 flex items-center justify-center">
                        <svg
                          className="w-6 h-6 text-gray-500 dark:text-slate-400"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </div>
                    </div>
                  )}
                  
                  {/* Attachment indicator */}
                  {hasAttachment && !hasImages && !hasVideo && (
                    <div className="p-2 pb-1">
                      <div className="w-12 h-12 md:w-16 md:h-16 rounded bg-gray-300 dark:bg-slate-800 flex items-center justify-center">
                        <svg
                          className="w-6 h-6 text-gray-500 dark:text-slate-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                          />
                        </svg>
                      </div>
                    </div>
                  )}
                  
                  {/* Message text */}
                  <div className="px-3 pb-2">
                    <span className="line-clamp-2 text-xs md:text-sm break-words block">
                      {displayText}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
