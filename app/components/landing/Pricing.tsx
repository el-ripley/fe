"use client";

import { useEffect, useRef } from "react";
import { Zap, Sparkles, Inbox } from "lucide-react";
import { trackViewContent } from "../../../lib/facebook-pixel";

export default function Pricing() {
  const sectionRef = useRef<HTMLElement>(null);
  const hasTracked = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || hasTracked.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry?.isIntersecting && !hasTracked.current) {
          hasTracked.current = true;
          trackViewContent({ content_name: "Pricing" });
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="pricing"
      className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-950"
    >
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white text-center mb-4">
          Simple, transparent pricing
        </h2>
        <p className="text-lg text-gray-600 dark:text-slate-300 text-center mb-10 max-w-2xl mx-auto">
          The dashboard is free. You only pay when you use AI.
        </p>

        {/* Free: dashboard & inbox */}
        <div className="rounded-2xl border-2 border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/20 p-6 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="rounded-lg bg-green-100 dark:bg-green-900/30 p-2">
              <Inbox className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Dashboard &amp; inbox — free</h3>
          </div>
          <p className="text-sm text-gray-600 dark:text-slate-300 mb-0">
            Use the El Ripley dashboard as your single place to see all messages and comments from every Facebook Page you manage. Reply right there — no cost. This is always free.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 mb-12">
          <div className="rounded-2xl border border-gray-200 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/50 p-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="rounded-lg bg-green-100 dark:bg-green-900/30 p-2">
                <Sparkles className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Start free (AI)</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-slate-300">
              New users get free credits to try AI suggestions — no card, no commitment. See how the AI learns from you and suggests replies.
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/50 p-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="rounded-lg bg-blue-100 dark:bg-blue-900/30 p-2">
                <Zap className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Pay as you go (AI only)</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-slate-300">
              After your free credits, you only pay when you use AI. Everything else — dashboard, inbox, manual replies — stays free. No subscriptions.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 dark:border-slate-700 bg-gradient-to-br from-gray-50 to-white dark:from-slate-800 dark:to-slate-900 p-6 sm:p-8">
          <p className="text-center text-sm font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-3">
            Powered by
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/4/4d/OpenAI_Logo.svg"
              alt="OpenAI"
              className="h-6 w-auto object-contain opacity-90"
              width={120}
              height={24}
            />
          </div>
          <p className="text-center text-sm text-gray-600 dark:text-slate-300 mt-3 max-w-xl mx-auto">
            El Ripley uses OpenAI&apos;s frontier models to deliver fast, accurate reply suggestions. You get the same powerful AI that powers leading products worldwide.
          </p>
        </div>
      </div>
    </section>
  );
}
