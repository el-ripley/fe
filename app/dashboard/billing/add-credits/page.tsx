"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";

import ProtectedRoute from "../../../components/ProtectedRoute";
import { DashboardHeader } from "../../../components/dashboard/header/dashboard-header";

const TOPUP_OPTIONS = [
  { amount: "10.00", label: "$10.00" },
  { amount: "20.00", label: "$20.00" },
  { amount: "50.00", label: "$50.00" },
  { amount: "100.00", label: "$100.00" },
] as const;

function SelectAmountContent() {
  const router = useRouter();
  const [customAmount, setCustomAmount] = useState("");
  const [selectedTopupAmount, setSelectedTopupAmount] = useState("10.00");

  const displayAmount = customAmount || selectedTopupAmount;
  const amountNum = parseFloat(displayAmount);
  const MIN_AMOUNT = 10;
  const isValidAmount = amountNum >= MIN_AMOUNT;

  const handleContinue = () => {
    if (!isValidAmount) return;
    const params = new URLSearchParams({ amount: displayAmount });
    router.push(`/dashboard/billing/add-credits/payment-method?${params.toString()}`);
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
            <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
          </Link>
          <h1 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
            Top-up credits
          </h1>
        </div>

        <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 md:p-6 space-y-4 md:space-y-6">
          <div>
            <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-slate-200 mb-2 md:mb-3">
              Select top-up amount
            </label>
            <div className="grid gap-2 md:gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
              {TOPUP_OPTIONS.map((option) => (
                <button
                  key={option.amount}
                  type="button"
                  onClick={() => {
                    setSelectedTopupAmount(option.amount);
                    setCustomAmount("");
                  }}
                  className={`rounded-lg border px-3 py-2 md:px-4 md:py-3 text-xs md:text-sm font-medium transition-colors ${
                    selectedTopupAmount === option.amount && !customAmount
                      ? "border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-300"
                      : "border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 text-gray-400 dark:text-slate-500 text-sm">
            <span className="flex-1 h-px bg-gray-200 dark:bg-slate-700" />
            <span>OR</span>
            <span className="flex-1 h-px bg-gray-200 dark:bg-slate-700" />
          </div>

          <div>
            <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
              Enter custom amount (USD)
            </label>
            <input
              type="number"
              min={10}
              step="0.01"
              value={customAmount}
              onChange={(e) => {
                setCustomAmount(e.target.value);
                setSelectedTopupAmount("");
              }}
              placeholder="25.00"
              className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-950/60 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:border-blue-500 focus:outline-none [appearance:textfield] [-moz-appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">Minimum: $10</p>
          </div>

          <div className="flex justify-start">
            <button
              type="button"
              onClick={handleContinue}
              disabled={!isValidAmount}
              className="rounded-lg bg-blue-600 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Chose payment methods
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AddCreditsSelectAmountPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <SelectAmountContent />
    </ProtectedRoute>
  );
}
