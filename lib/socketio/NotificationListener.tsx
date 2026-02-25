"use client";

import { useNotificationEvents } from "./hooks/useNotificationEvents";

/**
 * Registers socket listener for `notification.new` at app root.
 * Must be mounted inside SocketProvider so notifications work on every route
 * (dashboard, billing, add-credits, etc.), not only on the main dashboard page.
 */
export function NotificationListener() {
  useNotificationEvents();
  return null;
}
