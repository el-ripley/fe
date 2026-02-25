"use client";

import Image from "next/image";
import { useState } from "react";
import { FacebookPageInfo } from "@/types";
import { InboxSyncTab } from "./InboxSyncTab";
import { CommentsSyncTab } from "./CommentsSyncTab";
import { PageScopeUsersTab } from "./PageScopeUsersTab";
import { AutoConfigTab } from "./AutoConfigTab";

type TabType = "inbox" | "comments" | "users" | "auto";

export function FanpageCard({ page }: { page: FacebookPageInfo }) {
  const [activeTab, setActiveTab] = useState<TabType>("auto");

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/60 p-4 md:p-5 shadow-lg shadow-slate-900/30">
      {/* Fanpage Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between mb-4">
        <div className="flex items-start gap-2 md:gap-3">
          <Image
            src={
              page.avatar ||
              "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=96&h=96&fit=crop&crop=faces"
            }
            alt={page.name || "Facebook Fanpage"}
            width={56}
            height={56}
            className="h-12 w-12 md:h-14 md:w-14 rounded-xl object-cover border border-gray-200 dark:border-slate-800 flex-shrink-0"
          />
          <div className="space-y-1 min-w-0">
            <p className="text-base md:text-lg font-semibold text-gray-900 dark:text-white truncate">
              {page.name || "Untitled Fanpage"}
            </p>
            <p className="text-xs md:text-sm text-gray-500 dark:text-slate-400 truncate">
              {page.category || "No category"}
            </p>
            <p className="text-xs text-gray-400 dark:text-slate-500 truncate">
              Page ID: <span className="font-mono">{page.page_id}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex flex-wrap gap-1 md:gap-2 border-b border-gray-200 dark:border-slate-800 mb-4 -mb-px">
        <button
          onClick={() => setActiveTab("auto")}
          className={`px-2 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
            activeTab === "auto"
              ? "border-blue-500 text-blue-400"
              : "border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200"
          }`}
        >
          Response config
        </button>
        <button
          onClick={() => setActiveTab("inbox")}
          className={`px-2 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
            activeTab === "inbox"
              ? "border-blue-500 text-blue-400"
              : "border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200"
          }`}
        >
          Inbox Sync
        </button>
        <button
          onClick={() => setActiveTab("comments")}
          className={`px-2 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
            activeTab === "comments"
              ? "border-blue-500 text-blue-400"
              : "border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200"
          }`}
        >
          Comments Sync
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`px-2 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
            activeTab === "users"
              ? "border-blue-500 text-blue-400"
              : "border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200"
          }`}
        >
          Page Scope Users
        </button>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === "inbox" && <InboxSyncTab page={page} />}
        {activeTab === "comments" && <CommentsSyncTab page={page} />}
        {activeTab === "users" && <PageScopeUsersTab pageId={page.page_id} />}
        {activeTab === "auto" && <AutoConfigTab page={page} />}
      </div>
    </div>
  );
}

