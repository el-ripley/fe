import type { ReactNode } from "react";
import { cn } from "@/lib/utils/className";

interface DocSectionProps {
  id?: string;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function DocSection({ id, title, children, className }: DocSectionProps) {
  return (
    <section
      id={id}
      className={cn("scroll-mt-24 mb-10", className)}
      aria-labelledby={title ? `${id ?? "section"}-heading` : undefined}
    >
      {title && (
        <h2
          id={`${id ?? "section"}-heading`}
          className="text-3xl font-bold text-gray-900 dark:text-white mb-4 mt-12 pb-2 border-b border-gray-200 dark:border-slate-700"
        >
          {title}
        </h2>
      )}
      <div className="text-gray-700 dark:text-slate-200 leading-relaxed">{children}</div>
    </section>
  );
}
