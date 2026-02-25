import { DOCS_NAV, DOCS_TOC_BY_PATH } from "./navigation";

export interface DocsSearchEntry {
  title: string;
  href: string;
  section?: string;
  parentTitle: string;
  keywords: string;
}

function buildSearchIndex(): DocsSearchEntry[] {
  const entries: DocsSearchEntry[] = [];

  for (const item of DOCS_NAV) {
    const toc = DOCS_TOC_BY_PATH[item.href] ?? [];
    const parentTitle = item.title;
    const pageKeywords = [item.title, item.href].join(" ").toLowerCase();

    entries.push({
      title: item.title,
      href: item.href,
      parentTitle,
      keywords: pageKeywords,
    });

    for (const tocItem of toc) {
      const sectionKeywords = [tocItem.title, tocItem.id, parentTitle].join(" ").toLowerCase();
      entries.push({
        title: tocItem.title,
        href: `${item.href}#${tocItem.id}`,
        section: tocItem.title,
        parentTitle,
        keywords: sectionKeywords,
      });
    }
  }

  return entries;
}

const SEARCH_INDEX = buildSearchIndex();

export function searchDocs(query: string): DocsSearchEntry[] {
  const q = query.trim().toLowerCase();
  if (q.length === 0) return [];

  return SEARCH_INDEX.filter((entry) => {
    const searchable = [entry.title, entry.parentTitle, entry.keywords].join(" ");
    return searchable.toLowerCase().includes(q);
  });
}
