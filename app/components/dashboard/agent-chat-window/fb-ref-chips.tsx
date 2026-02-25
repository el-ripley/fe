"use client";

import { X } from "lucide-react";
import Image from "next/image";
import type { FBRefTag } from "./add-context-menu";

interface FBRefChipsProps {
  refs: FBRefTag[];
  onRemove: (index: number) => void;
}

export function FBRefChips({ refs, onRemove }: FBRefChipsProps) {
  if (refs.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 px-3 pb-2">
      {refs.map((ref, index) => (
        <div
          key={`${ref.type}-${ref.id}-${index}`}
          className="inline-flex items-center gap-1.5 px-2 py-1 bg-slate-700/50 border border-slate-600 rounded-md text-xs"
        >
          {ref.displayAvatar && (
            <Image
              src={ref.displayAvatar}
              alt={ref.displayName || ''}
              width={16}
              height={16}
              className="rounded-full flex-shrink-0"
            />
          )}
          {!ref.displayAvatar && (
            <div className="w-4 h-4 rounded-full bg-slate-600 flex-shrink-0 flex items-center justify-center text-[10px] text-slate-300">
              {(ref.displayName || ref.type.charAt(0)).charAt(0).toUpperCase()}
            </div>
          )}
          <span className="text-slate-200 truncate max-w-[120px]">
            {ref.displayName || `${ref.type}: ${ref.id.substring(0, 8)}...`}
          </span>
          <button
            onClick={() => onRemove(index)}
            className="p-0.5 hover:bg-slate-600 rounded transition-colors flex-shrink-0"
            title="Remove"
          >
            <X className="w-3 h-3 text-slate-400 hover:text-slate-200" />
          </button>
        </div>
      ))}
    </div>
  );
}

