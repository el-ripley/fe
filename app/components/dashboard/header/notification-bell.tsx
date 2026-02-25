"use client";

import { Bell } from "lucide-react";
import { useNotificationBell } from "./useNotificationBell";
import { NotificationDropdown } from "./notification-dropdown";

export function NotificationBell() {
  const {
    containerRef,
    isDropdownOpen,
    notifications,
    unreadCount,
    toggleDropdown,
    handleMarkAsRead,
    handleMarkAllRead,
    handleNotificationClick,
  } = useNotificationBell();

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggleDropdown}
        className="flex items-center hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg p-0.5 md:p-1 transition-colors"
        aria-label="Notifications"
      >
        <div className="relative">
          <Bell className="w-5 h-5 md:w-6 md:h-6 text-gray-600 dark:text-slate-300" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center px-1 rounded-full bg-red-500 text-white text-xs font-medium">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </div>
      </button>

      {isDropdownOpen && (
        <NotificationDropdown
          notifications={notifications}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllRead={handleMarkAllRead}
          onNotificationClick={handleNotificationClick}
        />
      )}
    </div>
  );
}
