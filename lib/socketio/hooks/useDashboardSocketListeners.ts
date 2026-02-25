import { useWebhookEvents } from "./useWebhookEvents";
import { useAgentErrorNotifications } from "./useAgentErrorNotifications";
import { useAgentWarningNotifications } from "./useAgentWarningNotifications";
import { useAgentRealtimeEvents } from "./useAgentRealtimeEvents";
import { useSuggestResponseGlobalEvents } from "./useSuggestResponseGlobalEvents";

export const useDashboardSocketListeners = (): void => {
  // Register dashboard-level socket listeners.
  // notification.new is registered at root via NotificationListener so it works on all routes (billing, add-credits, etc.).
  useWebhookEvents();
  useAgentErrorNotifications();
  useAgentWarningNotifications();
  useAgentRealtimeEvents();
  useSuggestResponseGlobalEvents();
};

