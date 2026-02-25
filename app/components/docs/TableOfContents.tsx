"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/className";
import type { TocItem } from "@/types/docs";

interface TableOfContentsProps {
  items: TocItem[];
}

export function TableOfContents({ items }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string | null>(items[0]?.id ?? null);

  useEffect(() => {
    if (items.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-80px 0% -80% 0%", threshold: 0 }
    );

    const ids = items.map((i) => i.id);
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <aside
      className="hidden xl:block w-[240px] flex-shrink-0 pl-6 pr-4"
      aria-label="Table of contents"
    >
      <div className="sticky top-24">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-slate-300 mb-3">
          On this page
        </p>
        <nav className="space-y-1">
          {items.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={cn(
                  "block rounded-md py-1.5 pr-2 text-sm transition-colors duration-200",
                  item.level === 3 && "pl-4",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1",
                  isActive
                    ? "font-semibold text-blue-700 dark:text-blue-300"
                    : "text-gray-700 dark:text-slate-200 hover:text-gray-900 dark:hover:text-white"
                )}
              >
                <span
                  className={cn(
                    "inline-block w-1.5 h-1.5 rounded-full mr-2 align-middle transition-all",
                    isActive ? "bg-gradient-to-r from-blue-500 to-purple-500 scale-125" : "bg-gray-400 dark:bg-slate-400"
                  )}
                />
                {item.title}
              </a>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
