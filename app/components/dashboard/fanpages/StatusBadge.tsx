import { InboxSyncStatus, SyncStatus } from "@/types";

const statusColors: Record<InboxSyncStatus | SyncStatus, string> = {
  idle: "bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200 border border-gray-200 dark:border-slate-700",
  in_progress: "bg-amber-500/20 text-amber-200 border border-amber-500/40",
  completed: "bg-emerald-500/15 text-emerald-200 border border-emerald-500/40",
  error: "bg-red-500/15 text-red-200 border border-red-500/40",
};

export function StatusBadge({ status }: { status?: InboxSyncStatus | SyncStatus | null }) {
  if (!status) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${statusColors[status]}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          status === "completed"
            ? "bg-emerald-400"
            : status === "in_progress"
              ? "bg-amber-400"
              : status === "error"
                ? "bg-red-400"
                : "bg-slate-400"
        }`}
      />
      {status === "in_progress"
        ? "Syncing"
        : status === "completed"
          ? "Completed"
          : status === "error"
            ? "Error"
            : "Pending sync"}
    </span>
  );
}

