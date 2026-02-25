"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { searchDocs, type DocsSearchEntry } from "@/lib/docs/search-data";
import { cn } from "@/lib/utils/className";

interface DocsSearchProps {
  open: boolean;
  onClose: () => void;
}

export function DocsSearch({ open, onClose }: DocsSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => searchDocs(query), [query]);
  const maxIndex = Math.max(0, results.length - 1);
  const clampedIndex = Math.min(Math.max(0, selectedIndex), maxIndex);

  const navigateTo = useCallback(
    (entry: DocsSearchEntry) => {
      onClose();
      router.push(entry.href);
      setQuery("");
      setSelectedIndex(0);
    },
    [onClose, router]
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, maxIndex));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
        return;
      }
      if (e.key === "Enter" && results[clampedIndex]) {
        e.preventDefault();
        navigateTo(results[clampedIndex]);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, maxIndex, clampedIndex, results, navigateTo, onClose]);

  useEffect(() => {
    if (open) {
      setSelectedIndex(0);
      inputRef.current?.focus();
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const el = listRef.current;
    if (!el || results.length === 0) return;
    const item = el.querySelector(`[data-index="${clampedIndex}"]`);
    item?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [clampedIndex, results.length]);

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
        aria-hidden
        onClick={onClose}
      />
      <div
        className="fixed left-1/2 top-[20%] z-50 w-full max-w-xl -translate-x-1/2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-label="Search documentation"
      >
        <div className="flex items-center gap-2 border-b border-gray-200 dark:border-slate-700 px-4 py-3">
          <Search className="h-5 w-5 flex-shrink-0 text-gray-400 dark:text-slate-400" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search..."
            className="min-w-0 flex-1 bg-transparent text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:outline-none"
            aria-autocomplete="list"
            aria-controls="docs-search-results"
            aria-activedescendant={
              results[clampedIndex] ? `docs-search-result-${clampedIndex}` : undefined
            }
          />
          <kbd className="flex-shrink-0 rounded border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-gray-500 dark:text-slate-400">
            Esc
          </kbd>
        </div>
        <div
          id="docs-search-results"
          ref={listRef}
          className="max-h-[60vh] overflow-y-auto py-2"
          role="listbox"
        >
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-slate-300">
              {query.trim() ? "No results. Try a different search." : "Type to search docs..."}
            </div>
          ) : (
            results.map((entry, index) => (
              <button
                key={`${entry.href}-${index}`}
                type="button"
                data-index={index}
                id={`docs-search-result-${index}`}
                role="option"
                aria-selected={index === clampedIndex}
                onClick={() => navigateTo(entry)}
                className={cn(
                  "flex w-full flex-col items-start gap-0.5 px-4 py-2.5 text-left transition-colors",
                  index === clampedIndex
                    ? "bg-blue-50 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100"
                    : "text-gray-900 dark:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-800"
                )}
              >
                <span className="font-medium">{entry.section ?? entry.title}</span>
                {entry.section && (
                  <span className="text-xs text-gray-500 dark:text-slate-300">{entry.parentTitle}</span>
                )}
                {!entry.section && (
                  <span className="text-xs text-gray-500 dark:text-slate-300">Docs · {entry.parentTitle}</span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </>
  );
}
