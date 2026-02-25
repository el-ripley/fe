import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSocket } from "./useSocket";
import { useRefetchContext } from "./useRefetchContext";
import { RootState } from "@/lib/store/store";
import {
  setContextData,
  setContextError,
  getContextKey,
} from "@/lib/store/slice";
import type {
  ContextResponsePayload,
  ContextErrorPayload,
} from "../types";

interface UseContextDataOptions {
  conversationId?: string | null;
  branchId?: string | null;
  autoFetch?: boolean; // Auto fetch when conversationId/branchId changes
  includeContext?: boolean; // Include full context JSON in response
  includeTokens?: boolean; // Include token count in response
}

interface UseContextDataReturn {
  tokens: number;
  context: unknown | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook to manage context data for OpenAI conversations
 * Handles fetching, caching, and listening to socket events
 */
export const useContextInfo = ({
  conversationId,
  branchId,
  autoFetch = true,
  includeContext = true,
  includeTokens = true,
}: UseContextDataOptions): UseContextDataReturn => {
  const { socket } = useSocket();
  const dispatch = useDispatch();
  const { refetchContext } = useRefetchContext();
  const contextKey = conversationId && branchId ? getContextKey(conversationId, branchId) : null;
  
  // Get context from Redux store
  const contextInfo = useSelector((state: RootState) => {
    if (!contextKey) return null;
    return state.openaiContextInfo.contextsByKey[contextKey] ?? null;
  });

  const tokens = contextInfo?.tokens ?? 0;
  const context = contextInfo?.context ?? null;
  const isLoading = contextInfo?.isLoading ?? false;
  const error = contextInfo?.error ?? null;

  // Listen to context.response event
  useEffect(() => {
    if (!socket || !conversationId || !branchId) return;

    const handleContextResponse = (payload: ContextResponsePayload) => {
      // Only handle response for current conversation+branch
      if (payload.conversation_id !== conversationId) return;

      dispatch(
        setContextData({
          conversationId,
          branchId,
          tokens: payload.tokens ?? 0,
          context: payload.context ?? null,
        }),
      );
    };

    const handleContextError = (payload: ContextErrorPayload) => {
      dispatch(
        setContextError({
          conversationId,
          branchId,
          error: payload.error,
        }),
      );
    };

    socket.on("context.response", handleContextResponse);
    socket.on("context.error", handleContextError);

    return () => {
      socket.off("context.response", handleContextResponse);
      socket.off("context.error", handleContextError);
    };
  }, [socket, conversationId, branchId, dispatch]);

  // Auto fetch when conversationId/branchId changes
  const prevKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (!autoFetch || !contextKey || !conversationId || !branchId) return;

    // Only fetch if key changed (new conversation/branch)
    if (prevKeyRef.current !== contextKey) {
      prevKeyRef.current = contextKey;
      refetchContext(conversationId, branchId, {
        includeContext,
        includeTokens,
      });
    }
  }, [autoFetch, contextKey, conversationId, branchId, includeContext, includeTokens, refetchContext]);

  return {
    tokens,
    context,
    isLoading,
    error,
  };
};

