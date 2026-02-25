"use client";

import React from "react";

interface FBRefMatch {
  type: 'inbox' | 'comment_thread' | 'post' | 'user' | 'fan_page';
  id: string;
  startIndex: number;
  endIndex: number;
}

/**
 * Parse fb_ref tags from text
 */
export function parseFBRefs(text: string): FBRefMatch[] {
  const refRegex = /<fb_ref type="([^"]+)" id="([^"]+)"\s*\/>/g;
  const matches: FBRefMatch[] = [];
  let match;

  while ((match = refRegex.exec(text)) !== null) {
    const type = match[1] as FBRefMatch['type'];
    const id = match[2];
    if (['inbox', 'comment_thread', 'post', 'user', 'fan_page'].includes(type)) {
      matches.push({
        type,
        id,
        startIndex: match.index,
        endIndex: match.index + match[0].length,
      });
    }
  }

  return matches;
}

/**
 * Render text with fb_ref tags as inline boxes
 */
export function renderTextWithFBRefs(text: string): React.ReactNode {
  const refs = parseFBRefs(text);
  
  if (refs.length === 0) {
    return <span className="whitespace-pre-wrap">{text}</span>;
  }

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;

  // Sort refs by start index
  const sortedRefs = [...refs].sort((a, b) => a.startIndex - b.startIndex);

  sortedRefs.forEach((ref, idx) => {
    // Text before ref
    if (lastIndex < ref.startIndex) {
      parts.push(
        <span key={`text-before-${idx}`}>
          {text.substring(lastIndex, ref.startIndex)}
        </span>
      );
    }

    // Ref box
    const shortId = ref.id.length > 12 ? `${ref.id.substring(0, 12)}...` : ref.id;
    parts.push(
      <span
        key={`ref-${idx}`}
        className="inline-flex items-center px-2 py-0.5 mx-0.5 bg-gray-200 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded font-semibold text-xs text-gray-700 dark:text-slate-200"
      >
        {ref.type} {shortId}
      </span>
    );

    lastIndex = ref.endIndex;
  });

  // Remaining text after last ref
  if (lastIndex < text.length) {
    parts.push(
      <span key="text-end">{text.substring(lastIndex)}</span>
    );
  }

  return <span className="whitespace-pre-wrap">{parts}</span>;
}

