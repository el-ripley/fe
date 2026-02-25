"use client";

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

interface ContextUsageIconProps {
  tokenUsed: number;
  tokenLimit: number;
  onClick?: () => void;
}

export function ContextUsageIcon({
  tokenUsed,
  tokenLimit,
  onClick,
}: ContextUsageIconProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [tooltipRect, setTooltipRect] = useState<{ top: number; left: number } | null>(null);
  const iconRef = useRef<HTMLDivElement>(null);
  const percentage = tokenLimit > 0 ? (tokenUsed / tokenLimit) * 100 : 0;
  const circumference = 2 * Math.PI * 13; // radius = 13 (adjusted for size)
  const offset = circumference - (percentage / 100) * circumference;

  useEffect(() => {
    if (!isHovered || !iconRef.current) {
      setTooltipRect(null);
      return;
    }
    const rect = iconRef.current.getBoundingClientRect();
    setTooltipRect({
      top: rect.top + rect.height / 2,
      left: rect.right + 8,
    });
  }, [isHovered]);

  const tooltipContent = isHovered && tooltipRect != null && (
    <div
      className="fixed px-3 py-2 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg z-[9999] whitespace-nowrap min-w-max -translate-y-1/2"
      style={{ top: tooltipRect.top, left: tooltipRect.left }}
    >
      <div className="text-sm text-gray-700 dark:text-slate-200">
        {tokenUsed.toLocaleString()} / {tokenLimit.toLocaleString()} tokens
      </div>
      <div className="absolute right-full top-1/2 -translate-y-1/2 -mr-1">
        <div className="w-2 h-2 bg-gray-100 dark:bg-slate-800 border-l border-b border-gray-200 dark:border-slate-700 transform rotate-45" />
      </div>
    </div>
  );

  return (
    <div className="relative flex-shrink-0">
      <div
        ref={iconRef}
        className="relative w-4 h-4 md:w-5 md:h-5 cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={onClick}
      >
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 30 30">
          {/* Background circle */}
          <circle
            cx="15"
            cy="15"
            r="13"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-gray-300 dark:text-slate-700"
          />
          {/* Progress circle */}
          <circle
            cx="15"
            cy="15"
            r="13"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={`transition-all duration-300 ${
              percentage >= 90
                ? "text-red-500"
                : percentage >= 70
                ? "text-yellow-500"
                : "text-blue-500"
            }`}
          />
        </svg>
      </div>
      {typeof document !== "undefined" && tooltipContent && createPortal(tooltipContent, document.body)}
    </div>
  );
}

