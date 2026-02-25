"use client";

import Link from "next/link";
import { useState, useMemo } from "react";

import ProtectedRoute from "../../components/ProtectedRoute";
import { DashboardHeader } from "../../components/dashboard/header/dashboard-header";
import {
  useGetBalanceQuery,
  useGetTransactionsQuery,
} from "@/lib/store/api";
import type {
  CreditTransaction,
  CreditTransactionStatus,
} from "@/types/api/billing.api";
import { getErrorMessage } from "@/lib/utils/errorHandler";

const PAGE_SIZE = 20;
const FETCH_LIMIT = 100;

const TRANSACTION_TYPES: Array<CreditTransaction["transaction_type"] | "all"> = [
  "all",
  "topup",
  "ai_usage",
  "subscription_credit",
  "adjustment",
];

const TRANSACTION_STATUSES: Array<CreditTransactionStatus | "all"> = [
  "all",
  "completed",
  "pending",
  "failed",
  "cancelled",
];

const toNumber = (value?: number | string | null) => {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

const formatCurrency = (value?: number | string | null) => {
  const amount = toNumber(value);
  const precision = amount >= 1 ? 2 : 4;
  return `$${amount.toFixed(precision)}`;
};

const formatDateTime = (value?: number | null) => {
  if (!value) return "—";
  const timestamp = value < 10000000000 ? value * 1000 : value;
  return new Date(timestamp).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getTransactionTypeLabel = (
  type: CreditTransaction["transaction_type"]
) => {
  switch (type) {
    case "ai_usage":
      return "AI Usage";
    case "topup":
      return "Top-up";
    case "subscription_credit":
      return "Subscription";
    case "adjustment":
      return "Adjustment";
    default:
      return type;
  }
};

const getTransactionTypeColor = (
  type: CreditTransaction["transaction_type"]
) => {
  switch (type) {
    case "ai_usage":
      return "text-red-600 dark:text-red-400";
    case "topup":
    case "subscription_credit":
    case "adjustment":
      return "text-green-600 dark:text-green-400";
    default:
      return "text-gray-600 dark:text-slate-300";
  }
};

const getStatusLabel = (status: CreditTransactionStatus) => {
  switch (status) {
    case "completed":
      return "Completed";
    case "pending":
      return "Pending";
    case "failed":
      return "Failed";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
};

const getStatusColor = (status: CreditTransactionStatus) => {
  switch (status) {
    case "completed":
      return "text-green-600 dark:text-green-400";
    case "pending":
      return "text-amber-600 dark:text-amber-400";
    case "failed":
      return "text-red-600 dark:text-red-400";
    case "cancelled":
      return "text-gray-500 dark:text-slate-400";
    default:
      return "text-gray-600 dark:text-slate-300";
  }
};

function MetricCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-3 md:p-4">
      <p className="text-[10px] md:text-xs uppercase tracking-wide text-gray-500 dark:text-slate-400">{label}</p>
      <p className="mt-1 md:mt-2 text-lg md:text-2xl font-semibold text-gray-900 dark:text-white">{value}</p>
      {hint && <p className="mt-0.5 md:mt-1 text-[10px] md:text-xs text-gray-400 dark:text-slate-500">{hint}</p>}
    </div>
  );
}

function TransactionRow({
  transaction,
  showStatusColumn,
  onViewDetails,
}: {
  transaction: CreditTransaction;
  showStatusColumn: boolean;
  onViewDetails: (t: CreditTransaction) => void;
}) {
  const amount = toNumber(transaction.amount_usd);
  const isDebit = amount < 0;

  return (
    <tr className="hover:bg-gray-100 dark:hover:bg-slate-900/40 border-b border-gray-200 dark:border-slate-800">
      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm">
        <div className="flex flex-col min-w-0">
          <span className="text-gray-900 dark:text-white font-medium truncate">
            {getTransactionTypeLabel(transaction.transaction_type)}
          </span>
          {transaction.description && (
            <span className="text-[10px] md:text-xs text-gray-500 dark:text-slate-400 mt-0.5 truncate max-w-[120px] sm:max-w-none">
              {transaction.description}
            </span>
          )}
        </div>
      </td>
      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm">
        <span
          className={`font-medium ${getTransactionTypeColor(
            transaction.transaction_type
          )}`}
        >
          {isDebit ? "" : "+"}
          {formatCurrency(transaction.amount_usd)}
        </span>
      </td>
      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-slate-300 hidden sm:table-cell">
        {formatCurrency(transaction.balance_before_usd)}
      </td>
      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-slate-300 hidden sm:table-cell">
        {formatCurrency(transaction.balance_after_usd)}
      </td>
      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-500 dark:text-slate-400">
        {formatDateTime(transaction.created_at)}
      </td>
      {showStatusColumn && (
        <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm">
          {transaction.status != null ? (
            <span
              className={`font-medium ${getStatusColor(transaction.status)}`}
            >
              {getStatusLabel(transaction.status)}
            </span>
          ) : (
            <span className="text-gray-400 dark:text-slate-500">—</span>
          )}
        </td>
      )}
      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm">
        <button
          type="button"
          onClick={() => onViewDetails(transaction)}
          className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-xs md:text-sm font-medium whitespace-nowrap"
        >
          View details
        </button>
      </td>
    </tr>
  );
}

function TransactionDetailsModal({
  transaction,
  onClose,
}: {
  transaction: CreditTransaction;
  onClose: () => void;
}) {
  const amount = toNumber(transaction.amount_usd);
  const isDebit = amount < 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-details-title"
    >
      <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl max-w-md w-full p-4 md:p-6 space-y-3 md:space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2
            id="transaction-details-title"
            className="text-base md:text-lg font-semibold text-gray-900 dark:text-white"
          >
            Transaction details
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 md:p-2 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close"
          >
            <span className="text-lg md:text-xl leading-none">×</span>
          </button>
        </div>
        <dl className="space-y-2 md:space-y-3 text-xs md:text-sm">
          <div>
            <dt className="text-gray-500 dark:text-slate-400 uppercase tracking-wide">Type</dt>
            <dd className="text-gray-900 dark:text-white font-medium mt-0.5">
              {getTransactionTypeLabel(transaction.transaction_type)}
            </dd>
          </div>
          {transaction.description && (
            <div>
              <dt className="text-gray-500 dark:text-slate-400 uppercase tracking-wide">
                Description
              </dt>
              <dd className="text-gray-600 dark:text-slate-300 mt-0.5">
                {transaction.description}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-gray-500 dark:text-slate-400 uppercase tracking-wide">Amount</dt>
            <dd
              className={`font-medium mt-0.5 ${getTransactionTypeColor(transaction.transaction_type)}`}
            >
              {isDebit ? "" : "+"}
              {formatCurrency(transaction.amount_usd)}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-slate-400 uppercase tracking-wide">
              Balance before
            </dt>
            <dd className="text-gray-600 dark:text-slate-300 mt-0.5">
              {formatCurrency(transaction.balance_before_usd)}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-slate-400 uppercase tracking-wide">
              Balance after
            </dt>
            <dd className="text-gray-600 dark:text-slate-300 mt-0.5">
              {formatCurrency(transaction.balance_after_usd)}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-slate-400 uppercase tracking-wide">Date</dt>
            <dd className="text-gray-600 dark:text-slate-300 mt-0.5">
              {formatDateTime(transaction.created_at)}
            </dd>
          </div>
          {transaction.status != null && (
            <div>
              <dt className="text-gray-500 dark:text-slate-400 uppercase tracking-wide">Status</dt>
              <dd
                className={`font-medium mt-0.5 ${getStatusColor(transaction.status)}`}
              >
                {getStatusLabel(transaction.status)}
              </dd>
            </div>
          )}
          {transaction.source_type && (
            <div>
              <dt className="text-gray-500 dark:text-slate-400 uppercase tracking-wide">
                Source
              </dt>
              <dd className="text-gray-600 dark:text-slate-300 mt-0.5">
                {transaction.source_type}
                {transaction.source_id
                  ? ` · ${transaction.source_id}`
                  : ""}
              </dd>
            </div>
          )}
        </dl>
        <div className="pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg border border-gray-200 dark:border-slate-700 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function BillingContent() {
  const [typeFilter, setTypeFilter] = useState<
    CreditTransaction["transaction_type"] | "all"
  >("all");
  const [statusFilter, setStatusFilter] = useState<
    CreditTransactionStatus | "all"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTransaction, setSelectedTransaction] =
    useState<CreditTransaction | null>(null);

  const {
    data: balanceData,
    isLoading: isBalanceLoading,
    error: balanceError,
    refetch: refetchBalance,
  } = useGetBalanceQuery();

  const {
    data: transactionsData,
    isLoading: isTransactionsLoading,
    isFetching: isTransactionsFetching,
    error: transactionsError,
    refetch: refetchTransactions,
  } = useGetTransactionsQuery({
    limit: FETCH_LIMIT,
    offset: 0,
  });

  const hasStatusInData = useMemo(
    () =>
      transactionsData?.transactions?.some(
        (t) => t.status != null
      ) ?? false,
    [transactionsData?.transactions]
  );

  const filteredTransactions = useMemo(() => {
    if (!transactionsData?.transactions) return [];
    let list = transactionsData.transactions;
    if (typeFilter !== "all") {
      list = list.filter((t) => t.transaction_type === typeFilter);
    }
    if (statusFilter !== "all" && hasStatusInData) {
      list = list.filter((t) => t.status === statusFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (t) =>
          (t.description?.toLowerCase().includes(q)) ||
          getTransactionTypeLabel(t.transaction_type).toLowerCase().includes(q)
      );
    }
    return list;
  }, [
    transactionsData?.transactions,
    typeFilter,
    statusFilter,
    searchQuery,
  ]);

  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredTransactions.slice(start, start + PAGE_SIZE);
  }, [filteredTransactions, currentPage]);

  const totalFiltered = filteredTransactions.length;
  const totalPages = Math.ceil(totalFiltered / PAGE_SIZE);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">
      <DashboardHeader />

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6 md:space-y-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 md:gap-3">
            <Link
              href="/dashboard"
              className="rounded-lg border border-gray-200 dark:border-slate-700 p-1.5 md:p-2 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Back to dashboard"
            >
              ←
            </Link>
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
              Billing
            </h1>
          </div>
        </div>

        {/* Balance Section */}
        <section className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 md:p-6 shadow-lg shadow-gray-200/50 dark:shadow-slate-900/30">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white mb-3 md:mb-4">
            Credit Balance
          </h2>

          {isBalanceLoading ? (
            <div className="grid gap-4 md:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-24 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 animate-pulse"
                />
              ))}
            </div>
          ) : balanceError ? (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-red-600 dark:text-red-300">
              <p className="font-medium">Error loading balance</p>
              <p className="text-sm mt-1">
                {getErrorMessage(
                  balanceError,
                  "Failed to load balance. Please try again."
                )}
              </p>
            </div>
          ) : balanceData ? (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <MetricCard
                  label="Current Balance"
                  value={formatCurrency(balanceData.balance_usd)}
                  hint="Current balance"
                />
                <MetricCard
                  label="Lifetime Earned"
                  value={formatCurrency(balanceData.lifetime_earned_usd || "0")}
                  hint="Total credits received"
                />
                <MetricCard
                  label="Lifetime Spent"
                  value={formatCurrency(balanceData.lifetime_spent_usd || "0")}
                  hint="Total credits spent"
                />
              </div>
              <div className="flex justify-start">
                <Link
                  href="/dashboard/billing/add-credits"
                  className="rounded-lg bg-blue-600 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                >
                  Add to credit balance
                </Link>
              </div>
            </div>
          ) : null}
        </section>

        {/* Transaction History - full list with filter/search */}
        <section className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 md:p-6 shadow-lg shadow-gray-200/50 dark:shadow-slate-900/30">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white mb-3 md:mb-4">
            Transaction History
          </h2>

          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 mb-4">
            <div className="flex-1 min-w-0">
              <label htmlFor="billing-search" className="sr-only">
                Search transactions
              </label>
              <input
                id="billing-search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by description or type..."
                className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-950/60 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <label htmlFor="billing-filter-type" className="sr-only">
                Filter by type
              </label>
              <select
                id="billing-filter-type"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(
                    e.target.value as
                      | CreditTransaction["transaction_type"]
                      | "all"
                  );
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-950/60 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
              >
                {TRANSACTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t === "all" ? "All types" : getTransactionTypeLabel(t)}
                  </option>
                ))}
              </select>
              {hasStatusInData && (
                <>
                  <label htmlFor="billing-filter-status" className="sr-only">
                    Filter by status
                  </label>
                  <select
                    id="billing-filter-status"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(
                        e.target.value as CreditTransactionStatus | "all"
                      );
                      setCurrentPage(1);
                    }}
                    className="rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-950/60 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
                  >
                    {TRANSACTION_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s === "all" ? "All statuses" : getStatusLabel(s)}
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-slate-400 mb-4">
            Total: {totalFiltered} transaction
            {totalFiltered !== 1 ? "s" : ""}
          </p>

          {isTransactionsLoading ? (
            <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-8">
              <div className="h-64 animate-pulse" />
            </div>
          ) : transactionsError ? (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-red-600 dark:text-red-300">
              <p className="font-medium">Error loading transaction history</p>
              <p className="text-sm mt-1">
                {getErrorMessage(
                  transactionsError,
                  "Failed to load transaction history. Please try again."
                )}
              </p>
            </div>
          ) : paginatedTransactions.length ? (
            <>
              <div className="overflow-x-auto -mx-4 md:mx-0">
                <table className="min-w-[640px] w-full divide-y divide-gray-200 dark:divide-slate-800 text-xs md:text-sm">
                  <thead className="bg-gray-100 dark:bg-slate-900/70 text-[10px] md:text-xs uppercase text-gray-500 dark:text-slate-400">
                    <tr>
                      <th className="px-2 md:px-4 py-2 md:py-3 text-left font-medium">
                        Transaction Type
                      </th>
                      <th className="px-2 md:px-4 py-2 md:py-3 text-left font-medium">
                        Amount
                      </th>
                      <th className="px-2 md:px-4 py-2 md:py-3 text-left font-medium hidden sm:table-cell">
                        Balance Before
                      </th>
                      <th className="px-2 md:px-4 py-2 md:py-3 text-left font-medium hidden sm:table-cell">
                        Balance After
                      </th>
                      <th className="px-2 md:px-4 py-2 md:py-3 text-left font-medium">
                        Date
                      </th>
                      {hasStatusInData && (
                        <th className="px-2 md:px-4 py-2 md:py-3 text-left font-medium">
                          Status
                        </th>
                      )}
                      <th className="px-2 md:px-4 py-2 md:py-3 text-left font-medium" />
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedTransactions.map((transaction) => (
                      <TransactionRow
                        key={transaction.id}
                        transaction={transaction}
                        showStatusColumn={hasStatusInData}
                        onViewDetails={setSelectedTransaction}
                      />
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="mt-4 md:mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                  <div className="text-xs md:text-sm text-gray-500 dark:text-slate-400">
                    Page {currentPage} / {totalPages}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPage(Math.max(1, currentPage - 1))
                      }
                      disabled={
                        currentPage <= 1 || isTransactionsFetching
                      }
                      className="rounded-lg border border-gray-200 dark:border-slate-700 px-2.5 py-1 md:px-3 md:py-1 text-xs md:text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPage(Math.min(totalPages, currentPage + 1))
                      }
                      disabled={
                        currentPage >= totalPages || isTransactionsFetching
                      }
                      className="rounded-lg border border-gray-200 dark:border-slate-700 px-2.5 py-1 md:px-3 md:py-1 text-xs md:text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-gray-300 dark:border-slate-700 p-6 text-center text-sm text-gray-500 dark:text-slate-400">
              {filteredTransactions.length === 0 &&
              (typeFilter !== "all" ||
                statusFilter !== "all" ||
                searchQuery.trim())
                ? "No transactions match your filter."
                : "No transactions."}
            </div>
          )}
        </section>
      </main>

      {selectedTransaction && (
        <TransactionDetailsModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}
    </div>
  );
}

export default function BillingPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <BillingContent />
    </ProtectedRoute>
  );
}
