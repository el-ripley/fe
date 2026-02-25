"use client";

export function EmptyState() {
  return (
    <div className="flex-1 flex items-center justify-center bg-slate-900/20 px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-8 h-8 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-slate-300 mb-2">
          Select a conversation
        </h3>
        <p className="text-sm md:text-base text-slate-400">
          Select a message or comment to start replying
        </p>
      </div>
    </div>
  );
}
