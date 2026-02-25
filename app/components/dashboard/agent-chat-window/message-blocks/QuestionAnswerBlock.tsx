"use client";

import { useEffect, useCallback, useMemo, useState, useRef } from "react";
import { useSelector } from "react-redux";
import type { AskUserQuestionInput } from "@/lib/socketio/types/askUserQuestion";
import { useAgentQuestionAnswer } from "@/lib/socketio/hooks/useAgentQuestionAnswer";
import { useAgentQuestionContext } from "../agent-question-context";
import { selectSelectedItemInfo } from "@/lib/store/selectors/content";
import type { RootState } from "@/lib/store/store";

interface UserSelection {
  question_index: number;
  question: string;
  header: string;
  selected: {
    label: string;
    description: string;
    is_custom: boolean;
  } | Array<{
    label: string;
    description: string;
    is_custom: boolean;
  }>;
}

interface QuestionAnswerBlockProps {
  questionData: AskUserQuestionInput;
  conversationId: string;
  callId: string;
  messageId: string;
  timestamp?: string;
  onAnswerSubmitted?: () => void;
  userSelections?: UserSelection[] | null; // User selections from tool_results metadata, null if no result yet
}

export function QuestionAnswerBlock({
  questionData,
  conversationId,
  callId,
  messageId,
  onAnswerSubmitted,
  userSelections,
}: QuestionAnswerBlockProps) {
  const { sendAnswer } = useAgentQuestionAnswer();
  const {
    questionState,
    setQuestionState,
  } = useAgentQuestionContext();
  const selectedItemInfo = useSelector((state: RootState) => selectSelectedItemInfo(state));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hasResult = userSelections !== null && userSelections !== undefined;
  const hasAnswers = hasResult && userSelections.length > 0;
  const questionsSkipped = hasResult && !hasAnswers;

  // Track if we've initialized from userSelections to avoid re-initializing
  const initializedFromResultRef = useRef<string | null>(null);
  const userSelectionsKey = userSelections ? JSON.stringify(userSelections) : null;

  // Initialize state when component mounts or when userSelections changes
  useEffect(() => {
    // If we have userSelections, parse and set them
    if (hasResult && userSelections) {
      // Only initialize once per userSelections value
      if (initializedFromResultRef.current === userSelectionsKey) {
        return;
      }

      if (hasAnswers) {
        const newSelections = new Map<number, string | string[]>();
        const newCustomTexts = new Map<number, string>();

        userSelections.forEach((selection) => {
          const questionIndex = selection.question_index;
          const selected = selection.selected;

          if (Array.isArray(selected)) {
            // Multi-select: array of selected options
            const labels = selected.map(opt => opt.label);
            if (labels.length > 0) {
              newSelections.set(questionIndex, labels);
            }
            // Check for custom text in multi-select (unlikely but handle it)
            selected.forEach(opt => {
              if (opt.is_custom && opt.label) {
                newCustomTexts.set(questionIndex, opt.label);
              }
            });
          } else {
            // Single-select: single selected option
            if (selected.is_custom) {
              // Custom text input
              newSelections.set(questionIndex, "OTHER");
              if (selected.label) {
                newCustomTexts.set(questionIndex, selected.label);
              }
            } else {
              // Regular option
              newSelections.set(questionIndex, selected.label);
            }
          }
        });

        setQuestionState({
          selections: newSelections,
          customTexts: newCustomTexts,
        });
        initializedFromResultRef.current = userSelectionsKey;
      } else {
        // Questions skipped - set empty state
        setQuestionState({
          selections: new Map(),
          customTexts: new Map(),
        });
        initializedFromResultRef.current = userSelectionsKey;
      }
    } else if (!questionState && !hasResult) {
      // Only initialize empty state if no result yet (pending question)
      setQuestionState({
        selections: new Map(),
        customTexts: new Map(),
      });
    }
  }, [userSelections, hasResult, hasAnswers, setQuestionState, userSelectionsKey, questionState]);

  // Don't create new Map instances - use directly from state to avoid stale closures
  
  const canSubmit = useMemo(() => {
    if (!questionState || !questionState.selections) return false;
    
    // Check if at least one question has an answer
    for (let index = 0; index < questionData.questions.length; index++) {
      const selection = questionState.selections.get(index);
      const question = questionData.questions[index];

      if (question.multiSelect && Array.isArray(selection) && selection.length > 0) {
        return true;
      } else if (typeof selection === "string") {
        if (selection === "OTHER") {
          const customText = questionState.customTexts.get(index);
          if (customText && customText.trim().length > 0) {
            return true;
          }
        } else if (selection.length > 0) {
          return true;
        }
      }
    }

    return false;
  }, [questionData, questionState]);

  const handleOptionClick = useCallback(
    (questionIndex: number, optionLabel: string, multiSelect: boolean) => {
      setQuestionState((prev) => {
        // Initialize if not exists
        if (!prev) {
          if (multiSelect) {
            return {
              selections: new Map([[questionIndex, [optionLabel]]]),
              customTexts: new Map(),
            };
          } else {
            return {
              selections: new Map([[questionIndex, optionLabel]]),
              customTexts: new Map(),
            };
          }
        }

        const current = prev.selections.get(questionIndex);
        const newSelections = new Map(prev.selections);
        const newCustomTexts = new Map(prev.customTexts);

        if (multiSelect) {
          if (Array.isArray(current)) {
            if (current.includes(optionLabel)) {
              const filtered = current.filter((l) => l !== optionLabel);
              if (filtered.length === 0) {
                newSelections.delete(questionIndex);
              } else {
                newSelections.set(questionIndex, filtered);
              }
            } else {
              newSelections.set(questionIndex, [...current, optionLabel]);
            }
          } else {
            newSelections.set(questionIndex, [optionLabel]);
          }
        } else {
          // Single-select: allow deselect by clicking the same option again
          if (current === optionLabel) {
            // Deselect: remove the selection
            newSelections.delete(questionIndex);
            // Also clear custom text if any
            newCustomTexts.delete(questionIndex);
          } else {
            // Select new option
            newSelections.set(questionIndex, optionLabel);
            // Clear custom text when selecting a regular option
            newCustomTexts.delete(questionIndex);
          }
        }

        return {
          selections: newSelections,
          customTexts: newCustomTexts,
        };
      });
    },
    [setQuestionState],
  );

  const handleOtherClick = useCallback(
    (questionIndex: number) => {
      setQuestionState((prev) => {
        if (!prev) {
          return {
            selections: new Map([[questionIndex, "OTHER"]]),
            customTexts: new Map(),
          };
        }
        const newSelections = new Map(prev.selections);
        const newCustomTexts = new Map(prev.customTexts);
        const current = newSelections.get(questionIndex);
        
        // Allow deselect by clicking "OTHER" again if it's already selected
        if (current === "OTHER") {
          newSelections.delete(questionIndex);
          newCustomTexts.delete(questionIndex);
        } else {
          newSelections.set(questionIndex, "OTHER");
        }
        
        return {
          ...prev,
          selections: newSelections,
          customTexts: newCustomTexts,
        };
      });
    },
    [setQuestionState],
  );

  const handleCustomTextChange = useCallback(
    (questionIndex: number, value: string) => {
      setQuestionState((prev) => {
        if (!prev) {
          return {
            selections: new Map([[questionIndex, "OTHER"]]),
            customTexts: new Map([[questionIndex, value]]),
          };
        }
        const newCustomTexts = new Map(prev.customTexts);
        if (value) {
          newCustomTexts.set(questionIndex, value);
        } else {
          newCustomTexts.delete(questionIndex);
        }
        return {
          ...prev,
          customTexts: newCustomTexts,
        };
      });
    },
    [setQuestionState],
  );

  // Helper functions to check selection state - read directly from questionState
  const isSelected = useCallback(
    (questionIndex: number, optionLabel: string): boolean => {
      if (!questionState?.selections) return false;
      const selection = questionState.selections.get(questionIndex);
      if (Array.isArray(selection)) {
        return selection.includes(optionLabel);
      }
      return selection === optionLabel;
    },
    [questionState],
  );

  const isOtherSelected = useCallback(
    (questionIndex: number): boolean => {
      if (!questionState?.selections) return false;
      return questionState.selections.get(questionIndex) === "OTHER";
    },
    [questionState],
  );

  const handleSubmit = useCallback(() => {
    if (!messageId || !callId) {
      console.error("No message_id or call_id available");
      return;
    }

    if (isSubmitting || !canSubmit || !questionState) return;

    // Build selections map with custom texts for "OTHER" options
    const selectionsWithCustomText = new Map(questionState.selections);
    questionData.questions.forEach((question, index) => {
      const selection = questionState.selections.get(index);
      if (selection === "OTHER") {
        const customText = questionState.customTexts.get(index);
        if (customText && customText.trim().length > 0) {
          // Replace "OTHER" with actual custom text
          selectionsWithCustomText.set(index, customText.trim());
        }
      }
    });

    setIsSubmitting(true);

    // Build active_tab from selectedItemInfo
    let activeTab: { type: "conv_messages" | "conv_comments"; id: string } | undefined;
    if (selectedItemInfo?.id && selectedItemInfo?.type) {
      activeTab = {
        type: selectedItemInfo.type === "conversation" ? "conv_messages" : "conv_comments",
        id: selectedItemInfo.id,
      };
    }

    // Send answer (without text - text comes from reply input)
    sendAnswer(
      conversationId,
      messageId,
      callId,
      questionData,
      selectionsWithCustomText,
      undefined, // No text here - text comes from reply input
      activeTab, // Active tab information
    );

    // Don't clear state - keep it so reply input can send answers + text later
    // State will be cleared when question is answered (tool_result arrives)

    if (onAnswerSubmitted) {
      onAnswerSubmitted();
    }

    setIsSubmitting(false);
  }, [
    messageId,
    callId,
    conversationId,
    questionData,
    questionState,
    sendAnswer,
    onAnswerSubmitted,
    isSubmitting,
    canSubmit,
    selectedItemInfo,
  ]);

  // Determine if we should show interactive UI or read-only view
  const isReadOnly = hasResult;
  const showSubmitButton = !hasResult; // Only show submit for pending questions

  return (
    <div className="rounded-lg border border-slate-600/50 bg-slate-800/30 p-3 max-h-[400px] flex flex-col">
      {/* Questions skipped state */}
      {questionsSkipped ? (
        <div className="text-xs text-slate-400 italic">Questions skipped</div>
      ) : hasResult && hasAnswers ? (
        <>
          {/* Header Section */}
          <div className="flex items-center gap-2 mb-3 flex-shrink-0">
            <span className="text-slate-300">❓</span>
            <h3 className="text-sm font-semibold text-slate-200">Answers</h3>
          </div>
          
          {/* Content Section */}
          <div className="space-y-3 overflow-y-auto flex-1 min-h-0">
            {userSelections!.map((selection) => {
              const selected = selection.selected;
              const isArray = Array.isArray(selected);
              
              return (
                <div
                  key={selection.question_index}
                  className="space-y-1.5"
                >
                  {/* Question Text */}
                  <p className="text-sm text-slate-200">
                    {selection.question}
                  </p>

                  {/* Selected Answers */}
                  <div className="space-y-1 ml-3">
                    {isArray ? (
                      // Multi-select: show all selected options
                      selected.map((opt, idx) => (
                        <div key={idx} className="text-xs text-slate-300">
                          <span className="font-medium">{opt.label}</span>
                          {opt.description && (
                            <span className="text-slate-400 ml-1">— {opt.description}</span>
                          )}
                        </div>
                      ))
                    ) : (
                      // Single-select: show selected option
                      <div className="text-xs text-slate-300">
                        <span className="font-medium">{selected.label}</span>
                        {selected.description && (
                          <span className="text-slate-400 ml-1">— {selected.description}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          {/* Header Section */}
          <div className="flex items-center gap-2 mb-3 flex-shrink-0">
            <span className="text-slate-300">❓</span>
            <h3 className="text-sm font-semibold text-slate-200">Questions</h3>
          </div>
          
          {/* Content Section */}
          <div className="space-y-3 mb-3 overflow-y-auto flex-1 min-h-0">
          {questionData.questions.map((question, questionIndex) => (
          <div key={questionIndex} className="space-y-2">
            {/* Question Text */}
            <p className="text-sm text-slate-200">
              {question.question}
            </p>

            {/* Options */}
            <div className="space-y-1.5 ml-3">
              {(question.options ?? []).map((option, optionIndex) => {
                const selected = isSelected(questionIndex, option.label);
                const isRecommended =
                  optionIndex === 0 && option.label.includes("(Recommended)");

                return (
                  <button
                    key={optionIndex}
                    onClick={() => {
                      if (!isReadOnly) {
                        handleOptionClick(
                          questionIndex,
                          option.label,
                          question.multiSelect,
                        );
                      }
                    }}
                    disabled={isReadOnly}
                    className={`w-full text-left py-1.5 px-2 rounded transition-all text-xs ${
                      selected
                        ? "bg-blue-600/20 text-slate-100"
                        : "text-slate-300 hover:bg-slate-700/30"
                    } ${isReadOnly ? "cursor-default opacity-75" : "cursor-pointer"}`}
                  >
                    <div className="flex items-start space-x-2">
                      {question.multiSelect ? (
                        <div
                          className={`mt-0.5 w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0 ${
                            selected
                              ? "bg-blue-600 border-blue-600"
                              : "border-slate-500"
                          }`}
                        >
                          {selected && (
                            <svg
                              className="w-2 h-2 text-white"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={3}
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          )}
                        </div>
                      ) : (
                        <div
                          className={`mt-0.5 w-3.5 h-3.5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                            selected
                              ? "bg-blue-600 border-blue-600"
                              : "border-slate-500"
                          }`}
                        >
                          {selected && (
                            <div className="w-1.5 h-1.5 bg-white rounded-full" />
                          )}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p
                          className={`font-medium text-xs ${
                            isRecommended ? "text-blue-400" : ""
                          }`}
                        >
                          {option.label}
                        </p>
                        {option.description && (
                          <p className="text-xs text-slate-400 mt-0.5">
                            {option.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Other Option */}
            <button
              onClick={() => {
                if (!isReadOnly) {
                  handleOtherClick(questionIndex);
                }
              }}
              disabled={isReadOnly}
              className={`w-full text-left py-1.5 px-2 rounded transition-all text-xs ml-3 ${
                isOtherSelected(questionIndex)
                  ? "bg-blue-600/20 text-slate-100"
                  : "text-slate-300 hover:bg-slate-700/30"
              } ${isReadOnly ? "cursor-default opacity-75" : "cursor-pointer"}`}
            >
              <div className="flex items-center space-x-2">
                <div
                  className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                    isOtherSelected(questionIndex)
                      ? "bg-blue-600 border-blue-600"
                      : "border-slate-500"
                  }`}
                >
                  {isOtherSelected(questionIndex) && (
                    <div className="w-1.5 h-1.5 bg-white rounded-full" />
                  )}
                </div>
                <span className="font-medium text-xs">Other</span>
              </div>
            </button>

            {/* Custom Text Input */}
            {isOtherSelected(questionIndex) && (
              <textarea
                value={questionState?.customTexts.get(questionIndex) || ""}
                onChange={(e) => {
                  if (!isReadOnly) {
                    handleCustomTextChange(questionIndex, e.target.value);
                  }
                }}
                disabled={isReadOnly}
                placeholder="Enter your answer..."
                rows={2}
                className={`w-full bg-slate-800/50 border border-slate-600/50 rounded px-2 py-1.5 text-xs text-slate-100 placeholder-slate-500 resize-none focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent ml-3 ${
                  isReadOnly ? "opacity-75 cursor-default" : ""
                }`}
              />
            )}
          </div>
        ))}
          </div>
        </>
      )}

      {/* Submit Button - Only show for pending questions */}
      {showSubmitButton && (
        <div className="flex justify-end flex-shrink-0 pt-2">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !canSubmit}
            className="px-4 py-1.5 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Submitting..." : "Continue"}
          </button>
        </div>
      )}
    </div>
  );
}
