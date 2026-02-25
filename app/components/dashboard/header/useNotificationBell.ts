"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/lib/store/store";
import {
  setDropdownOpen,
  markAsRead,
  markAllAsRead,
  setNotifications,
  setUnreadCount,
} from "@/lib/store/slice/notificationsSlice";
import {
  useGetUnreadCountQuery,
  useLazyGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllReadMutation,
} from "@/lib/store/api/notificationsApiSlice";
import { buildNotificationLink } from "@/lib/utils/notification-utils";
import type { NotificationItem } from "@/types/api/notifications.api";
import { customToast } from "@/lib/utils/toast";

export function useNotificationBell() {
  const router = useRouter();
  const dispatch = useDispatch();
  const containerRef = useRef<HTMLDivElement>(null);

  const { notifications, unreadCount, isDropdownOpen } = useSelector(
    (state: RootState) => state.notifications,
  );

  const { data: unreadCountData } = useGetUnreadCountQuery(undefined, {
    pollingInterval: 60000,
  });

  const [fetchNotifications, { data: notificationsData }] =
    useLazyGetNotificationsQuery();
  const [markReadMutation] = useMarkNotificationReadMutation();
  const [markAllReadMutation] = useMarkAllReadMutation();

  // Sync unread count from API to Redux (e.g. on mount and polling)
  useEffect(() => {
    if (unreadCountData?.unread_count !== undefined) {
      dispatch(setUnreadCount(unreadCountData.unread_count));
    }
  }, [unreadCountData, dispatch]);

  // When dropdown opens, fetch notifications and sync to Redux
  useEffect(() => {
    if (isDropdownOpen) {
      fetchNotifications({ is_read: false, limit: 20, offset: 0 });
    }
  }, [isDropdownOpen, fetchNotifications]);

  useEffect(() => {
    if (notificationsData) {
      dispatch(setNotifications(notificationsData.items));
      dispatch(setUnreadCount(notificationsData.total_unread));
    }
  }, [notificationsData, dispatch]);

  const toggleDropdown = () => {
    dispatch(setDropdownOpen(!isDropdownOpen));
  };

  const closeDropdown = () => {
    dispatch(setDropdownOpen(false));
  };

  const handleMarkAsRead = (id: string) => {
    dispatch(markAsRead(id));
    markReadMutation(id).catch(() => {
      customToast.error("Failed to mark as read");
    });
  };

  const handleMarkAllRead = async () => {
    dispatch(markAllAsRead());
    try {
      await markAllReadMutation().unwrap();
    } catch {
      customToast.error("Failed to mark all as read");
    }
  };

  const handleNotificationClick = (notification: NotificationItem) => {
    const href = buildNotificationLink(notification);
    closeDropdown();
    router.push(href);
  };

  // Click outside to close (when dropdown is open)
  useEffect(() => {
    if (!isDropdownOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        closeDropdown();
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [isDropdownOpen]);

  return {
    containerRef,
    isDropdownOpen,
    notifications,
    unreadCount,
    toggleDropdown,
    closeDropdown,
    handleMarkAsRead,
    handleMarkAllRead,
    handleNotificationClick,
  };
}
