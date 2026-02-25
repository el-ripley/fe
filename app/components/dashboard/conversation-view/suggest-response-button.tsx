"use client";

import React from "react";

interface SuggestResponseButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export function SuggestResponseButton({
  onClick,
  isLoading = false,
  disabled = false,
}: SuggestResponseButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || isLoading}
      className="p-2 bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors disabled:bg-gray-100 dark:disabled:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 flex items-center justify-center"
      title="Generate suggest response"
    >
      {isLoading ? (
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
      ) : (
        <svg
          className="w-4 h-4 md:w-5 md:h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
          />
        </svg>
      )}
    </button>
  );
}


