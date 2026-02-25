"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { TocItem } from "@/types/docs";

const DocsTocContext = createContext<TocItem[]>([]);

export function DocsTocProvider({
  value,
  children,
}: {
  value: TocItem[];
  children: ReactNode;
}) {
  return (
    <DocsTocContext.Provider value={value}>
      {children}
    </DocsTocContext.Provider>
  );
}

export function useDocsToc(): TocItem[] {
  return useContext(DocsTocContext);
}
