"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { DOCS_NAV } from "@/lib/docs/navigation";
import { cn } from "@/lib/utils/className";

interface DocsSidebarProps {
  onOpenSearch?: () => void;
}

export function DocsSidebar({ onOpenSearch }: DocsSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className="hidden lg:flex flex-col w-[260px] flex-shrink-0 border-r border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900"
      aria-label="Documentation navigation"
    >
      <nav className="sticky top-0 flex flex-col gap-1 p-4 overflow-y-auto max-h-[calc(100vh-4rem)]">
        {onOpenSearch && (
          <button
            type="button"
            onClick={onOpenSearch}
            className="mb-2 flex w-full items-center gap-2 rounded-lg border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 px-3 py-2 text-sm text-gray-500 dark:text-slate-200 transition-colors hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-700 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            aria-label="Search documentation"
          >
            <Search className="h-4 w-4 flex-shrink-0" />
            <span>Search docs...</span>
          </button>
        )}
        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-slate-300">
          Contents
        </p>
        {DOCS_NAV.map((item) => {
          const isActive =
            item.href === "/docs"
              ? pathname === "/docs"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200",
                "hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 dark:hover:from-blue-900/30 dark:hover:to-purple-900/30",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
                isActive &&
                  "bg-gradient-to-r from-blue-100/80 to-purple-100/80 dark:from-blue-900/50 dark:to-purple-900/50 border-l-4 border-blue-600 font-semibold text-gray-900 dark:text-white"
              )}
            >
              <item.icon
                className={cn(
                  "h-5 w-5 flex-shrink-0 transition-colors",
                  isActive ? "text-blue-600 dark:text-blue-400" : "text-gray-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400"
                )}
              />
              <span className={cn(isActive ? "text-gray-900 dark:text-white" : "text-gray-700 dark:text-slate-100")}>
                {item.title}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
