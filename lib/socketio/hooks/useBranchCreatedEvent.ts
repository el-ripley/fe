import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSocket } from "./useSocket";
import type { BranchCreatedPayload } from "../types";
import { openaiConversationsApiSlice } from "@/lib/store/api/openaiConversationsApiSlice";

/**
 * Hook to listen for branch.created events and update the UI accordingly.
 * When a new branch is created, it will:
 * 1. Invalidate and refetch branches for the conversation
 * 2. Invalidate and refetch conversation detail to get the new active branch
 * 3. Optionally switch to the new branch if needed
 */
export const useBranchCreatedEvent = (): void => {
  const dispatch = useDispatch();
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleBranchCreated = (payload: BranchCreatedPayload) => {
      if (!payload?.conv_id || !payload?.branch) {
        console.warn("Invalid branch.created payload", payload);
        return;
      }

      const { conv_id: conversationId, branch } = payload;

      try {
        // Invalidate branches cache to refetch updated branches list
        dispatch(
          openaiConversationsApiSlice.util.invalidateTags([
            { type: "OpenAIBranch", id: conversationId },
          ]),
        );

        // Invalidate conversation detail to refetch with new active branch
        dispatch(
          openaiConversationsApiSlice.util.invalidateTags([
            { type: "OpenAIConversation", id: conversationId },
          ]),
        );

        // If the new branch is active, switch to it
        if (branch.is_active) {
          // The conversation detail refetch will update the active branch
          // But we can also explicitly set it if needed
          console.log("New branch created and activated", {
            conversationId,
            branchId: branch.id,
          });
        }
      } catch (error) {
        console.error("Error handling branch.created event:", error);
      }
    };

    socket.on("branch.created", handleBranchCreated);

    return () => {
      socket.off("branch.created", handleBranchCreated);
    };
  }, [socket, dispatch]);
};

