"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { DOCS_TITLES } from "@/lib/docs/navigation";

interface BreadcrumbsProps {
  pathname: string;
}

export function Breadcrumbs({ pathname }: BreadcrumbsProps) {
  const segments = pathname.replace(/^\/docs\/?/, "").split("/").filter(Boolean);
  const slug = segments[segments.length - 1] ?? "";
  const label = DOCS_TITLES[slug] ?? slug;

  const crumbs =
    pathname === "/docs"
      ? [{ label: "Docs", href: "/docs" }]
      : [
          { label: "Docs", href: "/docs" },
          { label, href: pathname },
        ];

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-gray-500 dark:text-slate-400">
      {crumbs.map((crumb, i) => (
        <span key={crumb.href} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="h-4 w-4 text-gray-400 dark:text-slate-500" />}
          {i === crumbs.length - 1 ? (
            <span className="font-medium text-gray-700 dark:text-slate-200">{crumb.label}</span>
          ) : (
            <Link
              href={crumb.href}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-gray-600 dark:text-slate-300"
            >
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
