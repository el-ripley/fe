"use client";

import { useCallback, useMemo, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setSearchQuery, setFeedFilter } from "../../../../lib/store/slice";
import { selectSearchQuery, selectFeedFilter } from "../../../../lib/store/selectors/content";
import { useComments } from "../../../../lib/hooks/useComments";
import { useConversations } from "../../../../lib/hooks/useConversations";
import { unifiedPaginationHints } from "../../../../lib/store/selectors/unifiedFeed";

export function useConversationList() {
  const dispatch = useDispatch();
  const hasLoadedRef = useRef(false);
  
  // Hooks
  const comments = useComments();
  const conversations = useConversations();
  
  // Selectors
  const searchQuery = useSelector(selectSearchQuery);
  const feedFilter = useSelector(selectFeedFilter);
  const paginationHints = useSelector(unifiedPaginationHints);

  // Actions
  const updateSearchQuery = useCallback(
    (query: string) => {
      dispatch(setSearchQuery(query));
    },
    [dispatch],
  );

  const updateFeedFilter = useCallback(
    (filter: 'all' | 'comments' | 'inbox') => {
      dispatch(setFeedFilter(filter));
    },
    [dispatch],
  );

  // Unified actions
  const loadMoreFeedItems = useCallback(() => {
    if (feedFilter === 'all' || feedFilter === 'inbox') {
      if (paginationHints.hasMoreConversations) {
        conversations.fetchNextConversations();
      }
    }
    if (feedFilter === 'all' || feedFilter === 'comments') {
      if (paginationHints.hasMoreComments) {
        comments.fetchNextRootComments();
      }
    }
  }, [feedFilter, paginationHints, conversations, comments]);

  // Computed values
  const hasMoreFeedItems = useMemo(
    () => {
      if (feedFilter === 'comments') {
        return paginationHints.hasMoreComments;
      }
      if (feedFilter === 'inbox') {
        return paginationHints.hasMoreConversations;
      }
      return paginationHints.hasMoreConversations || paginationHints.hasMoreComments;
    },
    [feedFilter, paginationHints],
  );

  // Load initial data - only once
  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      loadMoreFeedItems();
    }
  }, [loadMoreFeedItems]);

  // Loading state for the conversation list
  const isLoading = useMemo(
    () => comments.isLoading.rootComments || conversations.isLoading.conversations,
    [comments.isLoading.rootComments, conversations.isLoading.conversations]
  );

  // Error state for the conversation list
  const error = useMemo(
    () => comments.error.rootComments || conversations.error.conversations,
    [comments.error.rootComments, conversations.error.conversations]
  );

  return {
    searchQuery,
    feedFilter,
    updateSearchQuery,
    updateFeedFilter,
    loadMoreFeedItems,
    hasMoreFeedItems,
    isLoading,
    error,
  };
}
