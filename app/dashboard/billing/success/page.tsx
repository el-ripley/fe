"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Suspense } from "react";

import ProtectedRoute from "../../../components/ProtectedRoute";
import { DashboardHeader } from "../../../components/dashboard/header/dashboard-header";
import { useGetBalanceQuery } from "@/lib/store/api";
import { customToast } from "@/lib/utils/toast";
import { trackPurchase } from "@/lib/facebook-pixel";

function SuccessContent() {
  const { data: balanceData, refetch: refetchBalance } = useGetBalanceQuery();
  const hasShownToast = useRef(false);

  useEffect(() => {
    refetchBalance();
    trackPurchase();
    if (!hasShownToast.current) {
      hasShownToast.current = true;
      customToast.success("Payment successful! Credits have been added to your account.");
    }
  }, [refetchBalance]);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">
      <DashboardHeader />

      <main className="max-w-2xl mx-auto px-4 md:px-8 py-6 md:py-8">
        <div className="rounded-2xl border border-green-500/40 bg-green-500/10 p-4 md:p-8 text-center">
          <div className="mb-4 md:mb-6">
            <div className="mx-auto w-12 h-12 md:w-16 md:h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-3 md:mb-4">
              <svg
                className="w-6 h-6 md:w-8 md:h-8 text-green-600 dark:text-green-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-xl md:text-3xl font-semibold text-gray-900 dark:text-white mb-2">
              Payment successful!
            </h1>
            <p className="text-sm md:text-base text-gray-500 dark:text-slate-400">
              Credits have been added to your account.
            </p>
          </div>

          {balanceData && (
            <div className="rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-3 md:p-4 mb-4 md:mb-6">
              <p className="text-xs md:text-sm text-gray-500 dark:text-slate-400 mb-1">Current balance</p>
              <p className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
                ${parseFloat(balanceData.balance_usd || "0").toFixed(2)}
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 md:gap-3 justify-center">
            <Link
              href="/dashboard/billing"
              className="rounded-lg bg-blue-600 px-4 py-2 md:px-6 md:py-3 text-xs md:text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              View transactions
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
        <div className="mt-6 md:mt-8 rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 md:p-6">
          <h3 className="text-base md:text-lg font-semibold text-gray-900 dark:text-white mb-3 md:mb-4">
            Next steps
          </h3>
          <div className="space-y-2 md:space-y-3 text-xs md:text-sm text-gray-500 dark:text-slate-400">
            <p>
              • Your credits are ready to use
            </p>
            <p>
              • You can view transaction details in the Billing section
            </p>
            <p>
              • If you have any questions, please contact support
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <Suspense fallback={
        <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Loading...</h2>
          </div>
        </div>
      }>
        <SuccessContent />
      </Suspense>
    </ProtectedRoute>
  );
}

