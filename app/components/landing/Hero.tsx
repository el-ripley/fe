"use client";

import { MessageCircle } from "lucide-react";
import { loginWithFacebook } from "../../../lib/auth";
import { trackLead } from "../../../lib/facebook-pixel";

export default function Hero() {
  return (
    <section className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Text column */}
          <div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-gray-900 dark:text-white mb-4">
              Reply to Facebook customers faster — AI learns from you.
            </h1>
            <p className="text-base sm:text-lg text-gray-600 dark:text-slate-300 mb-6 max-w-xl">
              For Fanpages and CS teams: AI suggests replies in your voice, you review or edit and send. When you&apos;re ready, turn on auto-reply for simple questions — you stay in control.
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <button
                type="button"
                onClick={() => {
                trackLead();
                loginWithFacebook();
              }}
                className="inline-flex items-center justify-center rounded-lg px-6 py-3 text-sm sm:text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
              >
                <MessageCircle className="h-5 w-5 mr-2" />
                <span>Sign in with Facebook to try free</span>
              </button>
              <a
                href="#solution"
                className="text-sm text-gray-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 underline-offset-4 hover:underline"
              >
                See how it works
              </a>
            </div>
          </div>

          {/* Visual column */}
          <div className="mt-10 md:mt-0">
            <div className="relative max-w-md w-full ml-auto">
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-700 p-4 sm:p-6">
                {/* Header strip */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold">
                      ER
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                        El Ripley Support
                      </p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">Facebook Page</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-gray-100 dark:bg-slate-700 px-2.5 py-1 text-[11px] font-medium text-gray-600 dark:text-slate-300">
                    12 open conversations
                  </span>
                </div>

                {/* Conversation bubbles */}
                <div className="space-y-3">
                  <div className="max-w-xs rounded-lg bg-gray-50 dark:bg-slate-700 px-3 py-2 text-sm text-gray-700 dark:text-slate-200">
                    Customer: &ldquo;Do you support cash on delivery for this product?&rdquo;
                  </div>
                  <div className="max-w-xs rounded-lg bg-purple-50 dark:bg-purple-900/30 px-3 py-2 text-sm text-purple-900 dark:text-purple-100 border border-purple-100 dark:border-purple-800">
                    <p className="text-[11px] font-semibold uppercase tracking-wide mb-1">
                      AI suggestion
                    </p>
                    <p>
                      &ldquo;Yes, we support cash on delivery in most areas. Send your address and I&apos;ll check and confirm options for you.&rdquo;
                    </p>
                  </div>
                  <div className="flex justify-end">
                    <div className="max-w-xs rounded-lg bg-blue-600 px-3 py-2 text-sm text-white">
                      <p className="text-[11px] font-semibold uppercase tracking-wide mb-1 opacity-80">
                        You (approved &amp; sent)
                      </p>
                      <p>
                        &ldquo;Yes, we do offer COD. Send your address and I&apos;ll confirm availability.&rdquo;
                      </p>
                    </div>
                  </div>
                </div>

                {/* Approval controls */}
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    className="rounded-md border border-gray-200 dark:border-slate-600 px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-slate-200 hover:border-gray-300 dark:hover:border-slate-500 hover:bg-gray-50 dark:hover:bg-slate-700"
                  >
                    Edit &amp; send
                  </button>
                  <button
                    type="button"
                    className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    Approve &amp; send
                  </button>
                </div>
              </div>

              {/* Floating badge */}
              <div className="absolute -top-4 -left-2">
                <div className="rounded-full bg-slate-900 dark:bg-slate-100 text-slate-100 dark:text-slate-900 px-3 py-1 text-[10px] font-medium shadow-md">
                  AI handling 63% of routine questions
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
