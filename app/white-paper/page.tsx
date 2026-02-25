"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { ThemeToggle } from "../components/ui/theme-toggle";
import {
  BookOpen,
  ArrowLeft,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  AlertCircle,
  Zap,
  Shield,
  TrendingUp,
  Users,
  MessageCircle,
  Brain,
  Settings,
  BarChart3,
  ArrowRight,
} from "lucide-react";

const TOC = [
  { id: "executive-summary", label: "1. Executive Summary" },
  { id: "the-problem", label: "2. The Problem" },
  { id: "solution", label: "3. The El Ripley Solution" },
  { id: "product-overview", label: "4. Product Overview" },
  { id: "dashboard", label: "5. The Dashboard" },
  { id: "ai-suggest", label: "6. AI Suggest Response" },
  { id: "ripley-agent", label: "7. Ripley — Management Agent" },
  { id: "memory-playbooks", label: "8. Memory & Playbooks" },
  { id: "escalation", label: "9. Escalation System" },
  { id: "progressive-automation", label: "10. Progressive Automation" },
  { id: "quality-control", label: "11. Quality Control & Trust" },
  { id: "pricing", label: "12. Pricing Model" },
  { id: "getting-started", label: "13. Getting Started" },
  { id: "roadmap", label: "14. Roadmap & Vision" },
];

function SectionAnchor({ id }: { id: string }) {
  return <span id={id} className="-mt-20 pt-20 block" aria-hidden />;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100 mb-6 flex items-center gap-3">
      {children}
    </h2>
  );
}

function ProseP({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`text-gray-700 dark:text-slate-300 leading-relaxed mb-4 ${className}`}>{children}</p>;
}

function DataTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: (string | React.ReactNode)[][];
}) {
  return (
    <div className="overflow-x-auto mb-6 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
            {headers.map((h, i) => (
              <th
                key={i}
                className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-slate-200 whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr
              key={ri}
              className="border-b border-gray-100 dark:border-slate-800 last:border-0 hover:bg-blue-50/40 dark:hover:bg-slate-800/50 transition-colors"
            >
              {row.map((cell, ci) => (
                <td key={ci} className="px-4 py-3 text-gray-700 dark:text-slate-300 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BulletList({ items }: { items: (string | React.ReactNode)[] }) {
  return (
    <ul className="space-y-2 mb-6">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2.5 text-gray-700 dark:text-slate-300">
          <CheckCircle className="h-4 w-4 mt-0.5 text-blue-500 flex-shrink-0" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function SubSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h3 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">{title}</h3>
      {children}
    </div>
  );
}

function StepBlock({ step, title, children }: { step: string; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 mb-6">
      <div className="flex-shrink-0">
        <div className="h-9 w-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold shadow">
          {step}
        </div>
      </div>
      <div>
        <h4 className="font-semibold text-gray-900 dark:text-slate-100 mb-1">{title}</h4>
        <div className="text-gray-700 dark:text-slate-300 text-sm leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

function LearningLoop() {
  const steps = [
    "Customer sends message",
    "AI reads Page Memory + User Memory + relevant Playbooks",
    "AI generates suggestions",
    "You review → select, edit, or reject",
    "AI observes your choices",
    "You update Memory or create Playbooks to address gaps",
    "Next conversation benefits from the update",
    "Repeat — quality improves over time",
  ];
  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-800 dark:to-slate-800/60 rounded-2xl p-6 mb-6 border border-blue-100 dark:border-slate-700">
      <h4 className="font-semibold text-gray-900 dark:text-slate-100 mb-5 text-center text-sm uppercase tracking-widest">
        The Learning Loop
      </h4>
      <div className="flex flex-col items-center gap-0">
        {steps.map((step, i) => (
          <div key={i} className="flex flex-col items-center w-full max-w-sm">
            <div className="bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm text-center text-gray-700 dark:text-slate-200 shadow-sm w-full">
              {step}
            </div>
            {i < steps.length - 1 && (
              <div className="flex flex-col items-center my-0.5">
                <div className="w-px h-4 bg-blue-300 dark:bg-blue-600" />
                <ArrowRight className="h-3 w-3 text-blue-400 rotate-90" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function WhitePaperPage() {
  const [activeSection, setActiveSection] = useState("executive-summary");
  const [tocOpen, setTocOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );
    TOC.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3 md:py-4">
            <Link
              href="/"
              className="flex items-center space-x-2 text-gray-900 dark:text-slate-100 hover:opacity-90 transition-opacity"
            >
              <div className="relative w-6 h-6 md:w-8 md:h-8 flex-shrink-0">
                <Image src="/logo/logo.png" alt="El Ripley Logo" fill className="object-contain" priority />
              </div>
              <span className="text-lg md:text-xl font-bold">El Ripley</span>
            </Link>
            <nav className="flex items-center gap-2 sm:gap-3" aria-label="Page navigation">
              <Link
                href="/"
                className="text-gray-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm font-medium hidden sm:inline"
              >
                Home
              </Link>
              <span className="text-gray-300 dark:text-slate-600 hidden sm:inline">|</span>
              <Link
                href="/docs"
                className="text-gray-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm font-medium hidden sm:inline"
              >
                Docs
              </Link>
              <span className="text-gray-300 dark:text-slate-600 hidden sm:inline">|</span>
              <span className="text-blue-600 dark:text-blue-400 text-sm font-semibold">White Paper</span>
              <ThemeToggle />
            </nav>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 text-white py-14 sm:py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <BookOpen className="h-4 w-4" />
            White Paper · Version 1.0 · February 2026
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4">El Ripley White Paper</h1>
          <p className="text-lg sm:text-xl text-blue-100 max-w-2xl mx-auto">
            Reply to Facebook customers faster — AI learns from you.
          </p>
        </div>
      </div>

      {/* Key metrics bar */}
      <div className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { value: "63%", label: "Routine questions handled by AI", icon: Brain },
            { value: "~70%", label: "Time saved per week on replies", icon: TrendingUp },
            { value: "3–5×", label: "Increase in reply productivity", icon: Zap },
            { value: "98%", label: "Team satisfaction rate", icon: Users },
          ].map(({ value, label, icon: Icon }) => (
            <div key={value} className="text-center">
              <div className="flex justify-center mb-1">
                <Icon className="h-5 w-5 text-blue-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400">{value}</div>
              <div className="text-xs text-gray-500 dark:text-slate-400 mt-0.5 leading-tight">{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex gap-8 relative">
        {/* Sticky sidebar ToC — desktop */}
        <aside className="hidden lg:block w-64 flex-shrink-0">
          <div className="sticky top-20">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm p-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-slate-500 mb-3 px-1">
                Table of Contents
              </p>
              <nav className="space-y-0.5">
                {TOC.map(({ id, label }) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    className={`block text-sm px-3 py-1.5 rounded-lg transition-colors ${
                      activeSection === id
                        ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium"
                        : "text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    {label}
                  </a>
                ))}
              </nav>
            </div>
          </div>
        </aside>

        {/* Mobile ToC accordion */}
        <div className="lg:hidden w-full mb-6 fixed bottom-4 left-4 right-4 z-40">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-xl">
            <button
              onClick={() => setTocOpen((p) => !p)}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-gray-700 dark:text-slate-200"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-blue-500" /> Table of Contents
              </span>
              {tocOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </button>
            {tocOpen && (
              <div className="border-t border-gray-100 dark:border-slate-700 max-h-60 overflow-y-auto">
                {TOC.map(({ id, label }) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    onClick={() => setTocOpen(false)}
                    className={`block px-4 py-2 text-sm transition-colors ${
                      activeSection === id
                        ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium"
                        : "text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    {label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main content */}
        <main className="flex-1 min-w-0 pb-24 lg:pb-0">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-xl divide-y divide-gray-100 dark:divide-slate-800 overflow-hidden">
            {/* ── 1. Executive Summary ── */}
            <section className="px-6 sm:px-10 py-10" id="executive-summary">
              <SectionAnchor id="executive-summary" />
              <SectionTitle>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 text-sm font-bold flex-shrink-0">
                  1
                </span>
                Executive Summary
              </SectionTitle>
              <ProseP>
                El Ripley is an AI-powered assistant designed for Facebook Page operators and customer service teams. It
                sits alongside your existing workflow — not replacing your team, but amplifying their ability to respond
                faster, more consistently, and with less effort.
              </ProseP>
              <ProseP>
                The core philosophy is simple:{" "}
                <strong className="text-gray-900 dark:text-slate-100">you stay in control.</strong> El Ripley learns
                from how you reply, adapts to your brand voice, and progressively handles more conversations as trust
                builds. At any point, you can review, edit, or override any AI suggestion. When the AI encounters
                something it can't handle, it asks you for help — not the customer.
              </ProseP>
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl p-5 mb-4">
                <p className="text-sm font-semibold text-blue-700 dark:text-blue-300 mb-3 uppercase tracking-wide">
                  Core Positioning
                </p>
                <p className="text-gray-700 dark:text-slate-300 text-sm leading-relaxed">
                  El Ripley is not a chatbot. It is not a black box that talks to your customers. It is a smart
                  assistant that works <em>with</em> your team, learns from your decisions, and only automates what you
                  explicitly allow it to automate.
                </p>
              </div>
            </section>

            {/* ── 2. The Problem ── */}
            <section className="px-6 sm:px-10 py-10">
              <SectionAnchor id="the-problem" />
              <SectionTitle>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 text-sm font-bold flex-shrink-0">
                  2
                </span>
                The Problem
              </SectionTitle>
              <ProseP>
                Facebook Pages that serve customers face a compounding challenge:
              </ProseP>
              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                {[
                  {
                    icon: AlertCircle,
                    color: "red",
                    title: "Volume",
                    desc: "Every post generates comments. Every ad generates inquiries. A single page with moderate engagement can receive hundreds of messages and comments per day.",
                  },
                  {
                    icon: AlertCircle,
                    color: "orange",
                    title: "Consistency",
                    desc: "Multiple team members across shifts means inconsistent tone, conflicting information, and missed context — one agent quotes the wrong price, another forgets a promotion.",
                  },
                  {
                    icon: AlertCircle,
                    color: "yellow",
                    title: "Speed",
                    desc: "Customers expect near-instant replies. Facebook's own metrics penalize slow response times. Every minute of delay is a potential lost sale.",
                  },
                  {
                    icon: AlertCircle,
                    color: "purple",
                    title: "Repetition",
                    desc: "The vast majority of customer inquiries are variations of the same questions — pricing, shipping, returns, availability. Your team answers these hundreds of times.",
                  },
                ].map(({ icon: Icon, title, desc, color }) => (
                  <div
                    key={title}
                    className={`rounded-xl border p-4 ${
                      color === "red"
                        ? "border-red-100 dark:border-red-900/40 bg-red-50 dark:bg-red-900/10"
                        : color === "orange"
                        ? "border-orange-100 dark:border-orange-900/40 bg-orange-50 dark:bg-orange-900/10"
                        : color === "yellow"
                        ? "border-yellow-100 dark:border-yellow-900/40 bg-yellow-50 dark:bg-yellow-900/10"
                        : "border-purple-100 dark:border-purple-900/40 bg-purple-50 dark:bg-purple-900/10"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Icon
                        className={`h-4 w-4 ${
                          color === "red"
                            ? "text-red-500"
                            : color === "orange"
                            ? "text-orange-500"
                            : color === "yellow"
                            ? "text-yellow-500"
                            : "text-purple-500"
                        }`}
                      />
                      <span className="font-semibold text-sm text-gray-900 dark:text-slate-100">{title}</span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-slate-400 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
              <ProseP>
                Existing solutions — canned responses, rule-based bots, outsourced support — either frustrate customers
                with robotic interactions or fail to capture the nuance of real conversations.
              </ProseP>
            </section>

            {/* ── 3. Solution ── */}
            <section className="px-6 sm:px-10 py-10">
              <SectionAnchor id="solution" />
              <SectionTitle>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400 text-sm font-bold flex-shrink-0">
                  3
                </span>
                The El Ripley Solution
              </SectionTitle>
              <ProseP>El Ripley addresses these challenges with a layered approach:</ProseP>
              <DataTable
                headers={["Layer", "What it does", "Who controls it"]}
                rows={[
                  [
                    <strong key="d">Dashboard</strong>,
                    "Unified inbox for all Facebook messages and comments",
                    "You",
                  ],
                  [
                    <strong key="ai">AI Suggest Response</strong>,
                    "Generates reply suggestions in your brand voice",
                    "AI, reviewed by you",
                  ],
                  [
                    <strong key="r">Ripley (Management Agent)</strong>,
                    "Helps you set up, tune, and manage the AI",
                    "AI + You, collaboratively",
                  ],
                  [
                    <strong key="m">Memory & Playbooks</strong>,
                    "Stores your business knowledge and situational guidance",
                    "You, via Ripley",
                  ],
                  [
                    <strong key="e">Escalation System</strong>,
                    "AI asks for help when it encounters the unknown",
                    "AI initiates, you resolve",
                  ],
                  [
                    <strong key="a">Auto-Reply</strong>,
                    "AI sends replies automatically for approved scenarios",
                    "You enable, AI executes",
                  ],
                ]}
              />
              <ProseP>
                The transition from manual to automated is{" "}
                <strong className="text-gray-900 dark:text-slate-100">gradual, transparent, and reversible.</strong>
              </ProseP>
            </section>

            {/* ── 4. Product Overview ── */}
            <section className="px-6 sm:px-10 py-10">
              <SectionAnchor id="product-overview" />
              <SectionTitle>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 text-sm font-bold flex-shrink-0">
                  4
                </span>
                Product Overview
              </SectionTitle>
              <div className="grid sm:grid-cols-2 gap-6 mb-6">
                <div className="rounded-xl border border-green-100 dark:border-green-900/40 bg-green-50 dark:bg-green-900/10 p-5">
                  <p className="font-semibold text-green-700 dark:text-green-400 mb-3 text-sm uppercase tracking-wide">
                    What El Ripley Is
                  </p>
                  <BulletList
                    items={[
                      "A unified dashboard for Facebook Page messages and comments",
                      "An AI reply assistant that suggests responses in your voice",
                      "A management agent (Ripley) that helps configure and tune the AI",
                      "A knowledge system (Memory & Playbooks) that stores your business rules",
                      "An escalation system where AI asks you for help instead of guessing",
                    ]}
                  />
                </div>
                <div className="rounded-xl border border-red-100 dark:border-red-900/40 bg-red-50 dark:bg-red-900/10 p-5">
                  <p className="font-semibold text-red-600 dark:text-red-400 mb-3 text-sm uppercase tracking-wide">
                    What El Ripley Is Not
                  </p>
                  <ul className="space-y-2 text-sm text-gray-700 dark:text-slate-300">
                    {[
                      "Not a chatbot — doesn't directly talk to customers without your approval",
                      "Not a replacement for your team — it amplifies their capability",
                      "Not a one-size-fits-all solution — it learns your specific business",
                      "Not a black box — you can see exactly what the AI sees and why it suggests what it suggests",
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-0.5 text-red-400">✕</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <SubSection title="Who It's For">
                <DataTable
                  headers={["User", "Why El Ripley"]}
                  rows={[
                    ["Fanpage operators", "Manage customer inquiries across posts and messages at scale"],
                    ["Customer service teams", "Handle high-volume Facebook support efficiently"],
                    ["Small businesses", "Enterprise-level response quality without enterprise-level headcount"],
                    ["Agencies", "Manage multiple client pages with different brands and policies"],
                  ]}
                />
              </SubSection>
            </section>

            {/* ── 5. Dashboard ── */}
            <section className="px-6 sm:px-10 py-10">
              <SectionAnchor id="dashboard" />
              <SectionTitle>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 text-sm font-bold flex-shrink-0">
                  5
                </span>
                The Dashboard — Your Single Workspace
              </SectionTitle>
              <ProseP>
                The El Ripley dashboard is a three-panel interface designed to keep everything within reach:
              </ProseP>
              <div className="grid sm:grid-cols-3 gap-4 mb-8">
                {[
                  {
                    panel: "Left Panel",
                    title: "Conversation Feed",
                    icon: MessageCircle,
                    color: "blue",
                    items: [
                      "Filter by Messages, Comments, or All",
                      "Search across conversations",
                      "Unread status at a glance",
                      "Switch between pages",
                      "Real-time updates, no refresh needed",
                    ],
                  },
                  {
                    panel: "Middle Panel",
                    title: "Conversation View",
                    icon: BarChart3,
                    color: "purple",
                    items: [
                      "Read full conversation chronologically",
                      "Reply directly — type, attach, and send",
                      "Review AI suggestions",
                      "Like/dislike to train the AI",
                      "Ad context for ad-originated conversations",
                    ],
                  },
                  {
                    panel: "Right Panel",
                    title: "Ripley Agent",
                    icon: Brain,
                    color: "green",
                    items: [
                      "Natural language management interface",
                      "Query data and get insights",
                      "Update Memory & Playbooks",
                      "Handle escalations",
                      "Manage conversations directly",
                    ],
                  },
                ].map(({ panel, title, icon: Icon, color, items }) => (
                  <div
                    key={panel}
                    className={`rounded-xl border p-5 ${
                      color === "blue"
                        ? "border-blue-100 dark:border-blue-900/40 bg-blue-50 dark:bg-blue-900/10"
                        : color === "purple"
                        ? "border-purple-100 dark:border-purple-900/40 bg-purple-50 dark:bg-purple-900/10"
                        : "border-green-100 dark:border-green-900/40 bg-green-50 dark:bg-green-900/10"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Icon
                        className={`h-5 w-5 ${
                          color === "blue"
                            ? "text-blue-500"
                            : color === "purple"
                            ? "text-purple-500"
                            : "text-green-500"
                        }`}
                      />
                      <div>
                        <p className="text-[11px] text-gray-500 dark:text-slate-400 font-medium uppercase tracking-wide">
                          {panel}
                        </p>
                        <p className="font-semibold text-gray-900 dark:text-slate-100 text-sm">{title}</p>
                      </div>
                    </div>
                    <ul className="space-y-1.5">
                      {items.map((item, i) => (
                        <li key={i} className="flex items-start gap-1.5 text-xs text-gray-600 dark:text-slate-400">
                          <span className="mt-0.5 text-blue-400 flex-shrink-0">·</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-5 text-white">
                <p className="font-semibold mb-1">The Dashboard Is Free</p>
                <p className="text-sm text-blue-100">
                  The dashboard itself — inbox, conversation views, manual replies, search, filters — is free to use.
                  You can use El Ripley purely as a unified Facebook inbox at no cost. AI features are optional and
                  pay-as-you-go.
                </p>
              </div>
            </section>

            {/* ── 6. AI Suggest Response ── */}
            <section className="px-6 sm:px-10 py-10">
              <SectionAnchor id="ai-suggest" />
              <SectionTitle>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-violet-100 dark:bg-violet-900/50 text-violet-600 dark:text-violet-400 text-sm font-bold flex-shrink-0">
                  6
                </span>
                AI Suggest Response — Your Reply Partner
              </SectionTitle>
              <ProseP>
                The AI Suggest Response is the core intelligence of El Ripley. It reads a conversation, understands the
                context, and generates reply suggestions that match your brand voice and business rules.
              </ProseP>
              <SubSection title="How It Works">
                <StepBlock step="1" title="Context Assembly">
                  The AI gathers Page Memory (brand voice, products, policies, FAQs), User Memory (customer-specific
                  notes), Playbooks relevant to the situation, any active escalation instructions, and the recent
                  conversation history.
                </StepBlock>
                <StepBlock step="2" title="Reasoning">
                  The AI performs multi-turn internal reasoning: analyzes customer intent and emotional tone, checks
                  available information, identifies gaps, and decides whether to suggest a reply, ask for context, or
                  escalate.
                </StepBlock>
                <StepBlock step="3" title="Generation">
                  Generates 1–3 reply suggestions (configurable), each taking a slightly different approach — varying in
                  tone, level of detail, or angle. Every suggestion is ready-to-send as-is, in the customer's language,
                  in plain text.
                </StepBlock>
                <StepBlock step="4" title="Review & Send">
                  Suggestions appear in the conversation view. You select, edit, dismiss, or react with like/dislike to
                  help the AI learn your preferences.
                </StepBlock>
              </SubSection>
              <SubSection title="Triggering Suggestions">
                <DataTable
                  headers={["Trigger", "How it works", "Use case"]}
                  rows={[
                    ["Manual", "Click the lightbulb icon", "On-demand assistance"],
                    [
                      "Auto-suggest",
                      "AI generates suggestions when new messages arrive",
                      "Passive assistance — suggestions ready when you look",
                    ],
                    ["Auto-reply", "AI generates and sends the best suggestion automatically", "Full automation for routine conversations"],
                    ["Via Ripley", "Ask the management agent to trigger suggestions", "Testing and debugging"],
                  ]}
                />
              </SubSection>
              <SubSection title="What the AI Never Does">
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
                  <ul className="space-y-2.5">
                    {[
                      "Never fabricates information — if it doesn't know a price or policy, it says so or escalates",
                      "Never breaks character — once you set a brand voice, it maintains it consistently",
                      "Never overrides your decisions — respects and doesn't contradict your prior replies",
                      "Never stores customer data for training — conversations are used only for generating in-context suggestions",
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-slate-300">
                        <Shield className="h-4 w-4 mt-0.5 text-green-500 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </SubSection>
            </section>

            {/* ── 7. Ripley Agent ── */}
            <section className="px-6 sm:px-10 py-10">
              <SectionAnchor id="ripley-agent" />
              <SectionTitle>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-teal-100 dark:bg-teal-900/50 text-teal-600 dark:text-teal-400 text-sm font-bold flex-shrink-0">
                  7
                </span>
                Ripley — The Management Agent
              </SectionTitle>
              <ProseP>
                Ripley is the agent you talk to directly. While the AI Suggest Response handles customer conversations,
                Ripley handles <em>you</em> — helping you set up, manage, and optimize the entire system.
              </ProseP>
              <ProseP>
                Think of Ripley as your operations partner. You chat with Ripley in natural language, and Ripley
                executes complex management tasks on your behalf.
              </ProseP>
              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                {[
                  {
                    icon: BarChart3,
                    title: "Data Exploration",
                    examples: [
                      '"Show me the most commented posts this week"',
                      '"What are the top questions customers ask?"',
                      '"How many unread messages do I have?"',
                    ],
                  },
                  {
                    icon: Brain,
                    title: "Memory Management",
                    examples: [
                      '"Update our return policy to 30 days"',
                      '"Add our new product: Widget Pro, $49.99"',
                      '"Set brand voice to friendly and casual"',
                    ],
                  },
                  {
                    icon: BookOpen,
                    title: "Playbook Management",
                    examples: [
                      '"Create a playbook for bulk pricing"',
                      '"Update the competitor comparison playbook"',
                      '"Show me all active playbooks"',
                    ],
                  },
                  {
                    icon: AlertCircle,
                    title: "Escalation Handling",
                    examples: [
                      '"Show me open escalations"',
                      '"The price for Product X is $29.99"',
                      '"Close all resolved escalations"',
                    ],
                  },
                ].map(({ icon: Icon, title, examples }) => (
                  <div
                    key={title}
                    className="rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 p-4"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Icon className="h-4 w-4 text-teal-500" />
                      <span className="font-semibold text-sm text-gray-900 dark:text-slate-100">{title}</span>
                    </div>
                    <ul className="space-y-1.5">
                      {examples.map((ex, i) => (
                        <li
                          key={i}
                          className="text-xs bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg px-3 py-1.5 text-gray-600 dark:text-slate-300 font-mono"
                        >
                          {ex}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <SubSection title="How Ripley Communicates">
                <BulletList
                  items={[
                    "Direct and concise — no fluff, no unnecessary pleasantries",
                    "Technically accurate — prioritizes correctness over comfort",
                    "Proactive — creates task lists, asks clarifying questions, reports progress",
                    "Transparent — you can see Ripley's reasoning, tools used, and data queried",
                  ]}
                />
              </SubSection>
            </section>

            {/* ── 8. Memory & Playbooks ── */}
            <section className="px-6 sm:px-10 py-10">
              <SectionAnchor id="memory-playbooks" />
              <SectionTitle>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 text-sm font-bold flex-shrink-0">
                  8
                </span>
                Memory & Playbooks — Teaching AI Your Business
              </SectionTitle>
              <ProseP>
                The quality of AI suggestions depends entirely on how well the AI understands your business. El Ripley
                uses a two-tier knowledge system:
              </ProseP>
              <SubSection title="Tier 1 — Page Memory (Always Active)">
                <ProseP>
                  Page Memory is the foundational knowledge for each Facebook Page — always loaded into context for
                  every conversation. Think of it as the AI&apos;s training manual.
                </ProseP>
                <DataTable
                  headers={["Section", "Purpose", "Example"]}
                  rows={[
                    [
                      <strong key="bv">Brand Voice</strong>,
                      "How the AI should communicate",
                      '"Friendly, professional, use "we", emoji OK in casual conversations"',
                    ],
                    [
                      <strong key="prod">Products</strong>,
                      "Your product catalog with details",
                      '"Widget Pro — $49.99, available in blue/red/green, ships 2–3 days"',
                    ],
                    [
                      <strong key="pol">Policies</strong>,
                      "Business rules",
                      '"Returns within 30 days, free shipping over $50, no refunds on sale items"',
                    ],
                    [
                      <strong key="faq">FAQ</strong>,
                      "Common questions and approved answers",
                      '"Q: Do you ship internationally? A: Yes, to 25 countries."',
                    ],
                    [
                      <strong key="ins">Instructions</strong>,
                      "Special directives",
                      '"Always ask for order number before looking up an issue"',
                    ],
                    [
                      <strong key="esc">Escalation Policy</strong>,
                      "When to ask for help",
                      '"Escalate if: custom pricing, quality complaint, refund over $100"',
                    ],
                    [
                      <strong key="blk">Block Policy</strong>,
                      "When to stop suggesting",
                      '"Block if: obvious spam, automated messages, test conversations"',
                    ],
                  ]}
                />
              </SubSection>
              <SubSection title="Tier 2 — Playbooks (Situationally Active)">
                <ProseP>
                  While Page Memory is always present, Playbooks activate only when relevant — providing specific
                  guidance for specific situations.
                </ProseP>
                <DataTable
                  headers={["Playbook", "Situation", "Guidance"]}
                  rows={[
                    [
                      "Price Negotiation",
                      "Customer asks for discount or lower price",
                      "Don't negotiate on listed prices. Offer code SAVE10 for first-time buyers. Escalate if they insist.",
                    ],
                    [
                      "Competitor Comparison",
                      "Customer mentions competitor product",
                      "Acknowledge competitor. Highlight free shipping and 30-day returns. Don't bash competitors.",
                    ],
                    [
                      "Out of Stock",
                      "Customer asks about unavailable product",
                      "Apologize, offer to notify when restocked. Suggest similar products if available.",
                    ],
                    [
                      "Complaint Handling",
                      "Customer expresses frustration",
                      "Empathize first. Ask for order number. Don't make promises about compensation — escalate.",
                    ],
                  ]}
                />
              </SubSection>
              <SubSection title="The Learning Loop">
                <LearningLoop />
                <ProseP>
                  This is not black-box machine learning. Every improvement is{" "}
                  <strong className="text-gray-900 dark:text-slate-100">explicit</strong> — you make a change, and you
                  see the result. There is no hidden model drift, no unexplainable behavior changes. The AI&apos;s
                  knowledge is fully inspectable and fully editable at all times.
                </ProseP>
              </SubSection>
            </section>

            {/* ── 9. Escalation ── */}
            <section className="px-6 sm:px-10 py-10">
              <SectionAnchor id="escalation" />
              <SectionTitle>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400 text-sm font-bold flex-shrink-0">
                  9
                </span>
                Escalation System — The Safety Net
              </SectionTitle>
              <ProseP>
                Instead of guessing when uncertain, the AI asks for help. The escalation system is what makes El Ripley
                trustworthy at scale.
              </ProseP>
              <SubSection title="How Escalation Works">
                {[
                  {
                    n: "1",
                    title: "AI detects uncertainty",
                    desc: "During suggestion generation, the AI realizes it lacks information, faces a policy conflict, or encounters a situation outside its playbooks.",
                  },
                  {
                    n: "2",
                    title: "AI creates an escalation",
                    desc: 'It writes a clear description of what it needs — e.g. "Customer asking about bulk pricing. No bulk pricing in Page Memory. Need approved discount tiers." — and assigns a priority level.',
                  },
                  {
                    n: "3",
                    title: "You receive a notification",
                    desc: "Escalations appear in the Escalations page with full context: the conversation, the AI's question, and a link back to the thread.",
                  },
                  {
                    n: "4",
                    title: "You respond",
                    desc: 'You reply directly in the escalation thread. Your response is delivered to the AI.',
                  },
                  {
                    n: "5",
                    title: "AI reads your response",
                    desc: "On the next suggestion trigger for that conversation, the AI sees your answer and incorporates it into its reply.",
                  },
                  {
                    n: "6",
                    title: "Escalation closes",
                    desc: "Once resolved, the escalation is archived. After resolving, you can update Memory or create a Playbook to prevent the same escalation in the future.",
                  },
                ].map(({ n, title, desc }) => (
                  <StepBlock key={n} step={n} title={title}>
                    {desc}
                  </StepBlock>
                ))}
              </SubSection>
              <SubSection title="Escalation Priorities">
                <DataTable
                  headers={["Priority", "Meaning", "Example"]}
                  rows={[
                    ["Low", "Nice-to-know, no urgency", '"Customer mentioned they\'re a returning buyer — apply loyalty discount?"'],
                    ["Normal", "Needs answer for good response", '"Customer asking about product availability — not in my memory"'],
                    ["High", "Blocking customer experience", '"Customer received wrong item, asking for resolution"'],
                    ["Urgent", "Immediate attention required", '"Customer threatening public complaint, situation escalating"'],
                  ]}
                />
              </SubSection>
            </section>

            {/* ── 10. Progressive Automation ── */}
            <section className="px-6 sm:px-10 py-10">
              <SectionAnchor id="progressive-automation" />
              <SectionTitle>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-cyan-100 dark:bg-cyan-900/50 text-cyan-600 dark:text-cyan-400 text-sm font-bold flex-shrink-0">
                  10
                </span>
                Progressive Automation — From Assist to Autopilot
              </SectionTitle>
              <ProseP>
                El Ripley is designed for a journey, not a switch. You move through stages at your own pace:
              </ProseP>
              <div className="space-y-4 mb-6">
                {[
                  {
                    stage: "Stage 1",
                    title: "Dashboard Only",
                    badge: "Free",
                    badgeColor: "green",
                    desc: "Use El Ripley as a unified inbox. All Facebook messages and comments in one place. Reply manually. No AI involved.",
                    value: "Single workspace instead of juggling Facebook's native tools. Search, filter, and manage across all your pages.",
                  },
                  {
                    stage: "Stage 2",
                    title: "AI Assist",
                    badge: "On-Demand",
                    badgeColor: "blue",
                    desc: "Enable AI suggestions but trigger them manually. Click the lightbulb icon, review suggestions, edit if needed, and send.",
                    value: "Faster replies. Consistent tone. No need to look up product details — the AI has them ready.",
                  },
                  {
                    stage: "Stage 3",
                    title: "Auto-Suggest",
                    badge: "Passive",
                    badgeColor: "purple",
                    desc: "Enable auto-suggest. When new messages arrive, the AI generates suggestions in the background. When you open a conversation, they're waiting.",
                    value: "Reduced effort. Instead of crafting replies, you're reviewing and selecting. Throughput increases dramatically.",
                  },
                  {
                    stage: "Stage 4",
                    title: "Auto-Reply",
                    badge: "Selective",
                    badgeColor: "orange",
                    desc: "For conversations where AI consistently performs well, enable auto-reply. The AI generates and sends automatically without waiting for your review.",
                    value: "True automation for routine work. Simple questions handled instantly, 24/7.",
                  },
                  {
                    stage: "Stage 5",
                    title: "Full Automation",
                    badge: "Mature",
                    badgeColor: "red",
                    desc: "For mature setups with comprehensive Memory and Playbooks. The AI handles the majority of conversations autonomously, escalating what it doesn't know.",
                    value: "Maximum efficiency. Customers get instant, accurate replies around the clock. Your team handles only conversations that genuinely need human judgment.",
                  },
                ].map(({ stage, title, badge, badgeColor, desc, value }) => (
                  <div
                    key={stage}
                    className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800/30 p-5"
                  >
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <span className="text-xs text-gray-500 dark:text-slate-400 font-medium">{stage}</span>
                        <h4 className="font-semibold text-gray-900 dark:text-slate-100">{title}</h4>
                      </div>
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${
                          badgeColor === "green"
                            ? "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300"
                            : badgeColor === "blue"
                            ? "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300"
                            : badgeColor === "purple"
                            ? "bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300"
                            : badgeColor === "orange"
                            ? "bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300"
                            : "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300"
                        }`}
                      >
                        {badge}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-slate-400 mb-2">{desc}</p>
                    <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                      <Zap className="h-3.5 w-3.5 inline mr-1" />
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* ── 11. Quality Control ── */}
            <section className="px-6 sm:px-10 py-10">
              <SectionAnchor id="quality-control" />
              <SectionTitle>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 text-sm font-bold flex-shrink-0">
                  11
                </span>
                Quality Control & Trust
              </SectionTitle>
              <SubSection title="Built-In Quality Safeguards">
                <DataTable
                  headers={["Safeguard", "What it prevents"]}
                  rows={[
                    [
                      <strong key="1">No fabrication rule</strong>,
                      "AI never makes up prices, availability, or policies. If uncertain, it escalates.",
                    ],
                    [
                      <strong key="2">Language matching</strong>,
                      "AI always replies in the customer's language — no awkward language switches.",
                    ],
                    [
                      <strong key="3">Consistency enforcement</strong>,
                      "AI maintains one persona/voice throughout a conversation — no personality shifts.",
                    ],
                    [
                      <strong key="4">Deduplication</strong>,
                      "If a conversation hasn't changed since last suggestion, AI skips re-generation — no spam.",
                    ],
                    [
                      <strong key="5">Conversation blocking</strong>,
                      "You can exclude specific conversations from AI suggestions entirely.",
                    ],
                    [
                      <strong key="6">Plain text output</strong>,
                      "Suggestions are always clean plain text — no markdown artifacts in Facebook replies.",
                    ],
                  ]}
                />
              </SubSection>
              <SubSection title="Trust Through Transparency">
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
                  <p className="text-sm font-medium text-gray-900 dark:text-slate-100 mb-3">You can always:</p>
                  <ul className="space-y-2">
                    {[
                      "See what the AI knows — every piece of Memory and every Playbook is readable and editable",
                      "See how the AI thinks — reasoning steps, tool calls, and decisions are logged",
                      "See what the AI did — full history of every suggestion, reaction, and auto-reply",
                      "Change what the AI does — update Memory or Playbooks and see the immediate effect",
                      "Stop what the AI does — disable auto-reply, block conversations, or delete knowledge at any time",
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-slate-300">
                        <CheckCircle className="h-4 w-4 mt-0.5 text-emerald-500 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </SubSection>
            </section>

            {/* ── 12. Pricing ── */}
            <section className="px-6 sm:px-10 py-10">
              <SectionAnchor id="pricing" />
              <SectionTitle>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-pink-100 dark:bg-pink-900/50 text-pink-600 dark:text-pink-400 text-sm font-bold flex-shrink-0">
                  12
                </span>
                Pricing Model
              </SectionTitle>
              <ProseP>El Ripley follows a transparent, consumption-based pricing model:</ProseP>
              <div className="grid sm:grid-cols-3 gap-4 mb-6">
                {[
                  {
                    title: "Free — Always",
                    color: "green",
                    items: [
                      "The dashboard and unified inbox",
                      "Manual replies to messages and comments",
                      "Conversation search, filters, and management",
                      "All Facebook Page connection and sync features",
                    ],
                  },
                  {
                    title: "Pay-As-You-Go",
                    color: "blue",
                    items: [
                      "AI suggestion generation",
                      "Ripley agent conversations",
                      "Auto-suggest and auto-reply",
                    ],
                  },
                  {
                    title: "Free Credits to Start",
                    color: "purple",
                    items: [
                      "New users receive free credits",
                      "No credit card required",
                      "No commitment",
                      "Explore AI features before deciding",
                    ],
                  },
                ].map(({ title, color, items }) => (
                  <div
                    key={title}
                    className={`rounded-xl border p-5 ${
                      color === "green"
                        ? "border-green-200 dark:border-green-900/40 bg-green-50 dark:bg-green-900/10"
                        : color === "blue"
                        ? "border-blue-200 dark:border-blue-900/40 bg-blue-50 dark:bg-blue-900/10"
                        : "border-purple-200 dark:border-purple-900/40 bg-purple-50 dark:bg-purple-900/10"
                    }`}
                  >
                    <p
                      className={`font-semibold text-sm mb-3 ${
                        color === "green"
                          ? "text-green-700 dark:text-green-400"
                          : color === "blue"
                          ? "text-blue-700 dark:text-blue-400"
                          : "text-purple-700 dark:text-purple-400"
                      }`}
                    >
                      {title}
                    </p>
                    <ul className="space-y-1.5">
                      {items.map((item, i) => (
                        <li key={i} className="flex items-start gap-1.5 text-xs text-gray-600 dark:text-slate-400">
                          <CheckCircle
                            className={`h-3.5 w-3.5 mt-0.5 flex-shrink-0 ${
                              color === "green"
                                ? "text-green-500"
                                : color === "blue"
                                ? "text-blue-500"
                                : "text-purple-500"
                            }`}
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                <p className="font-semibold text-gray-900 dark:text-slate-100 mb-2">Why This Model</p>
                <ProseP className="text-sm !mb-0">
                  We believe the dashboard should be a utility, not a product. You shouldn&apos;t pay for a better inbox.
                  The value of El Ripley is in AI assistance — and you should only pay for that value when you use it.
                  This model also aligns with progressive automation: in Stage 1 you pay nothing; as you use more AI
                  features, you pay proportionally.
                </ProseP>
              </div>
            </section>

            {/* ── 13. Getting Started ── */}
            <section className="px-6 sm:px-10 py-10">
              <SectionAnchor id="getting-started" />
              <SectionTitle>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 text-sm font-bold flex-shrink-0">
                  13
                </span>
                Getting Started
              </SectionTitle>
              <ProseP>Getting started with El Ripley takes minutes, not days:</ProseP>
              <div className="space-y-3 mb-6">
                {[
                  {
                    n: "1",
                    title: "Sign in with Facebook",
                    desc: "No new account to create. Sign in with your Facebook account and grant access to the Pages you want to manage. El Ripley uses Facebook's official OAuth — your credentials are never stored by us.",
                  },
                  {
                    n: "2",
                    title: "Sync your data",
                    desc: "El Ripley automatically syncs your pages' posts, messages, and comments. Your inbox is ready immediately.",
                  },
                  {
                    n: "3",
                    title: "Use the dashboard (free)",
                    desc: "Start managing your conversations from the unified inbox. Reply to messages and comments directly. This is free and always will be.",
                  },
                  {
                    n: "4",
                    title: "Add AI when ready",
                    desc: "Open a conversation, click the lightbulb icon, review the suggestions, select, edit, or dismiss. Free credits are provided — no card needed.",
                  },
                  {
                    n: "5",
                    title: "Teach the AI your business",
                    desc: "Chat with Ripley to set up your brand voice, product catalog, pricing, policies, escalation rules, and playbooks for specific situations.",
                  },
                  {
                    n: "6",
                    title: "Scale at your pace",
                    desc: "As you see the AI performing well, gradually enable auto-suggest, then auto-reply for routine conversations. Monitor quality through Suggest Response History and escalations.",
                  },
                ].map(({ n, title, desc }) => (
                  <StepBlock key={n} step={n} title={title}>
                    {desc}
                  </StepBlock>
                ))}
              </div>
            </section>

            {/* ── 14. Roadmap ── */}
            <section className="px-6 sm:px-10 py-10">
              <SectionAnchor id="roadmap" />
              <SectionTitle>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-400 text-sm font-bold flex-shrink-0">
                  14
                </span>
                Product Roadmap & Vision
              </SectionTitle>
              <SubSection title="Where We Are">
                <ProseP>
                  El Ripley currently supports Facebook Pages — Messenger conversations and post/ad comments. The core
                  product is stable and in active use by early adopters.
                </ProseP>
              </SubSection>
              <SubSection title="Where We're Going">
                <div className="grid sm:grid-cols-2 gap-4 mb-6">
                  {[
                    {
                      icon: MessageCircle,
                      title: "Multi-Platform Expansion",
                      desc: "Facebook Pages are the starting point. The architecture is designed to extend to Instagram, WhatsApp Business, and other messaging platforms.",
                    },
                    {
                      icon: Users,
                      title: "Team Collaboration",
                      desc: "Enhanced features for multi-agent teams — assignment rules, team performance dashboards, shared playbooks, and role-based access control.",
                    },
                    {
                      icon: BarChart3,
                      title: "Advanced Analytics",
                      desc: "Deeper insights into customer sentiment trends, response quality metrics, AI performance benchmarking, and conversation volume forecasting.",
                    },
                    {
                      icon: Settings,
                      title: "API & Integrations",
                      desc: "Open APIs for integrating with CRM, e-commerce, and helpdesk systems. Connect your order database so the AI can look up real-time order status.",
                    },
                  ].map(({ icon: Icon, title, desc }) => (
                    <div
                      key={title}
                      className="rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 p-4"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className="h-4 w-4 text-sky-500" />
                        <span className="font-semibold text-sm text-gray-900 dark:text-slate-100">{title}</span>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-slate-400 leading-relaxed">{desc}</p>
                    </div>
                  ))}
                </div>
              </SubSection>
              <div className="bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl p-6 text-white">
                <p className="font-bold text-lg mb-3">The Vision</p>
                <p className="text-blue-100 text-sm leading-relaxed mb-4">
                  We believe the future of customer service is not AI replacing humans or humans ignoring AI. It&apos;s
                  a collaboration where:
                </p>
                <ul className="space-y-2 mb-4">
                  {[
                    "AI handles the volume, consistency, and speed",
                    "Humans handle the judgment, empathy, and strategy",
                    "The boundary between the two shifts naturally over time as trust builds",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-blue-50">
                      <CheckCircle className="h-4 w-4 mt-0.5 text-blue-300 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-blue-100">
                  El Ripley is the platform for that collaboration. Not a chatbot. Not a helpdesk. A working partnership
                  between your team and AI — where you&apos;re always in control, the AI always learns from you, and
                  customers always get fast, accurate, human-quality replies.
                </p>
              </div>
            </section>

            {/* Contact */}
            <section className="px-6 sm:px-10 py-10 bg-gray-50 dark:bg-slate-900/50">
              <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-4">Contact</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { label: "Website", value: "elripley.com", href: "https://elripley.com" },
                  {
                    label: "Facebook",
                    value: "facebook.com/elripley.ai.assistant",
                    href: "https://www.facebook.com/elripley.ai.assistant",
                  },
                  {
                    label: "Messenger",
                    value: "m.me/elripley.ai.assistant",
                    href: "https://m.me/elripley.ai.assistant",
                  },
                  { label: "Support", value: "support@elripley.com", href: "mailto:support@elripley.com" },
                ].map(({ label, value, href }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("mailto") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 hover:border-blue-300 dark:hover:border-blue-600 transition-colors group"
                  >
                    <div>
                      <p className="text-xs text-gray-500 dark:text-slate-400">{label}</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {value}
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                  </a>
                ))}
              </div>
            </section>
          </div>

          {/* Back to top */}
          <div className="mt-6 text-center">
            <a
              href="#executive-summary"
              className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 rotate-90" /> Back to top
            </a>
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 mt-0 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
          >
            ← Back to Home
          </Link>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            &copy; {new Date().getFullYear()} El Ripley. All rights reserved.
          </p>
          <p className="text-xs text-gray-400 dark:text-slate-500 italic">
            El Ripley — Reply faster. AI learns from you. You stay in control.
          </p>
        </div>
      </footer>
    </div>
  );
}
