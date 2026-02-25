import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSocket } from "./useSocket";
import { customToast } from "@/lib/utils/toast";
import { updateAgentRunWarning } from "@/lib/store/slice/agentRunsSlice";
import type { AgentWarningPayload } from "../types";

export const useAgentWarningNotifications = (): void => {
  const { socket } = useSocket();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleWarning = (payload: AgentWarningPayload) => {
      if (payload.warning_type === "incomplete") {
        // Show warning toast with continue option
        customToast.warning(
          payload.reason || "Response was cut off due to token limit",
          {
            duration: 10000, // Show longer for user to see
          },
        );

        // Update agent run state to incomplete if we have the IDs
        if (
          payload.conv_id &&
          payload.branch_id &&
          payload.agent_response_id
        ) {
          dispatch(
            updateAgentRunWarning({
              conversationId: payload.conv_id,
              branchId: payload.branch_id,
              agentResponseId: payload.agent_response_id,
              warning: {
                type: "incomplete",
                reason: payload.reason,
                hasPartialContent: payload.has_partial_content,
              },
            }),
          );
        }
      } else if (payload.warning_type === "refusal") {
        // Show refusal message
        customToast.warning(
          `Model refused: ${payload.reason || "The model refused to respond"}`,
          {
            duration: 8000,
          },
        );

        // Update agent run state to refusal if we have the IDs
        if (
          payload.conv_id &&
          payload.branch_id &&
          payload.agent_response_id
        ) {
          dispatch(
            updateAgentRunWarning({
              conversationId: payload.conv_id,
              branchId: payload.branch_id,
              agentResponseId: payload.agent_response_id,
              warning: {
                type: "refusal",
                reason: payload.reason,
                hasPartialContent: payload.has_partial_content,
              },
            }),
          );
        }
      }
    };

    socket.on("agent.warning", handleWarning);

    return () => {
      socket.off("agent.warning", handleWarning);
    };
  }, [socket, dispatch]);
};

