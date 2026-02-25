"use client";

import { useCallback, useRef } from "react";

interface ScrollUtilities {
  scrollToBottom: () => void;
  scrollToBottomInstant: () => void;
  scrollToElement: (id: string) => void;
  isUserAtBottom: () => boolean;
  handleScroll: (callback: (isAtBottom: boolean) => void) => void;
}

export function useScrollUtilities(containerRef: React.RefObject<HTMLElement | null>): ScrollUtilities {
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToBottom = useCallback(() => {
    if (!containerRef.current) return;
    
    containerRef.current.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior: 'smooth'
    });
  }, [containerRef]);

  const scrollToBottomInstant = useCallback(() => {
    if (!containerRef.current) return;
    
    containerRef.current.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior: 'auto'
    });
  }, [containerRef]);

  const scrollToElement = useCallback((id: string) => {
    if (!containerRef.current) return;
    
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth',
        block: 'center'
      });
    }
  }, [containerRef]);

  const isUserAtBottom = useCallback((): boolean => {
    if (!containerRef.current) return true;
    
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const threshold = 100; // Within 100px of bottom
    return scrollTop + clientHeight >= scrollHeight - threshold;
  }, [containerRef]);

  const handleScroll = useCallback((callback: (isAtBottom: boolean) => void) => {
    if (!containerRef.current) return;

    // Clear existing timeout
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    // Debounce scroll events
    scrollTimeoutRef.current = setTimeout(() => {
      const isAtBottom = isUserAtBottom();
      callback(isAtBottom);
    }, 150);
  }, [isUserAtBottom, containerRef]);

  return {
    scrollToBottom,
    scrollToBottomInstant,
    scrollToElement,
    isUserAtBottom,
    handleScroll
  };
}
