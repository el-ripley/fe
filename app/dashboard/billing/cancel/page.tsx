"use client";

import Link from "next/link";

import ProtectedRoute from "../../../components/ProtectedRoute";
import { DashboardHeader } from "../../../components/dashboard/header/dashboard-header";

function CancelContent() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">
      <DashboardHeader />

      <main className="max-w-2xl mx-auto px-4 md:px-8 py-6 md:py-8">
        <div className="rounded-2xl border border-yellow-500/40 bg-yellow-500/10 p-4 md:p-8 text-center">
          <div className="mb-4 md:mb-6">
            <div className="mx-auto w-12 h-12 md:w-16 md:h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mb-3 md:mb-4">
              <svg
                className="w-6 h-6 md:w-8 md:h-8 text-yellow-600 dark:text-yellow-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h1 className="text-xl md:text-3xl font-semibold text-gray-900 dark:text-white mb-2">
              Payment cancelled
            </h1>
            <p className="text-sm md:text-base text-gray-500 dark:text-slate-400">
              You have cancelled the payment process. No charges were made.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-2 md:gap-3 justify-center">
            <Link
              href="/dashboard/billing/add-credits"
              className="rounded-lg bg-blue-600 px-4 py-2 md:px-6 md:py-3 text-xs md:text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              Add Credits again
            </Link>
            <Link
              href="/dashboard/billing"
              className="rounded-lg border border-gray-200 dark:border-slate-700 px-4 py-2 md:px-6 md:py-3 text-xs md:text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            >
              Back to Billing
            </Link>
            <Link
              href="/dashboard"
              className="rounded-lg border border-gray-200 dark:border-slate-700 px-4 py-2 md:px-6 md:py-3 text-xs md:text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            >
              Back to dashboard
            </Link>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-8 rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Need help?
          </h3>
          <div className="space-y-2 md:space-y-3 text-xs md:text-sm text-gray-500 dark:text-slate-400">
            <p>
              • You can retry payment at any time
            </p>
            <p>
              • No charges are made when you cancel payment
            </p>
            <p>
              • If you encounter technical issues, please contact support
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CancelPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <CancelContent />
    </ProtectedRoute>
  );
}

