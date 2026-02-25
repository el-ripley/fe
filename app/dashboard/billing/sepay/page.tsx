"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useEffect, useMemo, Suspense } from "react";

import ProtectedRoute from "../../../components/ProtectedRoute";
import { DashboardHeader } from "../../../components/dashboard/header/dashboard-header";
import { useGetSePayTopupInfoQuery, useGetBalanceQuery } from "@/lib/store/api";
import { getErrorMessage } from "@/lib/utils/errorHandler";

function SePayTopupContent() {
  const searchParams = useSearchParams();
  const amountUsdParam = searchParams.get("amount_usd");
  const initialUsd = useMemo(() => {
    const n = parseFloat(amountUsdParam || "0");
    return Number.isFinite(n) && n > 0 ? n : 0;
  }, [amountUsdParam]);

  const [amount, setAmount] = useState<number>(100000);
  const [amountInput, setAmountInput] = useState<string>("100000");
  const [initializedFromUsd, setInitializedFromUsd] = useState(false);

  const {
    data: topupInfo,
    isLoading: isTopupInfoLoading,
    error: topupInfoError,
  } = useGetSePayTopupInfoQuery();

  // Prefill VND from amount_usd when coming from Add Credits flow
  useEffect(() => {
    if (!topupInfo || initializedFromUsd || initialUsd <= 0) return;
    const vnd = Math.round(initialUsd * topupInfo.exchange_rate_vnd_per_usd);
    const clamped = Math.max(
      topupInfo.min_amount_vnd,
      Math.min(topupInfo.max_amount_vnd, vnd)
    );
    setAmount(clamped);
    setAmountInput(String(clamped));
    setInitializedFromUsd(true);
  }, [topupInfo, initialUsd, initializedFromUsd]);

  const { refetch: refetchBalance } = useGetBalanceQuery();

  // Generate QR code URL
  const qrUrl = useMemo(() => {
    if (!topupInfo) return "";

    const isValidAmount =
      amount >= topupInfo.min_amount_vnd &&
      amount <= topupInfo.max_amount_vnd;

    if (!isValidAmount) return "";

    const baseUrl = "https://qr.sepay.vn/img";
    const params = new URLSearchParams({
      acc: topupInfo.account_number,
      bank: topupInfo.bank_code,
      amount: amount.toString(),
      des: topupInfo.transfer_content,
    });
    return `${baseUrl}?${params.toString()}`;
  }, [topupInfo, amount]);

  // Validation
  const isBelowMinimum = useMemo(() => {
    if (!topupInfo) return false;
    return amount > 0 && amount < topupInfo.min_amount_vnd;
  }, [topupInfo, amount]);

  const isValidAmount = useMemo(() => {
    if (!topupInfo) return false;
    return (
      amount >= topupInfo.min_amount_vnd &&
      amount <= topupInfo.max_amount_vnd
    );
  }, [topupInfo, amount]);

  const amountUsd = useMemo(() => {
    if (!topupInfo) return "0.00";
    return (amount / topupInfo.exchange_rate_vnd_per_usd).toFixed(2);
  }, [topupInfo, amount]);

  // Handle amount input change
  const handleAmountChange = (value: string) => {
    setAmountInput(value);
    const numValue = parseInt(value.replace(/[^0-9]/g, ""), 10);
    if (!isNaN(numValue)) {
      setAmount(numValue);
    } else {
      setAmount(0);
    }
  };

  // Format VND for display
  const formatVND = (value: number) => {
    return value.toLocaleString("vi-VN");
  };

  useEffect(() => {
    // Refetch balance periodically to detect when credits are added
    const interval = setInterval(() => {
      refetchBalance();
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [refetchBalance]);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">
      <DashboardHeader />

      <main className="max-w-4xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6 md:space-y-8">
        <div className="flex items-center gap-2 md:gap-3">
          <Link
            href={amountUsdParam ? `/dashboard/billing/add-credits/payment-method?amount=${encodeURIComponent(amountUsdParam)}` : "/dashboard/billing"}
            className="rounded-lg border border-gray-200 dark:border-slate-700 p-1.5 md:p-2 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors text-xs md:text-sm"
          >
            ← BACK
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
              BANK TRANSFER
            </h1>
            <p className="mt-1 text-xs md:text-sm text-gray-500 dark:text-slate-400">
              Top up credits via Vietnamese bank transfer (VND).
            </p>
          </div>
        </div>

        {isTopupInfoLoading ? (
          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-8">
            <div className="h-64 animate-pulse" />
          </div>
        ) : topupInfoError ? (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-red-600 dark:text-red-300">
            <p className="font-medium">Error loading top-up information</p>
            <p className="text-sm mt-1">
              {getErrorMessage(
                topupInfoError,
                "Failed to load information. Please try again."
              )}
            </p>
          </div>
        ) : topupInfo ? (
          <>
            {/* Amount Input Section */}
            <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 md:p-6">
              <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white mb-3 md:mb-4">
                Enter amount
              </h2>

              <div className="space-y-3 md:space-y-4">
                <div>
                  <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    Amount (VND)
                    <span className="text-xs text-gray-500 dark:text-slate-400 ml-2">
                      (Minimum: {formatVND(topupInfo.min_amount_vnd)} VND)
                    </span>
                  </label>
                  <input
                    type="text"
                    value={amountInput}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    placeholder="Enter amount (e.g. 100000)"
                    className={`w-full rounded-lg border px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm text-gray-900 dark:text-white bg-gray-50 dark:bg-slate-950/60 placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:outline-none transition-colors ${
                      isBelowMinimum
                        ? "border-red-500 focus:border-red-500"
                        : isValidAmount
                        ? "border-green-500 focus:border-green-500"
                        : "border-gray-200 dark:border-slate-700 focus:border-blue-500"
                    }`}
                  />
                  {amount > 0 && (
                    <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">
                      {formatVND(amount)} VND ≈ ${amountUsd} USD credits
                    </p>
                  )}
                </div>

                {/* CRITICAL WARNING - Below Minimum */}
                {isBelowMinimum && (
                  <div className="rounded-lg border-2 border-yellow-500 bg-yellow-500/10 p-4">
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">⚠️</span>
                      <div className="flex-1">
                        <p className="font-bold text-yellow-600 dark:text-yellow-300 text-base mb-2">
                          WARNING: Amount below minimum
                        </p>
                        <p className="text-yellow-700 dark:text-yellow-200 font-semibold mb-2">
                          Amount {formatVND(amount)} VND is below minimum{" "}
                          {formatVND(topupInfo.min_amount_vnd)} VND.
                        </p>
                        <p className="text-yellow-700 dark:text-yellow-200 mb-2">
                          <strong>If you transfer this amount:</strong>
                        </p>
                        <ul className="list-disc list-inside text-yellow-700 dark:text-yellow-200 space-y-1 mb-3">
                          <li>
                            Your money <strong>WILL BE DEDUCTED</strong> from your
                            bank account
                          </li>
                          <li>
                            <strong>NO CREDITS</strong> will be added to your
                            account
                          </li>
                          <li>
                            You will need to contact support for a refund (if
                            possible)
                          </li>
                        </ul>
                        <p className="text-yellow-600 dark:text-yellow-300 font-semibold">
                          Please enter at least{" "}
                          {formatVND(topupInfo.min_amount_vnd)} VND to
                          continue.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Amount too high */}
                {amount > topupInfo.max_amount_vnd && (
                  <div className="rounded-lg border border-red-500 bg-red-500/10 p-4">
                    <p className="text-red-600 dark:text-red-300 font-semibold">
                      Amount exceeds maximum of{" "}
                      {formatVND(topupInfo.max_amount_vnd)} VND
                    </p>
                  </div>
                )}

                {/* Valid amount confirmation */}
                {isValidAmount && (
                  <div className="rounded-lg border border-green-500 bg-green-500/10 p-4">
                    <p className="text-green-600 dark:text-green-300 font-semibold">
                      ✓ Valid amount: {formatVND(amount)} VND ≈ ${amountUsd}{" "}
                      USD credits
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* QR Code Section - Only show if amount is valid */}
            {isValidAmount && qrUrl && (
              <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 md:p-6">
                <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white mb-3 md:mb-4">
                  Scan QR Code to transfer
                </h2>
                <div className="flex flex-col items-center gap-3 md:gap-4">
                  <img
                    src={qrUrl}
                    alt="QR Code for Bank Transfer"
                    className="w-64 h-64 md:w-80 md:h-80 border-2 border-gray-200 dark:border-slate-700 rounded-lg bg-white p-2"
                  />
                  <p className="text-sm text-gray-500 dark:text-slate-400 text-center max-w-md">
                    Open your banking app and scan this QR code to transfer automatically.
                  </p>
                </div>
              </div>
            )}

            {/* Hide QR code warning if amount invalid */}
            {!isValidAmount && (
              <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4">
                <p className="text-gray-500 dark:text-slate-400 text-center">
                  QR code will appear when you enter a valid amount.
                </p>
              </div>
            )}

            {/* Bank Account Info - Only show if amount is valid */}
            {isValidAmount && (
              <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 md:p-6">
                <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white mb-3 md:mb-4">
                  Or transfer manually
                </h2>
                <div className="space-y-3">
                  <div className="rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/40 p-4">
                    <div className="grid gap-3 md:grid-cols-2">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-slate-400 mb-1">
                          Bank
                        </p>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {topupInfo.bank_code}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-slate-400 mb-1">
                          Account number
                        </p>
                        <p className="text-gray-900 dark:text-white font-medium font-mono">
                          {topupInfo.account_number}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-slate-400 mb-1">
                          Account holder name
                        </p>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {topupInfo.account_name}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-slate-400 mb-1">
                          Amount
                        </p>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {formatVND(amount)} VND
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border-2 border-red-500 bg-red-500/10 p-4">
                    <p className="text-xs uppercase tracking-wide text-red-600 dark:text-red-300 mb-2">
                      ⚠️ IMPORTANT
                    </p>
                    <p className="text-red-700 dark:text-red-200 font-semibold">
                      You MUST enter this transfer content:{" "}
                      <code className="bg-red-50 dark:bg-red-900/40 px-2 py-1 rounded text-red-800 dark:text-red-100 font-mono">
                        {topupInfo.transfer_content}
                      </code>
                    </p>
                    <p className="text-red-700 dark:text-red-200 mt-2 text-sm">
                      Without this content, credits will NOT be added automatically.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 md:p-6">
              <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white mb-3 md:mb-4">
                Instructions
              </h2>
              <ol className="space-y-2 md:space-y-3 text-xs md:text-sm text-gray-600 dark:text-slate-300 list-decimal list-inside">
                <li>
                  Enter the amount you want to top up (minimum{" "}
                  {formatVND(topupInfo.min_amount_vnd)} VND)
                </li>
                <li>
                  Scan the QR code with your banking app, OR transfer manually
                  using the information above
                </li>
                <li>
                  Make sure to enter the correct transfer content:{" "}
                  <code className="bg-gray-200 dark:bg-slate-800 px-2 py-1 rounded text-gray-900 dark:text-slate-100 font-mono">
                    {topupInfo.transfer_content}
                  </code>
                </li>
                <li>
                  Credits will be added automatically within a few minutes after
                  successful transfer
                </li>
                <li>You can check your balance on the Billing page</li>
              </ol>
            </div>

            {/* Processing Status Info */}
            {isValidAmount && (
              <div className="rounded-xl border border-blue-500/40 bg-blue-50 dark:bg-blue-500/10 p-4">
                <p className="text-blue-600 dark:text-blue-300 text-sm">
                  💡 After transferring, the system will automatically verify and add
                  credits to your account within a few minutes. Please wait.
                </p>
              </div>
            )}
          </>
        ) : null}
      </main>
    </div>
  );
}

function SePayTopupContentWrapper() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">
        <DashboardHeader />
        <main className="max-w-4xl mx-auto px-4 md:px-8 py-8">
          <div className="text-center text-gray-500 dark:text-slate-400">Loading...</div>
        </main>
      </div>
    }>
      <SePayTopupContent />
    </Suspense>
  );
}

export default function SePayTopupPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <SePayTopupContentWrapper />
    </ProtectedRoute>
  );
}

