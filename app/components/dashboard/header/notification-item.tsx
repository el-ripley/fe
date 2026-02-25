"use client";

import type { NotificationItem as NotificationItemType } from "@/types/api/notifications.api";
import {
  getNotificationIcon,
  getNotificationColor,
  formatNotificationTime,
} from "@/lib/utils/notification-utils";

interface NotificationItemProps {
  notification: NotificationItemType;
  onRead: (id: string) => void;
  onClick: (notification: NotificationItemType) => void;
}

export function NotificationItem({
  notification,
  onRead,
  onClick,
}: NotificationItemProps) {
  const Icon = getNotificationIcon(notification.type);
  const colorClass = getNotificationColor(notification.type);
  const timeStr = formatNotificationTime(notification.created_at);

  const handleClick = () => {
    if (!notification.is_read) {
      onRead(notification.id);
    }
    onClick(notification);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`w-full text-left px-4 py-3 flex gap-3 items-start hover:bg-gray-100 dark:hover:bg-slate-700/50 transition-colors border-b border-gray-100 dark:border-slate-700/50 last:border-b-0 ${
        !notification.is_read ? "bg-blue-50/50 dark:bg-slate-700/30" : ""
      }`}
    >
      <div className={`flex-shrink-0 mt-0.5 ${colorClass}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm ${
            !notification.is_read ? "font-semibold text-gray-900 dark:text-slate-100" : "text-gray-600 dark:text-slate-300"
          }`}
        >
          {notification.title}
        </p>
        {(notification.body ?? notification.metadata?.subject) && (
          <p className="text-xs text-gray-500 dark:text-slate-500 mt-0.5 truncate">
            {notification.body ?? notification.metadata?.subject}
          </p>
        )}
        <p className="text-xs text-gray-500 dark:text-slate-500 mt-1">{timeStr}</p>
      </div>
      {!notification.is_read && (
        <div className="flex-shrink-0 w-2 h-2 rounded-full bg-blue-400 mt-2" />
      )}
    </button>
  );
}
