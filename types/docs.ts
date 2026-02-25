import type { LucideIcon } from "lucide-react";

export interface DocsNavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export interface TocItem {
  id: string;
  title: string;
  level: 2 | 3; // h2 or h3
}

export interface DocPageProps {
  title: string;
  description?: string;
  sections?: TocItem[];
}
