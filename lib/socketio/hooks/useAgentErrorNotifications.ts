import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { useSocket } from "./useSocket";
import { customToast } from "@/lib/utils/toast";
import { updateAgentRunError } from "@/lib/store/slice/agentRunsSlice";
import type { AgentErrorPayload } from "../types";

export const useAgentErrorNotifications = (): void => {
  const { socket } = useSocket();
  const router = useRouter();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleError = (payload: AgentErrorPayload) => {
      // Handle missing API key - redirect to settings
      if (payload.error_type === "missing_api_key") {
        customToast.error(
          payload.message || "Please add OpenAI API key in Settings",
        );
        router.push("/dashboard/settings");
        return;
      }

      // Handle HITL-specific errors
      if (
        payload.code === "NO_PENDING_QUESTION" ||
        payload.code === "AGENT_RESPONSE_NOT_FOUND" ||
        payload.code === "INVALID_ANSWERS" ||
        payload.code === "CONVERSATION_BUSY"
      ) {
        customToast.error(
          payload.message || "Failed to process question answer. Please try again.",
        );
        // Don't update agent run state for these validation errors
        return;
      }

      // Handle other fatal errors
      customToast.error(
        payload.message || "Agent action failed. Please try again.",
      );

      // Update agent run state to error if we have the IDs
      if (payload.conv_id && payload.branch_id && payload.agent_response_id) {
        dispatch(
          updateAgentRunError({
            conversationId: payload.conv_id,
            branchId: payload.branch_id,
            agentResponseId: payload.agent_response_id,
            error: {
              type: payload.error_type,
              code: payload.code,
              message: payload.message,
            },
          }),
        );
      }
    };

    socket.on("agent.error", handleError);

    return () => {
      socket.off("agent.error", handleError);
    };
  }, [socket, router, dispatch]);
};

