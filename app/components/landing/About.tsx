"use client";

import { MessageCircle, Facebook, MessageSquare } from "lucide-react";
import { loginWithFacebook } from "../../../lib/auth";
import { trackLead, trackContact } from "../../../lib/facebook-pixel";

const FANPAGE_URL = "https://www.facebook.com/elripley.ai.assistant";
const MESSENGER_URL = "https://m.me/elripley.ai.assistant";

export default function About() {
  return (
    <section id="contact" className="py-20 bg-gray-50 dark:bg-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* CTA block */}
        <div className="text-center mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Ready to reply less, focus more?
          </h2>
          <p className="text-lg text-gray-600 dark:text-slate-300 mb-8">
            AI learns from you and suggests in your voice — you stay in control. Free trial, no card required.
          </p>
          <button
            type="button"
            onClick={() => {
              trackLead();
              loginWithFacebook();
            }}
            className="inline-flex items-center justify-center rounded-lg px-8 py-4 text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
          >
            <MessageCircle className="h-5 w-5 mr-2" />
            <span>Sign in with Facebook to try free</span>
          </button>
        </div>

        {/* Contact block — card style */}
        <div className="border-t border-gray-200 dark:border-slate-700 pt-10">
          <p className="text-center text-sm font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-4">
            Contact us
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
            <a
              href={FANPAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackContact()}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-3 text-sm font-medium text-gray-700 dark:text-slate-200 shadow-sm hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
            >
              <Facebook className="h-5 w-5 shrink-0" />
              <span>Facebook Page</span>
            </a>
            <a
              href={MESSENGER_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackContact()}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-3 text-sm font-medium text-gray-700 dark:text-slate-200 shadow-sm hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
            >
              <MessageSquare className="h-5 w-5 shrink-0" />
              <span>Messenger</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
