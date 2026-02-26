"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { ThemeToggle } from "../components/ui/theme-toggle";
import {
  Github,
  Mail,
  Phone,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Download,
  Globe,
  MapPin,
  Briefcase,
  Code2,
  Layers,
  Terminal,
  Cpu,
  Database,
  Cloud,
  Star,
} from "lucide-react";
import { CONTENT, type Lang } from "./content";

// ──────────────────────────────────────────────────────────
// Section anchor helpers (same pattern as White Paper page)
// ──────────────────────────────────────────────────────────
function SectionAnchor({ id }: { id: string }) {
  return <span id={id} className="-mt-24 pt-24 block" aria-hidden />;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100 mb-6">
      {children}
    </h2>
  );
}

function ProseP({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`text-gray-700 dark:text-slate-300 leading-relaxed mb-4 ${className}`}>
      {children}
    </p>
  );
}

// ──────────────────────────────────────────────────────────
// Language toggle
// ──────────────────────────────────────────────────────────
function LangToggle({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div
      className="inline-flex items-center rounded-full border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 p-0.5 text-sm font-medium select-none"
      role="group"
      aria-label="Language selector"
    >
      {(["en", "vi"] as Lang[]).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={`px-3 py-1 rounded-full transition-all duration-150 ${
            lang === l
              ? "bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm"
              : "text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200"
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

// ──────────────────────────────────────────────────────────
// Skill category icon map
// ──────────────────────────────────────────────────────────
const SKILL_ICONS: Record<string, React.ReactNode> = {
  Languages: <Code2 className="h-4 w-4" />,
  Ngôn_ngữ: <Code2 className="h-4 w-4" />,
  "AI & ML": <Cpu className="h-4 w-4" />,
  "Vector & Graph DBs": <Database className="h-4 w-4" />,
  "Vector & Graph DB": <Database className="h-4 w-4" />,
  "Databases & Messaging": <Database className="h-4 w-4" />,
  "Cơ sở dữ liệu & Messaging": <Database className="h-4 w-4" />,
  Frameworks: <Layers className="h-4 w-4" />,
  "DevOps & Tools": <Cloud className="h-4 w-4" />,
};

function getSkillIcon(category: string) {
  return SKILL_ICONS[category] ?? <Terminal className="h-4 w-4" />;
}

// ──────────────────────────────────────────────────────────
// Main page component
// ──────────────────────────────────────────────────────────
export default function AboutPage() {
  const [lang, setLang] = useState<Lang>("en");
  const [activeSection, setActiveSection] = useState("story");
  const [tocOpen, setTocOpen] = useState(false);
  const [fadeKey, setFadeKey] = useState(0);

  const c = CONTENT[lang];

  // Fade animation when language switches
  const handleLangChange = (l: Lang) => {
    setLang(l);
    setFadeKey((k) => k + 1);
  };

  // Highlight active TOC item on scroll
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
    c.toc.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [c.toc]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-slate-100">
      {/* ── Header ── */}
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
                href="/white-paper"
                className="text-gray-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm font-medium hidden sm:inline"
              >
                White Paper
              </Link>
              <span className="text-gray-300 dark:text-slate-600 hidden sm:inline">|</span>
              <span className="text-blue-600 dark:text-blue-400 text-sm font-semibold">About</span>
              <LangToggle lang={lang} setLang={handleLangChange} />
              <ThemeToggle />
            </nav>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 text-white py-14 sm:py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-10">
            {/* Avatar placeholder */}
            <div className="flex-shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-3xl font-bold text-white/90 shadow-lg">
              DQ
            </div>

            <div className="text-center sm:text-left flex-1">
              <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-3 py-1 text-sm font-medium mb-3">
                <MapPin className="h-3.5 w-3.5" />
                Vietnam
                <span className="mx-1 opacity-50">·</span>
                <span className="text-green-300 font-semibold">{c.hero.available}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-1">{c.hero.name}</h1>
              <p className="text-blue-200 text-lg font-medium mb-3">{c.hero.title}</p>
              <p className="text-blue-100 text-base sm:text-lg max-w-2xl leading-relaxed mb-5">
                {c.hero.tagline}
              </p>

              {/* Social links */}
              <div className="flex flex-wrap justify-center sm:justify-start gap-3">
                <a
                  href="mailto:dungdq3@gmail.com"
                  className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  dungdq3@gmail.com
                </a>
                <a
                  href="https://github.com/el-ripley"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                >
                  <Github className="h-4 w-4" />
                  GitHub
                </a>
                <a
                  href="https://elripley.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                >
                  <Globe className="h-4 w-4" />
                  elripley.com
                </a>
                <a
                  href="tel:0932335774"
                  className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  0932 335 774
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Mobile TOC toggle ── */}
      <div className="lg:hidden border-b border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <button
          onClick={() => setTocOpen(!tocOpen)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-gray-700 dark:text-slate-200"
        >
          <span>Table of Contents</span>
          {tocOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        {tocOpen && (
          <nav className="px-4 pb-4 space-y-1">
            {c.toc.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setTocOpen(false)}
                className={`block py-1.5 text-sm transition-colors ${
                  activeSection === id
                    ? "text-blue-600 dark:text-blue-400 font-medium"
                    : "text-gray-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
                }`}
              >
                {label}
              </a>
            ))}
          </nav>
        )}
      </div>

      {/* ── Main layout: sidebar + content ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex gap-10">
        {/* Sidebar TOC */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <div className="sticky top-24">
            <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-3">
              Contents
            </p>
            <nav className="space-y-1">
              {c.toc.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className={`block py-1.5 px-2 rounded-md text-sm transition-colors ${
                    activeSection === id
                      ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium"
                      : "text-gray-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {label}
                </a>
              ))}
            </nav>

            {/* Download CV card */}
            <div className="mt-8 p-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">
              <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-widest mb-3">
                CV
              </p>
              <a
                href="https://github.com/el-ripley"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 font-medium hover:underline mb-2"
              >
                <Download className="h-3.5 w-3.5" />
                {c.contact.downloadLabel}
              </a>
              <a
                href="mailto:dungdq3@gmail.com"
                className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 font-medium hover:underline"
              >
                <Mail className="h-3.5 w-3.5" />
                {c.contact.talkLabel}
              </a>
            </div>
          </div>
        </aside>

        {/* Content */}
        <main
          key={fadeKey}
          className="flex-1 min-w-0 animate-in fade-in duration-300"
        >
          {/* ── 1. My Story ── */}
          <section className="mb-14">
            <SectionAnchor id="story" />
            <SectionTitle>{c.story.sectionTitle}</SectionTitle>
            {c.story.paragraphs.map((p, i) => (
              <ProseP key={i}>{p}</ProseP>
            ))}
          </section>

          {/* ── 2. What I Built ── */}
          <section className="mb-14">
            <SectionAnchor id="projects" />
            <SectionTitle>{c.projects.sectionTitle}</SectionTitle>
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-5 top-0 bottom-0 w-px bg-gray-200 dark:bg-slate-700 hidden sm:block" />

              <div className="space-y-6">
                {c.projects.items.map((project) => (
                  <div key={project.id} className="relative flex gap-5 sm:gap-8">
                    {/* Timeline dot */}
                    <div className="hidden sm:flex flex-col items-center flex-shrink-0">
                      <div
                        className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-2 shadow-sm ${
                          project.featured
                            ? "bg-blue-600 border-blue-600 text-white"
                            : "bg-white dark:bg-slate-900 border-gray-300 dark:border-slate-600 text-gray-500 dark:text-slate-400"
                        }`}
                      >
                        {project.featured ? <Star className="h-4 w-4" /> : <Briefcase className="h-4 w-4" />}
                      </div>
                    </div>

                    {/* Card */}
                    <div
                      className={`flex-1 rounded-2xl border p-5 sm:p-6 shadow-sm transition-shadow hover:shadow-md ${
                        project.featured
                          ? "border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/40 dark:to-purple-950/40"
                          : "border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      }`}
                    >
                      {/* Card header */}
                      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">
                              {project.title}
                            </h3>
                            <span
                              className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                                project.featured
                                  ? "bg-blue-600 text-white"
                                  : "bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300"
                              }`}
                            >
                              {project.tag}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-gray-400 dark:text-slate-500">
                            {project.period}
                          </p>
                        </div>

                        {/* External links */}
                        {project.links && project.links.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {project.links.map((link) => (
                              <a
                                key={link.label}
                                href={link.url}
                                target={link.url.startsWith("http") ? "_blank" : undefined}
                                rel={link.url.startsWith("http") ? "noopener noreferrer" : undefined}
                                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                              >
                                <ExternalLink className="h-3 w-3" />
                                {link.label}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>

                      <p className="text-gray-600 dark:text-slate-400 text-sm mb-4 leading-relaxed">
                        {project.description}
                      </p>

                      {/* Bullets */}
                      <ul className="space-y-1.5 mb-4">
                        {project.bullets.map((b, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-slate-300">
                            <ArrowRight className="h-3.5 w-3.5 mt-0.5 text-blue-500 flex-shrink-0" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Tech tags */}
                      <div className="flex flex-wrap gap-1.5">
                        {project.tech.map((t) => (
                          <span
                            key={t}
                            className="inline-block text-xs px-2 py-0.5 rounded-md bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 font-mono"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── 3. How I Build ── */}
          <section className="mb-14">
            <SectionAnchor id="philosophy" />
            <SectionTitle>{c.philosophy.sectionTitle}</SectionTitle>
            <ProseP className="mb-6">{c.philosophy.intro}</ProseP>
            <div className="grid sm:grid-cols-2 gap-4">
              {c.philosophy.items.map((item, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-sm"
                >
                  <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ── 4. Technical Skills ── */}
          <section className="mb-14">
            <SectionAnchor id="skills" />
            <SectionTitle>{c.skills.sectionTitle}</SectionTitle>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {c.skills.groups.map((group) => (
                <div
                  key={group.category}
                  className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-sm"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-blue-500">{getSkillIcon(group.category)}</span>
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-200 uppercase tracking-wide">
                      {group.category}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {group.skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-block text-xs px-2 py-1 rounded-md bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ── 5. What I'm Looking For ── */}
          <section className="mb-14">
            <SectionAnchor id="looking-for" />
            <SectionTitle>{c.lookingFor.sectionTitle}</SectionTitle>
            <ProseP className="mb-6">{c.lookingFor.intro}</ProseP>
            <div className="grid sm:grid-cols-3 gap-4 mb-6">
              {c.lookingFor.items.map((item, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-sm"
                >
                  <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {c.lookingFor.roles.map((role) => (
                <span
                  key={role}
                  className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  {role}
                </span>
              ))}
            </div>
          </section>

          {/* ── 6. Contact ── */}
          <section className="mb-10">
            <SectionAnchor id="contact" />
            <SectionTitle>{c.contact.sectionTitle}</SectionTitle>
            <div className="rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
              <p className="text-gray-700 dark:text-slate-300 leading-relaxed mb-6 text-lg">
                {c.contact.cta}
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="mailto:dungdq3@gmail.com"
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg px-5 py-2.5 text-sm transition-colors shadow-sm"
                >
                  <Mail className="h-4 w-4" />
                  {c.contact.talkLabel}
                </a>
                <a
                  href="https://github.com/el-ripley"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-300 font-semibold rounded-lg px-5 py-2.5 text-sm transition-colors shadow-sm"
                >
                  <Download className="h-4 w-4" />
                  {c.contact.downloadLabel}
                </a>
                <a
                  href="tel:0932335774"
                  className="inline-flex items-center gap-2 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-300 font-semibold rounded-lg px-5 py-2.5 text-sm transition-colors shadow-sm"
                >
                  <Phone className="h-4 w-4" />
                  0932 335 774
                </a>
                <a
                  href="https://elripley.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-300 font-semibold rounded-lg px-5 py-2.5 text-sm transition-colors shadow-sm"
                >
                  <ExternalLink className="h-4 w-4" />
                  elripley.com
                </a>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-6 mt-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-gray-500 dark:text-slate-400">
          <Link href="/" className="flex items-center gap-2 font-semibold text-gray-700 dark:text-slate-200 hover:opacity-80 transition-opacity">
            <div className="relative w-5 h-5 flex-shrink-0">
              <Image src="/logo/logo.png" alt="El Ripley Logo" fill className="object-contain" />
            </div>
            El Ripley
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Home</Link>
            <Link href="/white-paper" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">White Paper</Link>
            <Link href="/docs" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Docs</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
