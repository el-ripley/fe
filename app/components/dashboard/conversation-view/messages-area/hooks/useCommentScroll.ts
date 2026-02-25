"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { selectSelectedContent } from "@/lib/store/selectors/content";
import { useScrollUtilities } from "./useScrollUtilities";

interface CommentScrollControl {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  scrollToBottom: () => void;
  scrollToComment: (commentId: string) => void;
  showScrollButton: boolean;
  hasNewMessages: boolean;
  isAtBottom: boolean;
}

export function useCommentScroll(): CommentScrollControl {
  const scrollRef = useRef<HTMLDivElement>(null);
  const selectedContent = useSelector(selectSelectedContent);
  const scrollUtils = useScrollUtilities(scrollRef);
  
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const [previousCommentCount, setPreviousCommentCount] = useState(0);
  const [isUserScrollingUp, setIsUserScrollingUp] = useState(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastScrollTop = useRef<number>(0);

  // Get current comment count
  const currentCommentCount = selectedContent?.type === "comment" 
    ? selectedContent.data.comments.length 
    : 0;

  // Handle scroll events
  const handleScrollEvent = useCallback((isAtBottom: boolean) => {
    setIsAtBottom(isAtBottom);
    setShowScrollButton(!isAtBottom);
    
    // Track scroll direction
    if (scrollRef.current) {
      const currentScrollTop = scrollRef.current.scrollTop;
      if (currentScrollTop < lastScrollTop.current) {
        // Scrolling up
        setIsUserScrollingUp(true);
      } else if (currentScrollTop > lastScrollTop.current) {
        // Scrolling down
        setIsUserScrollingUp(false);
      }
      lastScrollTop.current = currentScrollTop;
    }
    
    // If user scrolls to bottom, clear new messages indicator and reset scroll up flag
    if (isAtBottom) {
      setHasNewMessages(false);
      setIsUserScrollingUp(false);
    }
    
    // Clear existing timeout
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    
    // Reset user scrolling up flag after a delay
    scrollTimeoutRef.current = setTimeout(() => {
      setIsUserScrollingUp(false);
    }, 2000);
  }, []);

  // Set up scroll listener
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const handleScroll = () => {
      scrollUtils.handleScroll(handleScrollEvent);
    };

    container.addEventListener('scroll', handleScroll);
    
    // Initial check
    handleScroll();

    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [handleScrollEvent, scrollUtils]);

  // Auto-scroll on mount (instant, no animation) - only on initial load
  useEffect(() => {
    if (currentCommentCount > 0 && previousCommentCount === 0) {
      // Only scroll on initial load, not on every comment count change
      scrollUtils.scrollToBottomInstant();
    }
  }, [currentCommentCount, previousCommentCount, scrollUtils]);

  // Detect new comments and auto-scroll if at bottom
  useEffect(() => {
    if (currentCommentCount > previousCommentCount && previousCommentCount > 0) {
      // New comments arrived
      if (isAtBottom && !isUserScrollingUp) {
        // User is at bottom and not scrolling up, auto-scroll to new comments
        setTimeout(() => {
          scrollUtils.scrollToBottom();
        }, 100);
        setHasNewMessages(false);
      } else {
        // User is not at bottom or is scrolling up, show new messages indicator
        setHasNewMessages(true);
      }
    }
    
    setPreviousCommentCount(currentCommentCount);
  }, [currentCommentCount, previousCommentCount, isAtBottom, isUserScrollingUp, scrollUtils]);

  // Manual scroll to bottom
  const scrollToBottom = useCallback(() => {
    scrollUtils.scrollToBottom();
    setHasNewMessages(false);
    setIsAtBottom(true);
    setShowScrollButton(false);
  }, [scrollUtils]);

  // Scroll to specific comment
  const scrollToComment = useCallback((commentId: string) => {
    scrollUtils.scrollToElement(`comment-${commentId}`);
  }, [scrollUtils]);

  return {
    scrollRef,
    scrollToBottom,
    scrollToComment,
    showScrollButton,
    hasNewMessages,
    isAtBottom
  };
}
