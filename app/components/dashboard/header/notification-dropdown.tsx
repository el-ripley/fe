"use client";

import type { NotificationItem as NotificationItemType } from "@/types/api/notifications.api";
import { NotificationItem } from "./notification-item";

interface NotificationDropdownProps {
  notifications: NotificationItemType[];
  onMarkAsRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNotificationClick: (notification: NotificationItemType) => void;
}

export function NotificationDropdown({
  notifications,
  onMarkAsRead,
  onMarkAllRead,
  onNotificationClick,
}: NotificationDropdownProps) {
  return (
    <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-xl z-[100]">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-slate-700">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100">Notifications</h3>
        {notifications.length > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="text-xs text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 transition-colors"
          >
            Mark all as read
          </button>
        )}
      </div>
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-slate-500">
            No notifications
          </div>
        ) : (
          notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onRead={onMarkAsRead}
              onClick={onNotificationClick}
            />
          ))
        )}
      </div>
    </div>
  );
}
