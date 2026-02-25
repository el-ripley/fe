"use client";

interface FilterButtonsProps {
  activeFilter: 'all' | 'comments' | 'inbox';
  onFilterChange: (filter: 'all' | 'comments' | 'inbox') => void;
}

export function FilterButtons({ activeFilter, onFilterChange }: FilterButtonsProps) {
  const handleCommentsClick = () => {
    onFilterChange(activeFilter === 'comments' ? 'all' : 'comments');
  };

  const handleInboxClick = () => {
    onFilterChange(activeFilter === 'inbox' ? 'all' : 'inbox');
  };

  return (
    <div className="flex gap-1.5">
      {/* Comments Icon Button */}
      <button
        onClick={handleCommentsClick}
        className={`p-1.5 rounded transition-colors ${
          activeFilter === 'comments'
            ? 'bg-blue-600 text-white'
            : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-700/50'
        }`}
        title="Comments"
      >
        <svg
          className="w-4 h-4"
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
      </button>

      {/* Inbox Icon Button */}
      <button
        onClick={handleInboxClick}
        className={`p-1.5 rounded transition-colors ${
          activeFilter === 'inbox'
            ? 'bg-blue-600 text-white'
            : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-700/50'
        }`}
        title="Inbox"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      </button>
    </div>
  );
}

