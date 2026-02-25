"use client";

import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { UnifiedItem } from "../../../../lib/store/selectors/unifiedFeed";
import { unifiedFeedSelector } from "../../../../lib/store/selectors/unifiedFeed";
import { SearchInput } from "./search-input";
import { FilterButtons } from "./filter-buttons";
import { ConversationItem } from "./conversation-item";
import { useConversationList } from "./useConversationList";

interface ConversationListProps {
  selectedItemInfo: {
    id: string | null;
    type: "conversation" | "comment" | null;
    viewMode: "list" | "detail";
    isSelected: boolean;
  };
  onSelectItem: (item: UnifiedItem) => void;
}

export function ConversationList({
  selectedItemInfo,
  onSelectItem,
}: ConversationListProps) {
  // Call selector directly where needed
  const unifiedItems = useSelector(unifiedFeedSelector);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isLoadingMoreRef = useRef(false);
  
  const {
    searchQuery,
    feedFilter,
    updateSearchQuery,
    updateFeedFilter,
    loadMoreFeedItems,
    hasMoreFeedItems,
    isLoading,
    error,
  } = useConversationList();

  // Hide conversation list on mobile when a conversation is selected
  const isHiddenOnMobile = selectedItemInfo.isSelected;

  // Infinite scroll: load more when scrolling near bottom
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !hasMoreFeedItems || isLoading || isLoadingMoreRef.current) return;

    const handleScroll = () => {
      if (isLoadingMoreRef.current || isLoading || !hasMoreFeedItems) return;

      const { scrollTop, scrollHeight, clientHeight } = container;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;

      // Load more when within 200px from bottom
      if (distanceFromBottom < 200) {
        isLoadingMoreRef.current = true;
        loadMoreFeedItems();
        // Reset flag after a delay to prevent rapid firing
        setTimeout(() => {
          isLoadingMoreRef.current = false;
        }, 500);
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [hasMoreFeedItems, isLoading, loadMoreFeedItems]);

  // Reset loading ref when isLoading changes
  useEffect(() => {
    if (!isLoading) {
      isLoadingMoreRef.current = false;
    }
  }, [isLoading]);

  return (
    <div className={`w-full border-r border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/30 flex flex-col h-full ${isHiddenOnMobile ? 'hidden md:flex' : 'flex'}`}>
      <div className="p-2 md:p-3 border-b border-gray-200 dark:border-slate-800 flex-shrink-0">
        <div className="flex gap-1.5 md:gap-2 items-center">
          <SearchInput value={searchQuery} onChange={updateSearchQuery} />
          <FilterButtons 
            activeFilter={feedFilter} 
            onFilterChange={updateFeedFilter} 
          />
        </div>
      </div>

      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
        {/* Error Display */}
        {error && (
          <div className="p-4 m-4 bg-red-900/20 border border-red-500/50 rounded-lg">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <p className="text-red-300 text-sm">
                Failed to load conversations: {typeof error === 'string' ? error : 'Unknown error'}
              </p>
            </div>
            <button
              onClick={loadMoreFeedItems}
              className="mt-2 px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}

        {!error && unifiedItems.map((item) => (
          <ConversationItem
            key={item.id}
            item={item}
            isSelected={selectedItemInfo.id === item.id}
            onSelect={() => onSelectItem(item)}
          />
        ))}

        {/* Loading indicator at bottom */}
        {!error && hasMoreFeedItems && isLoading && (
          <div className="p-4 text-center">
            <div className="text-gray-500 dark:text-slate-400 text-sm">Loading...</div>
          </div>
        )}
      </div>
    </div>
  );
}
