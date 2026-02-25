"use client";

import Link from "next/link";
import { useState } from "react";

import ProtectedRoute from "../../../components/ProtectedRoute";
import { DashboardHeader } from "../../../components/dashboard/header/dashboard-header";
import { useCreateTopupCheckoutMutation } from "@/lib/store/api";
import { API_CONFIG } from "@/lib/config";
import { customToast } from "@/lib/utils/toast";
import { getErrorMessage } from "@/lib/utils/errorHandler";
import { trackInitiateCheckout } from "@/lib/facebook-pixel";

const TOPUP_OPTIONS = [
  { amount: "5.00", label: "$5.00" },
  { amount: "10.00", label: "$10.00" },
  { amount: "20.00", label: "$20.00" },
  { amount: "50.00", label: "$50.00" },
  { amount: "100.00", label: "$100.00" },
] as const;

function CheckoutContent() {
  const [customAmount, setCustomAmount] = useState("");
  const [selectedTopupAmount, setSelectedTopupAmount] = useState("10.00");

  const [createTopupCheckout, { isLoading }] =
    useCreateTopupCheckoutMutation();

  const getSuccessUrl = () => {
    const baseUrl = API_CONFIG.FRONTEND_URL || window.location.origin;
    return `${baseUrl}/dashboard/billing/success`;
  };

  const getCancelUrl = () => {
    const baseUrl = API_CONFIG.FRONTEND_URL || window.location.origin;
    return `${baseUrl}/dashboard/billing/cancel`;
  };

  const handleTopupCheckout = async () => {
    const amount = customAmount || selectedTopupAmount;
    const amountNum = parseFloat(amount);

    if (!amountNum || amountNum <= 0) {
      customToast.error("Please enter a valid amount.");
      return;
    }

    trackInitiateCheckout(amountNum);

    try {
      const result = await createTopupCheckout({
        amount_usd: amountNum.toFixed(2),
        success_url: getSuccessUrl(),
        cancel_url: getCancelUrl(),
      }).unwrap();

      if (result.checkout_url) {
        window.location.href = result.checkout_url;
      }
    } catch (error) {
      customToast.error(
        getErrorMessage(error, "Failed to create checkout session. Please try again.")
      );
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">
      <DashboardHeader />

      <main className="max-w-4xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6 md:space-y-8">
        <div className="flex items-center gap-2 md:gap-3">
          <Link
            href="/dashboard/billing"
            className="rounded-lg border border-gray-200 dark:border-slate-700 p-1.5 md:p-2 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Back"
          >
            ←
          </Link>
          <div className="min-w-0">
            <p className="text-xs md:text-sm text-gray-500 dark:text-slate-400 uppercase tracking-wide">
              Checkout
            </p>
            <h1 className="text-xl md:text-3xl font-semibold text-gray-900 dark:text-white">
              Top-up Credits
            </h1>
            <p className="mt-1 text-xs md:text-sm text-gray-500 dark:text-slate-400">
              Buy credits to continue using the service.
            </p>
          </div>
        </div>

        {/* Topup Form */}
        <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 md:p-6">
          <div className="space-y-4 md:space-y-6">
              <div>
                <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-slate-200 mb-2 md:mb-3">
                  Select top-up amount
                </label>
                <div className="grid gap-2 md:gap-3 grid-cols-2 sm:grid-cols-3">
                  {TOPUP_OPTIONS.map((option) => (
                    <button
                      key={option.amount}
                      onClick={() => {
                        setSelectedTopupAmount(option.amount);
                        setCustomAmount("");
                      }}
                      disabled={isLoading}
                      className={`rounded-lg border px-3 py-2 md:px-4 md:py-3 text-xs md:text-sm font-medium transition-colors disabled:opacity-50 ${
                        selectedTopupAmount === option.amount &&
                        !customAmount
                          ? "border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-300"
                          : "border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                  Or enter custom amount (USD)
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    setSelectedTopupAmount("");
                  }}
                  placeholder="Enter amount (e.g. 25.00)"
                  disabled={isLoading}
                  className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-950/60 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:border-blue-500 focus:outline-none disabled:opacity-50"
                />
                <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">
                  Minimum amount: $0.01
                </p>
              </div>

              <div className="rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/40 p-4">
                <p className="text-xs text-gray-500 dark:text-slate-400 mb-2">
                  Top-up credits will be added to your current balance.
                </p>
                <p className="text-sm text-gray-600 dark:text-slate-300">
                  Amount:{" "}
                  <span className="font-medium">
                    ${customAmount || selectedTopupAmount}
                  </span>
                </p>
              </div>

            <button
              onClick={handleTopupCheckout}
              disabled={isLoading || (!customAmount && !selectedTopupAmount)}
              className="w-full rounded-lg bg-blue-600 px-4 py-2 md:px-6 md:py-3 text-xs md:text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isLoading ? "Processing..." : "Continue to payment"}
            </button>
          </div>
        </div>

        {/* Info Section */}
        <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 md:p-6">
          <h3 className="text-base md:text-lg font-semibold text-gray-900 dark:text-white mb-3 md:mb-4">
            Payment information
          </h3>
          <div className="space-y-2 md:space-y-3 text-xs md:text-sm text-gray-500 dark:text-slate-400">
            <p>
              • Payment is securely processed via Stripe
            </p>
            <p>
              • You will be redirected to Stripe&apos;s payment page
            </p>
            <p>
              • After successful payment, credits will be added to your account
            </p>
            <p>
              • You can cancel at any time during the payment process
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <CheckoutContent />
    </ProtectedRoute>
  );
}

