"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { DocsLayout } from "./DocsLayout";
import { DocsTocProvider } from "./DocsTocContext";
import { DOCS_TOC_BY_PATH } from "@/lib/docs/navigation";
import type { TocItem } from "@/types/docs";

export function DocsLayoutClient({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const toc: TocItem[] = pathname ? (DOCS_TOC_BY_PATH[pathname] ?? []) : [];

  return (
    <DocsTocProvider value={toc}>
      <DocsLayout>{children}</DocsLayout>
    </DocsTocProvider>
  );
}
