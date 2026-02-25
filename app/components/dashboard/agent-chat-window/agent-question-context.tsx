"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { AskUserQuestionInput } from "@/types/socket";

interface QuestionAnswerState {
  selections: Map<number, string | string[]>;
  customTexts: Map<number, string>;
}

interface AgentQuestionContextType {
  questionState: QuestionAnswerState | null;
  setQuestionState: (
    state: QuestionAnswerState | null | ((prev: QuestionAnswerState | null) => QuestionAnswerState | null)
  ) => void;
  updateSelection: (questionIndex: number, value: string | string[]) => void;
  updateCustomText: (questionIndex: number, value: string) => void;
  clearQuestionState: () => void;
  getAnswers: (questionData: AskUserQuestionInput) => Record<string, string>;
  hasAnyAnswer: (questionData: AskUserQuestionInput) => boolean;
}

const AgentQuestionContext = createContext<AgentQuestionContextType | null>(null);

export function AgentQuestionProvider({ children }: { children: React.ReactNode }) {
  const [questionState, setQuestionState] = useState<QuestionAnswerState | null>(null);

  const updateSelection = useCallback((questionIndex: number, value: string | string[]) => {
    setQuestionState((prev) => {
      if (!prev) {
        return {
          selections: new Map([[questionIndex, value]]),
          customTexts: new Map(),
        };
      }
      const newSelections = new Map(prev.selections);
      if (value === null || (Array.isArray(value) && value.length === 0)) {
        newSelections.delete(questionIndex);
      } else {
        newSelections.set(questionIndex, value);
      }
      return {
        ...prev,
        selections: newSelections,
      };
    });
  }, []);

  const updateCustomText = useCallback((questionIndex: number, value: string) => {
    setQuestionState((prev) => {
      if (!prev) {
        return {
          selections: new Map(),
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
  }, []);

  const clearQuestionState = useCallback(() => {
    setQuestionState(null);
  }, []);

  const getAnswers = useCallback(
    (questionData: AskUserQuestionInput): Record<string, string> => {
      if (!questionState) return {};

      const answers: Record<string, string> = {};

      questionData.questions.forEach((question, index) => {
        const selection = questionState.selections.get(index);

        if (question.multiSelect && Array.isArray(selection)) {
          if (selection.length > 0) {
            answers[index.toString()] = selection.join(", ");
          }
        } else if (typeof selection === "string") {
          if (selection === "OTHER") {
            const customText = questionState.customTexts.get(index);
            if (customText && customText.trim().length > 0) {
              answers[index.toString()] = customText.trim();
            }
          } else if (selection.length > 0) {
            answers[index.toString()] = selection;
          }
        }
      });

      return answers;
    },
    [questionState],
  );

  const hasAnyAnswer = useCallback(
    (questionData: AskUserQuestionInput): boolean => {
      if (!questionState) return false;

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
          } else {
            return true;
          }
        }
      }

      return false;
    },
    [questionState],
  );

  return (
    <AgentQuestionContext.Provider
      value={{
        questionState,
        setQuestionState,
        updateSelection,
        updateCustomText,
        clearQuestionState,
        getAnswers,
        hasAnyAnswer,
      }}
    >
      {children}
    </AgentQuestionContext.Provider>
  );
}

export function useAgentQuestionContext() {
  const context = useContext(AgentQuestionContext);
  if (!context) {
    throw new Error("useAgentQuestionContext must be used within AgentQuestionProvider");
  }
  return context;
}
