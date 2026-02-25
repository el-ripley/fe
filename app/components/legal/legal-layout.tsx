import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "../ui/theme-toggle";

interface LegalLayoutProps {
  children: ReactNode;
}

export function LegalLayout({ children }: LegalLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950">
      <header className="sticky top-0 z-50 border-b border-gray-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3 md:py-4">
            <Link
              href="/"
              className="flex items-center space-x-2 text-gray-900 dark:text-slate-100 hover:opacity-90 transition-opacity"
              aria-label="Back to El Ripley home"
            >
              <div className="relative w-6 h-6 md:w-8 md:h-8 flex-shrink-0">
                <Image
                  src="/logo/logo.png"
                  alt="El Ripley Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <span className="text-lg md:text-xl font-bold">El Ripley</span>
            </Link>
            <nav className="flex items-center gap-2" aria-label="Legal page navigation">
              <Link
                href="/"
                className="text-gray-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm font-medium"
              >
                Home
              </Link>
              <span className="text-gray-300 dark:text-slate-600">|</span>
              <Link
                href="/docs"
                className="text-gray-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm font-medium"
              >
                Docs
              </Link>
              <span className="text-gray-300 dark:text-slate-600">|</span>
              <Link
                href="/privacy"
                className="text-gray-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm font-medium"
              >
                Privacy
              </Link>
              <span className="text-gray-300 dark:text-slate-600">|</span>
              <Link
                href="/terms"
                className="text-gray-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm font-medium"
              >
                Terms
              </Link>
              <ThemeToggle />
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-8 md:p-12">
          {children}
        </div>
      </main>

      <footer className="border-t border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
            >
              ← Back to Home
            </Link>
            <p className="text-sm text-gray-500 dark:text-slate-400">
              &copy; {new Date().getFullYear()} El Ripley. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
