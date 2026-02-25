import {
  BookOpen,
  Rocket,
  FileText,
  Settings,
  Inbox,
  Lightbulb,
  Bot,
  AlertTriangle,
  Zap,
  ShieldCheck,
  Sliders,
  CreditCard,
  BookMarked,
  type LucideIcon,
} from "lucide-react";
import type { DocsNavItem, TocItem } from "@/types/docs";

export const DOCS_NAV: DocsNavItem[] = [
  { title: "Overview", href: "/docs", icon: BookOpen },
  { title: "Getting Started", href: "/docs/getting-started", icon: Rocket },
  { title: "Fanpages & Sync", href: "/docs/fanpages", icon: FileText },
  { title: "Response Config", href: "/docs/response-config", icon: Settings },
  { title: "Inbox & Messages", href: "/docs/inbox-and-messages", icon: Inbox },
  { title: "AI Suggest Response", href: "/docs/suggest-response", icon: Lightbulb },
  { title: "Ripley, Memory & Playbook", href: "/docs/ripley-and-memory", icon: Bot },
  { title: "Escalations", href: "/docs/escalations", icon: AlertTriangle },
  { title: "Progressive Automation", href: "/docs/progressive-automation", icon: Zap },
  { title: "Quality & Trust", href: "/docs/quality-and-trust", icon: ShieldCheck },
  { title: "Agent Settings", href: "/docs/agent-settings", icon: Sliders },
  { title: "Billing", href: "/docs/billing", icon: CreditCard },
  { title: "Glossary", href: "/docs/glossary", icon: BookMarked },
];

export function getDocsBreadcrumbs(pathname: string): { label: string; href: string }[] {
  const segments = pathname.replace(/^\/docs\/?/, "").split("/").filter(Boolean);
  const crumbs = [{ label: "Docs", href: "/docs" }];
  let href = "/docs";
  for (const segment of segments) {
    href += `/${segment}`;
    const label = segment
      .split("-")
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(" ");
    crumbs.push({ label, href });
  }
  return crumbs;
}

export const DOCS_TITLES: Record<string, string> = {
  "": "Overview",
  "getting-started": "Getting Started",
  fanpages: "Fanpages & Sync",
  "response-config": "Response Config",
  "inbox-and-messages": "Inbox & Messages",
  "suggest-response": "AI Suggest Response",
  "ripley-and-memory": "Ripley, Memory & Playbook",
  escalations: "Escalations",
  "progressive-automation": "Progressive Automation",
  "quality-and-trust": "Quality & Trust",
  "agent-settings": "Agent Settings",
  billing: "Billing",
  glossary: "Glossary",
};

/** TOC entries per docs path for table-of-contents sidebar */
export const DOCS_TOC_BY_PATH: Record<string, TocItem[]> = {
  "/docs": [
    { id: "executive-summary", title: "Executive summary", level: 2 },
    { id: "the-problem", title: "The problem", level: 2 },
    { id: "solution", title: "The El Ripley solution", level: 2 },
    { id: "what-is-el-ripley", title: "What is El Ripley", level: 2 },
    { id: "what-is-not", title: "What El Ripley is not", level: 2 },
    { id: "who-its-for", title: "Who it's for", level: 2 },
    { id: "navigation", title: "App navigation", level: 2 },
    { id: "docs-and-support", title: "Docs & support", level: 2 },
  ],
  "/docs/getting-started": [
    { id: "login", title: "Sign in with Facebook", level: 2 },
    { id: "first-steps", title: "Six steps to get started", level: 2 },
    { id: "chat-with-ripley", title: "Chat with Ripley", level: 2 },
  ],
  "/docs/fanpages": [
    { id: "what-is-fanpage", title: "What is a Fanpage", level: 2 },
    { id: "response-config", title: "Response config", level: 2 },
    { id: "inbox-sync", title: "Inbox Sync", level: 2 },
    { id: "comments-sync", title: "Comments Sync", level: 2 },
    { id: "page-scope-users", title: "Page Scope Users", level: 2 },
  ],
  "/docs/response-config": [
    { id: "intro", title: "Introduction", level: 2 },
    { id: "model-settings", title: "Model settings", level: 2 },
    { id: "webhook-config", title: "Webhook configuration", level: 2 },
    { id: "save-config", title: "Saving configuration", level: 2 },
  ],
  "/docs/inbox-and-messages": [
    { id: "conversation-list", title: "Conversation list (Inbox)", level: 2 },
    { id: "chat-window", title: "Chat window with customer", level: 2 },
    { id: "reply-controls", title: "Reply controls", level: 2 },
    { id: "suggest-response", title: "Suggest Response", level: 2 },
    { id: "block-ai", title: "Block AI from a conversation", level: 2 },
    { id: "mobile-experience", title: "Mobile experience", level: 2 },
  ],
  "/docs/suggest-response": [
    { id: "how-it-works", title: "How it works", level: 2 },
    { id: "context-assembly", title: "Context assembly", level: 2 },
    { id: "triggering", title: "Triggering suggestions", level: 2 },
    { id: "what-ai-never-does", title: "What the AI never does", level: 2 },
  ],
  "/docs/ripley-and-memory": [
    { id: "ripley-assistant", title: "Ripley — AI assistant", level: 2 },
    { id: "ripley-capabilities", title: "What Ripley can do", level: 2 },
    { id: "ripley-communication", title: "How Ripley communicates", level: 2 },
    { id: "drag-drop-context", title: "Drag & drop context", level: 2 },
    { id: "my-memory", title: "My memory", level: 2 },
    { id: "page-and-user-memory", title: "Page memory & customer notes", level: 2 },
    { id: "page-memory-sections", title: "Page memory sections", level: 2 },
    { id: "how-playbooks-work", title: "How playbooks work", level: 2 },
    { id: "user-memory-rules", title: "User memory rules", level: 2 },
    { id: "memory-and-playbook", title: "Two ways to improve AI response quality", level: 2 },
    { id: "learning-loop", title: "The learning loop", level: 2 },
  ],
  "/docs/escalations": [
    { id: "what-is-escalation", title: "What is an escalation", level: 2 },
    { id: "how-escalation-works", title: "How escalation works", level: 2 },
    { id: "priority-levels", title: "Escalation priorities", level: 2 },
    { id: "filters", title: "Filters", level: 2 },
    { id: "results-list", title: "Results list", level: 2 },
    { id: "view-and-reply", title: "View thread and reply", level: 2 },
    { id: "notifications", title: "Notifications", level: 2 },
    { id: "why-it-matters", title: "Why this matters", level: 2 },
  ],
  "/docs/progressive-automation": [
    { id: "stages", title: "Automation stages", level: 2 },
    { id: "safety", title: "What makes this journey safe", level: 2 },
  ],
  "/docs/quality-and-trust": [
    { id: "monitoring", title: "How you monitor quality", level: 2 },
    { id: "safeguards", title: "Built-in safeguards", level: 2 },
    { id: "transparency", title: "Trust through transparency", level: 2 },
  ],
  "/docs/agent-settings": [
    { id: "context-management", title: "Context management settings", level: 2 },
    { id: "supported-models", title: "Supported models (OpenAI)", level: 2 },
  ],
  "/docs/billing": [
    { id: "pricing-model", title: "Pricing model", level: 2 },
    { id: "credit-balance", title: "Credit Balance", level: 2 },
    { id: "transaction-history", title: "Transaction History", level: 2 },
    { id: "add-credits", title: "Adding credits", level: 2 },
  ],
  "/docs/glossary": [],
};
