import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { useSocket } from "./useSocket";
import {
  setContextLoading,
  setContextError,
} from "@/lib/store/slice";
import type { GetContextPayload } from "../types";

/**
 * Hook to get a refetch function for context data
 * Can be used anywhere to trigger context refetch for a specific conversation+branch
 */
export const useRefetchContext = () => {
  const { socket, isConnected } = useSocket();
  const dispatch = useDispatch();

  const refetchContext = useCallback(
    (
      conversationId: string,
      branchId: string,
      options?: {
        includeContext?: boolean;
        includeTokens?: boolean;
        delay?: number; // Delay in milliseconds before fetching
      }
    ) => {
      if (!conversationId || !branchId || !socket || !isConnected) {
        return;
      }

      const doRefetch = () => {
        const payload: GetContextPayload = {
          conversation_id: conversationId,
          include_context: options?.includeContext ?? true,
          include_tokens: options?.includeTokens ?? true,
        };

        // Set loading state
        dispatch(
          setContextLoading({
            conversationId,
            branchId,
            isLoading: true,
          }),
        );

        // Clear any previous error
        dispatch(
          setContextError({
            conversationId,
            branchId,
            error: null,
          }),
        );

        // Emit socket event
        socket.emit("get_context", payload);
      };

      if (options?.delay && options.delay > 0) {
        setTimeout(doRefetch, options.delay);
      } else {
        doRefetch();
      }
    },
    [socket, isConnected, dispatch]
  );

  return { refetchContext };
};

