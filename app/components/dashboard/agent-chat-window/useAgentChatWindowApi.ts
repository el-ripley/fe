"use client";

import { useMemo, useCallback } from "react";

import {
  useCreateOpenAIConversationMutation,
  useGetOpenAIConversationDetailQuery,
  useGetOpenAIConversationsQuery,
  useGetOpenAIConversationMessagesQuery,
  useGetOpenAIBranchesQuery,
  useLazyGetOpenAIConversationDetailQuery,
  useLazyGetOpenAIConversationsQuery,
  useLazyGetOpenAIConversationMessagesQuery,
  useLazyGetOpenAIBranchesQuery,
  useUpdateBranchNameMutation,
  useUpdateOpenAIConversationMutation,
} from "../../../../lib/store/api";
import { CursorPaginationParams } from "../../../../types/shared/common";

type UseAgentChatWindowApiParams = {
  /**
   * Initial pagination applied to the conversations query.
   * Leave undefined to use the API defaults (limit=50).
   */
  conversationsParams?: CursorPaginationParams;

  /**
   * Conversation id to automatically fetch detail/branches/messages for.
   */
  conversationId?: string;

  /**
   * Skip automatically fetching the conversations list.
   */
  skipConversations?: boolean;

  /**
   * Enable fetching conversation detail for the provided conversationId.
   */
  fetchConversationDetail?: boolean;

  /**
   * Enable fetching branches for the provided conversationId.
   */
  fetchBranches?: boolean;

  /**
   * Enable fetching messages for the provided conversationId.
   */
  fetchMessages?: boolean;
};

export function useAgentChatWindowApi({
  conversationsParams,
  conversationId,
  skipConversations = false,
  fetchConversationDetail = false,
  fetchBranches = false,
  fetchMessages = false,
}: UseAgentChatWindowApiParams = {}) {
  // ===== Queries =====
  const conversationsQueryResult = useGetOpenAIConversationsQuery(
    conversationsParams,
    {
      skip: skipConversations,
    },
  );

  const conversationDetailQueryResult = useGetOpenAIConversationDetailQuery(
    { conversationId: conversationId ?? "" },
    {
      skip: !conversationId || !fetchConversationDetail,
    },
  );

  const branchesQueryResult = useGetOpenAIBranchesQuery(
    { conversationId: conversationId ?? "" },
    {
      skip: !conversationId || !fetchBranches,
    },
  );

  // Ensure activeBranchId only comes from the conversation detail that matches the requested conversationId
  // This prevents using a branch_id from a different conversation when switching between conversations
  const activeBranchId = useMemo(() => {
    // Only use branch_id if the conversation detail matches the requested conversationId
    if (!conversationDetailQueryResult.data || !conversationId) {
      return undefined;
    }
    
    // Verify the conversation detail is for the correct conversation
    if (conversationDetailQueryResult.data.id !== conversationId) {
      return undefined;
    }
    
    return (
      conversationDetailQueryResult.data.current_branch_id ||
      conversationDetailQueryResult.data.branches?.find((branch) => branch.is_active)
        ?.id ||
      undefined
    );
  }, [conversationDetailQueryResult.data, conversationId]);

  const skipMessages = !conversationId || !fetchMessages || !activeBranchId || !conversationDetailQueryResult.data || conversationDetailQueryResult.data.id !== conversationId;

  const messagesQueryResult = useGetOpenAIConversationMessagesQuery(
    {
      conversationId: conversationId ?? "",
      branchId: activeBranchId ?? "",
      limit: 10,
    },
    {
      // Skip if: no conversationId, fetchMessages is false, no activeBranchId, or conversation detail doesn't match
      skip: skipMessages,
    },
  );

  // ===== Lazy Queries =====
  const [triggerConversations, lazyConversationsState] =
    useLazyGetOpenAIConversationsQuery();
  const [triggerConversationDetail, lazyConversationDetailState] =
    useLazyGetOpenAIConversationDetailQuery();
  const [triggerBranches, lazyBranchesState] = useLazyGetOpenAIBranchesQuery();
  const [triggerMessages, lazyMessagesState] =
    useLazyGetOpenAIConversationMessagesQuery();

  // ===== Mutations =====
  const [createConversationMutation, createConversationStatus] =
    useCreateOpenAIConversationMutation();
  const [updateConversationMutation, updateConversationStatus] =
    useUpdateOpenAIConversationMutation();
  const [updateBranchNameMutation, updateBranchNameStatus] =
    useUpdateBranchNameMutation();

  const updateBranchName = useCallback(
    async (
      conversationId: string,
      branchId: string,
      branchName: string | null,
    ) => {
      await updateBranchNameMutation({
        conversationId,
        branchId,
        payload: { branch_name: branchName },
      }).unwrap();
    },
    [updateBranchNameMutation],
  );

  return useMemo(
    () => ({
      // Immediate queries
      conversationsQuery: conversationsQueryResult,
      conversationDetailQuery: conversationDetailQueryResult,
      branchesQuery: branchesQueryResult,
      messagesQuery: messagesQueryResult,
      activeBranchId,

      // Lazy triggers + latest state
      lazy: {
        fetchConversations: triggerConversations,
        conversationsState: lazyConversationsState,

        fetchConversationDetail: triggerConversationDetail,
        conversationDetailState: lazyConversationDetailState,

        fetchBranches: triggerBranches,
        branchesState: lazyBranchesState,

        fetchMessages: triggerMessages,
        messagesState: lazyMessagesState,
      },

      // Mutations (execute with .unwrap() when needed)
      mutations: {
        createConversation: createConversationMutation,
        createConversationStatus,

        updateConversation: updateConversationMutation,
        updateConversationStatus,

        updateBranchName: updateBranchNameMutation,
        updateBranchNameStatus,
      },
      actions: {
        updateBranchName,
      },
    }),
    [
      conversationsQueryResult,
      conversationDetailQueryResult,
      branchesQueryResult,
      messagesQueryResult,
      activeBranchId,
      triggerConversations,
      lazyConversationsState,
      triggerConversationDetail,
      lazyConversationDetailState,
      triggerBranches,
      lazyBranchesState,
      triggerMessages,
      lazyMessagesState,
      createConversationMutation,
      createConversationStatus,
      updateConversationMutation,
      updateConversationStatus,
      updateBranchNameMutation,
      updateBranchNameStatus,
      updateBranchName,
    ],
  );
}

