"use client";

import { useState } from "react";

interface MediaVideoProps {
  src: string;
  className?: string;
}

export function MediaVideo({ src, className }: MediaVideoProps) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className={`bg-gray-200 dark:bg-slate-700 flex items-center justify-center ${className}`} style={{ minHeight: 200 }}>
        <div className="text-center p-4">
          <svg className="w-12 h-12 mx-auto text-gray-400 dark:text-slate-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          <p className="text-xs text-gray-500 dark:text-slate-400">Video unavailable</p>
        </div>
      </div>
    );
  }

  return (
    <video
      src={src}
      controls
      className={className}
      onError={() => setError(true)}
    />
  );
}
