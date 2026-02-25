"use client";

import type { ReactNode } from "react";
import { TableOfContents } from "./TableOfContents";
import type { TocItem } from "@/types/docs";

interface DocsContentProps {
  children: ReactNode;
  toc?: TocItem[];
}

export function DocsContent({ children, toc = [] }: DocsContentProps) {
  return (
    <div className="flex flex-1 min-w-0">
      <main id="docs-main" className="min-h-[calc(100vh-4rem)] flex-1 min-w-0 max-w-4xl bg-white/95 dark:bg-slate-900/95 px-8 py-8 shadow-sm lg:px-12 lg:py-10" role="main">
        <article className="docs-article text-gray-900 dark:text-slate-100">{children}</article>
      </main>
      <TableOfContents items={toc} />
    </div>
  );
}
