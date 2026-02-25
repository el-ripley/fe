"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import ProtectedRoute from "../../../components/ProtectedRoute";

/**
 * Transactions are now shown directly on the Credit Management (billing) page.
 * Redirect old /dashboard/billing/transactions links to /dashboard/billing.
 */
function TransactionsRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/dashboard/billing");
  }, [router]);
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center">
      <div className="text-center text-gray-500 dark:text-slate-400">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-gray-300 dark:border-slate-600 border-t-blue-500 mx-auto mb-3" />
        <p className="text-sm">Redirecting...</p>
      </div>
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <TransactionsRedirect />
    </ProtectedRoute>
  );
}
