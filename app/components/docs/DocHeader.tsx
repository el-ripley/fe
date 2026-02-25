"use client";

import { usePathname } from "next/navigation";
import { Breadcrumbs } from "./Breadcrumbs";

interface DocHeaderProps {
  title: string;
  description?: string;
  pathname?: string;
}

export function DocHeader({ title, description, pathname: pathnameProp }: DocHeaderProps) {
  const pathname = usePathname();
  const path = pathnameProp ?? pathname ?? "";
  return (
    <header className="mb-8">
      <Breadcrumbs pathname={path} />
      <h1 className="text-4xl font-bold text-gray-900 dark:text-white mt-2 mb-4 tracking-tight">
        {title}
      </h1>
      {description && (
        <p className="text-lg text-gray-600 dark:text-slate-300 leading-relaxed">
          {description}
        </p>
      )}
    </header>
  );
}
