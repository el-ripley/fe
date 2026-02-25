import { useCallback } from "react";
import { useSocket } from "./useSocket";
import type { AgentQuestionAnswerPayload, CustomerTabData } from "../types";
import type { AskUserQuestionInput } from "../types/askUserQuestion";

/**
 * Hook to emit agent_question_answer event
 */
export const useAgentQuestionAnswer = () => {
  const { socket } = useSocket();

  const sendAnswer = useCallback(
    (
      conversationId: string,
      messageId: string,
      callId: string,
      questionData: AskUserQuestionInput,
      userSelections: Map<number, string | string[]>,
      text?: string,
      activeTab?: CustomerTabData,
      imageUrls?: string[],
    ) => {
      if (!socket) {
        console.error("Socket not connected");
        return;
      }

      // Format answers object from userSelections Map
      // Note: "OTHER" selections need custom text, which should be passed separately
      // This function expects userSelections to contain the actual answer values
      // For "OTHER", the caller should replace "OTHER" with the custom text before calling
      // If userSelections is empty, answers will be an empty object {}
      const answers: Record<string, string> = {};

      questionData.questions.forEach((question, index) => {
        const selection = userSelections.get(index);

        // Only add to answers if there's a valid selection
        if (question.multiSelect && Array.isArray(selection)) {
          // Multi-select: join with comma and space
          if (selection.length > 0) {
            answers[index.toString()] = selection.join(", ");
          }
        } else if (typeof selection === "string" && selection.length > 0) {
          // Single select - skip "OTHER" as it needs custom text (should be replaced by caller)
          if (selection !== "OTHER") {
            answers[index.toString()] = selection;
          }
        }
        // If selection is undefined or empty, don't add anything to answers (results in empty dict)
      });

      // Emit event with optional text, active_tab, and image_urls fields
      const payload: AgentQuestionAnswerPayload = {
        conversation_id: conversationId,
        message_id: messageId,
        call_id: callId,
        answers,
        ...(text && { text }),
        ...(activeTab && { active_tab: activeTab }),
        ...(imageUrls && imageUrls.length > 0 && { image_urls: imageUrls }),
      };

      socket.emit("agent_question_answer", payload);
    },
    [socket],
  );

  return { sendAnswer };
};
