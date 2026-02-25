"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { ThemeToggle } from "../ui/theme-toggle";
import { DocsSidebar } from "./DocsSidebar";
import { DocsContent } from "./DocsContent";
import { DocsSearch } from "./DocsSearch";
import { MobileNav } from "./MobileNav";
import { useDocsToc } from "./DocsTocContext";
import type { ReactNode } from "react";

interface DocsLayoutProps {
  children: ReactNode;
}

export function DocsLayout({ children }: DocsLayoutProps) {
  const toc = useDocsToc();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-slate-950">
      <a
        href="#docs-main"
        className="absolute left-4 top-4 z-50 -translate-y-16 rounded-lg bg-blue-600 dark:bg-blue-500 px-4 py-2 text-white transition-transform focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-blue-300 dark:focus:ring-blue-600"
      >
        Skip to main content
      </a>
      <header className="sticky top-0 z-30 border-b border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900" role="banner">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-4 px-4 sm:px-6">
          <MobileNav />
          <Link
            href="/"
            className="flex flex-shrink-0 items-center gap-2 text-gray-900 dark:text-white hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 rounded"
            aria-label="Back to El Ripley home"
          >
            <div className="relative w-7 h-7 flex-shrink-0">
              <Image
                src="/logo/logo.png"
                alt="El Ripley"
                fill
                className="object-contain"
              />
            </div>
            <span className="font-bold text-lg">El Ripley</span>
          </Link>
          <span className="text-gray-400 dark:text-slate-400 font-medium text-sm hidden sm:inline flex-shrink-0">
            / Docs
          </span>
          <div className="flex flex-1 justify-center min-w-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex w-full max-w-md items-center gap-2 rounded-lg border border-gray-200 dark:border-slate-600 bg-gray-50/80 dark:bg-slate-800/80 pl-3 pr-2 py-2 text-left text-sm text-gray-500 dark:text-slate-200 transition-colors hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-700 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              aria-label="Search documentation"
            >
              <Search className="h-4 w-4 flex-shrink-0 text-gray-400 dark:text-slate-400" aria-hidden />
              <span className="hidden flex-1 truncate sm:inline">Search docs...</span>
              <span className="flex-1 sm:hidden" aria-hidden />
              <kbd className="flex-shrink-0 rounded border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 px-1.5 py-0.5 text-xs font-medium text-gray-500 dark:text-slate-200 sm:inline">
                ⌘K
              </kbd>
            </button>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto flex max-w-[1400px]">
        <DocsSidebar onOpenSearch={() => setSearchOpen(true)} />
        <DocsContent toc={toc}>{children}</DocsContent>
      </div>

      <DocsSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
