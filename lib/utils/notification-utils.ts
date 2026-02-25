import type { LucideIcon } from "lucide-react";
import { AlertCircle, MessageSquare, CheckCircle, CircleDollarSign } from "lucide-react";
import { formatTime } from "./formatTime";
import type { NotificationItem } from "@/types/api/notifications.api";

const NOTIFICATION_ICON_MAP: Record<string, LucideIcon> = {
  "escalation.created": AlertCircle,
  "escalation.new_message": MessageSquare,
  "escalation.closed": CheckCircle,
  "payment.credits_added": CircleDollarSign,
};

const NOTIFICATION_COLOR_MAP: Record<string, string> = {
  "escalation.created": "text-blue-400",
  "escalation.new_message": "text-sky-400",
  "escalation.closed": "text-green-400",
  "payment.credits_added": "text-emerald-400",
};

export function getNotificationIcon(type: string): LucideIcon {
  return NOTIFICATION_ICON_MAP[type] ?? AlertCircle;
}

export function getNotificationColor(type: string): string {
  return NOTIFICATION_COLOR_MAP[type] ?? "text-slate-400";
}

export function formatNotificationTime(timestamp: number): string {
  return formatTime(new Date(timestamp));
}

/**
 * Build navigation URL from notification reference_type, reference_id, and metadata.
 * - agent_escalation: link to escalations page (with escalation_id when available).
 * - credit_transaction (e.g. payment.credits_added): link to Billing.
 */
export function buildNotificationLink(notification: NotificationItem): string {
  const { reference_type, reference_id } = notification;

  if (reference_type === "agent_escalation") {
    return reference_id
      ? `/dashboard/escalations?escalation_id=${reference_id}`
      : "/dashboard/escalations";
  }

  if (reference_type === "credit_transaction") {
    return "/dashboard/billing";
  }

  return "/dashboard";
}
