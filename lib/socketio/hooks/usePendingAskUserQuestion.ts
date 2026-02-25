import { useMemo } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/lib/store/store";
import type { OpenAIMessageStore } from "@/types/store";
import type { AskUserQuestionInput } from "../types/askUserQuestion";

interface PendingAskUserQuestion {
  questionData: AskUserQuestionInput;
  callId: string;
  messageId: string;
  agentResponseId: string | null;
}

/**
 * Hook to detect pending AskUserQuestion from message history
 * Returns the latest AskUserQuestion tool_call that doesn't have a corresponding tool_result
 */
export const usePendingAskUserQuestion = (
  conversationId?: string,
  branchId?: string,
): PendingAskUserQuestion | null => {
  const messages = useSelector((state: RootState): OpenAIMessageStore[] => {
    if (!conversationId || !branchId) return [];
    const branchStore =
      state.openaiConversations.messagesByConversationId[conversationId]?.[
        branchId
      ];
    return branchStore?.messages ?? [];
  });

  const pendingQuestion = useMemo((): PendingAskUserQuestion | null => {
    if (!messages || messages.length === 0) return null;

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

    // Find latest AskUserQuestion function_call without corresponding output
    for (const msg of sortedMessages) {
      const messageType =
        msg.agentMetadata?.messageType ??
        (typeof msg.type === "string" ? msg.type : null);

      if (
        messageType === "function_call" &&
        msg.agentMetadata?.functionName === "ask_user_question" &&
        msg.call_id
      ) {
        // Check if there's a corresponding function_call_output
        const hasOutput = messages.some(
          (m) =>
            (m.agentMetadata?.messageType === "function_call_output" ||
              m.type === "function_call_output") &&
            m.call_id === msg.call_id,
        );

        if (!hasOutput) {
          // Parse function_arguments
          const functionArgs = msg.agentMetadata?.functionArguments;
          if (
            functionArgs &&
            typeof functionArgs === "object" &&
            "questions" in functionArgs &&
            typeof msg.call_id === "string"
          ) {
            try {
              const questionData = functionArgs as unknown as AskUserQuestionInput;
              return {
                questionData,
                callId: msg.call_id,
                messageId: typeof msg.id === "string" ? msg.id : "",
                agentResponseId: msg.agentMetadata?.agentResponseId ?? null,
              };
            } catch (error) {
              console.error("Error parsing question data:", error);
            }
          }
        }
      }
    }

    return null;
  }, [messages]);

  return pendingQuestion;
};
