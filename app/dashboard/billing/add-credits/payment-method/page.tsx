"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, Suspense } from "react";

import ProtectedRoute from "../../../../components/ProtectedRoute";
import { DashboardHeader } from "../../../../components/dashboard/header/dashboard-header";
import {
  useCreateTopupCheckoutMutation,
  useCreatePolarCheckoutMutation,
} from "@/lib/store/api";
import { API_CONFIG } from "@/lib/config";
import { customToast } from "@/lib/utils/toast";
import { getErrorMessage } from "@/lib/utils/errorHandler";

/** Set to true to re-enable Stripe / Credit Card. */
const STRIPE_CREDIT_CARD_ENABLED = false;

/** Set to true to enable Polar (international payment, pay-what-you-want). */
const POLAR_ENABLED = true;

type PaymentMethod = "stripe" | "bank_transfer" | "polar";

function PaymentMethodContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const amountParam = searchParams.get("amount");
  const amountNum = useMemo(() => {
    const n = parseFloat(amountParam || "0");
    return Number.isFinite(n) && n > 0 ? n : 0;
  }, [amountParam]);
  const amountDisplay = amountNum > 0 ? amountNum.toFixed(2) : "0.00";

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>("polar");
  const [createTopupCheckout, { isLoading: isLoadingStripe }] =
    useCreateTopupCheckoutMutation();
  const [createPolarCheckout, { isLoading: isLoadingPolar }] =
    useCreatePolarCheckoutMutation();
  const isLoading = isLoadingStripe || isLoadingPolar;

  const getSuccessUrl = () => {
    const baseUrl = API_CONFIG.FRONTEND_URL || (typeof window !== "undefined" ? window.location.origin : "");
    return `${baseUrl}/dashboard/billing/success`;
  };

  const getCancelUrl = () => {
    const baseUrl = API_CONFIG.FRONTEND_URL || (typeof window !== "undefined" ? window.location.origin : "");
    return `${baseUrl}/dashboard/billing/cancel`;
  };

  const handleContinue = async () => {
    if (!selectedMethod || amountNum <= 0) {
      customToast.error("Please select a payment method.");
      return;
    }

    if (selectedMethod === "bank_transfer") {
      const params = new URLSearchParams({ amount_usd: amountDisplay });
      router.push(`/dashboard/billing/sepay?${params.toString()}`);
      return;
    }

    const checkoutPayload = {
      amount_usd: amountDisplay,
      success_url: getSuccessUrl(),
      cancel_url: getCancelUrl(),
    };

    if (selectedMethod === "polar") {
      try {
        const result = await createPolarCheckout(checkoutPayload).unwrap();
        if (result.checkout_url) {
          window.location.href = result.checkout_url;
        }
      } catch (error) {
        customToast.error(
          getErrorMessage(error, "Failed to create Polar checkout. Please try again.")
        );
      }
      return;
    }

    // Stripe
    try {
      const result = await createTopupCheckout(checkoutPayload).unwrap();
      if (result.checkout_url) {
        window.location.href = result.checkout_url;
      }
    } catch (error) {
      customToast.error(
        getErrorMessage(error, "Failed to create checkout session. Please try again.")
      );
    }
  };

  const MIN_AMOUNT_USD = 10;
  if (amountNum <= 0 || amountNum < MIN_AMOUNT_USD) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">
        <DashboardHeader />
        <main className="max-w-4xl mx-auto px-4 md:px-8 py-8">
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-6 text-center">
            <p className="text-amber-700 dark:text-amber-200 font-medium">
              {amountNum <= 0 ? "Invalid or missing amount." : `Minimum amount is $${MIN_AMOUNT_USD}.`}
            </p>
            <Link
              href="/dashboard/billing/add-credits"
              className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Select amount
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">
      <DashboardHeader />

      <main className="max-w-4xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6 md:space-y-8">
        <div className="flex items-center gap-2 md:gap-3">
          <Link
            href="/dashboard/billing/add-credits"
            className="rounded-lg border border-gray-200 dark:border-slate-700 p-1.5 md:p-2 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors text-xs md:text-sm"
            aria-label="Back"
          >
            ← BACK
          </Link>
          <h1 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
            PAYMENT METHOD
          </h1>
        </div>

        <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 md:p-6 space-y-4 md:space-y-6">
          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 md:px-4 md:py-3">
            <p className="text-xs md:text-sm font-medium text-amber-700 dark:text-amber-200">
              Amount to pay: <span className="text-gray-900 dark:text-white">${amountDisplay} USD</span>
            </p>
          </div>

          <div>
            <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-slate-200 mb-2 md:mb-3">
              SELECT PAYMENT METHOD
            </label>
            <div className="space-y-2 md:space-y-3">
              <label
                className={`flex items-start gap-2 md:gap-3 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-900/40 p-3 md:p-4 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-500/10 ${
                  POLAR_ENABLED
                    ? "cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-800/60"
                    : "cursor-not-allowed opacity-50 pointer-events-none"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="polar"
                  checked={selectedMethod === "polar"}
                  onChange={() => setSelectedMethod("polar")}
                  disabled={!POLAR_ENABLED}
                  className="mt-1 h-4 w-4 border-gray-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <p className="text-sm md:text-base font-medium text-gray-900 dark:text-white">International Payment (Polar)</p>
                  <p className="text-xs md:text-sm text-gray-500 dark:text-slate-400 mt-0.5">
                    Credit card — pay-what-you-want (min $10, max $10,000)
                  </p>
                  <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">(Polar)</p>
                </div>
              </label>
              <label
                className={`flex items-start gap-2 md:gap-3 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-900/40 p-3 md:p-4 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-500/10 ${
                  STRIPE_CREDIT_CARD_ENABLED
                    ? "cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-800/60"
                    : "cursor-not-allowed opacity-50 pointer-events-none"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="stripe"
                  checked={selectedMethod === "stripe"}
                  onChange={() => setSelectedMethod("stripe")}
                  disabled={!STRIPE_CREDIT_CARD_ENABLED}
                  className="mt-1 h-4 w-4 border-gray-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <p className="text-sm md:text-base font-medium text-gray-900 dark:text-white">Credit Card (Stripe)</p>
                  <p className="text-xs md:text-sm text-gray-500 dark:text-slate-400 mt-0.5">
                    Visa, Mastercard, American Express — International payment
                  </p>
                  <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">(Stripe)</p>
                </div>
              </label>
              <label className="flex items-start gap-2 md:gap-3 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-900/40 p-3 md:p-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-800/60 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-500/10">
                <input
                  type="radio"
                  name="payment"
                  value="bank_transfer"
                  checked={selectedMethod === "bank_transfer"}
                  onChange={() => setSelectedMethod("bank_transfer")}
                  className="mt-1 h-4 w-4 border-gray-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <p className="text-sm md:text-base font-medium text-gray-900 dark:text-white">Bank Transfer (Vietnam)</p>
                  <p className="text-xs md:text-sm text-gray-500 dark:text-slate-400 mt-0.5">
                    QR Code or manual bank transfer
                  </p>
                  <p className="text-sm text-green-600 dark:text-green-400 mt-1">✓ Recommended for Vietnamese users.</p>
                </div>
              </label>
            </div>
          </div>

          <button
            type="button"
            onClick={handleContinue}
            disabled={!selectedMethod || isLoading}
            className="w-full rounded-lg bg-blue-600 px-4 py-2 md:px-6 md:py-3 text-xs md:text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Redirecting..." : "CONTINUE TO PAYMENT →"}
          </button>
        </div>
      </main>
    </div>
  );
}

function PaymentMethodContentWrapper() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">
        <DashboardHeader />
        <main className="max-w-4xl mx-auto px-4 md:px-8 py-8">
          <div className="text-center text-gray-500 dark:text-slate-400">Loading...</div>
        </main>
      </div>
    }>
      <PaymentMethodContent />
    </Suspense>
  );
}

export default function PaymentMethodPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <PaymentMethodContentWrapper />
    </ProtectedRoute>
  );
}
