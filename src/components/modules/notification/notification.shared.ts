import {
  Building2,
  CalendarCheck,
  CreditCard,
  FileCheck2,
  Info,
  MessageSquare,
  Star,
  Undo2,
  type LucideIcon,
} from "lucide-react";

import { Role, NotificationType, type Notification } from "@/types";

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  [NotificationType.OWNER_APPLICATION]: "Owner application",
  [NotificationType.LISTING]: "Listing",
  [NotificationType.BOOKING]: "Booking",
  [NotificationType.PAYMENT]: "Payment",
  [NotificationType.REFUND]: "Refund",
  [NotificationType.MESSAGE]: "Message",
  [NotificationType.REVIEW]: "Review",
  [NotificationType.SYSTEM]: "System",
};

export const NOTIFICATION_TYPE_ICONS: Record<NotificationType, LucideIcon> = {
  [NotificationType.OWNER_APPLICATION]: FileCheck2,
  [NotificationType.LISTING]: Building2,
  [NotificationType.BOOKING]: CalendarCheck,
  [NotificationType.PAYMENT]: CreditCard,
  [NotificationType.REFUND]: Undo2,
  [NotificationType.MESSAGE]: MessageSquare,
  [NotificationType.REVIEW]: Star,
  [NotificationType.SYSTEM]: Info,
};

/** Chip classes per type (same green-led palette as the rest of the app). */
export const NOTIFICATION_TYPE_BADGE_CLASSES: Record<NotificationType, string> =
  {
    [NotificationType.OWNER_APPLICATION]:
      "bg-emerald-50 text-emerald-700 ring-emerald-200",
    [NotificationType.LISTING]: "bg-sky-50 text-sky-700 ring-sky-200",
    [NotificationType.BOOKING]: "bg-teal-50 text-teal-700 ring-teal-200",
    [NotificationType.PAYMENT]: "bg-violet-50 text-violet-700 ring-violet-200",
    [NotificationType.REFUND]: "bg-amber-50 text-amber-700 ring-amber-200",
    [NotificationType.MESSAGE]: "bg-blue-50 text-blue-700 ring-blue-200",
    [NotificationType.REVIEW]: "bg-rose-50 text-rose-700 ring-rose-200",
    [NotificationType.SYSTEM]: "bg-stone-100 text-stone-600 ring-stone-200",
  };

export function formatNotificationDateTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
}

/**
 * Where a notification should take the reader, resolved from the source ids
 * the creating backend module put in its JSON `data` payload (bookingId,
 * propertyId, paymentId, conversationId, applicationId, reviewId, reportId).
 * Most specific target wins; `null` means "stay on the notifications page".
 */
export function notificationHref(
  notification: Notification,
  dashboardPrefix: string,
  role?: Role,
): string | null {
  const data = notification.data;
  if (!data) return null;

  const str = (value: unknown) =>
    typeof value === "string" && value ? value : null;

  if (str(data.applicationId)) {
    // The applicant lives under the seeker's dashboard; admins review them.
    if (role === Role.SEEKER) return `${dashboardPrefix}/owner-application`;
    if (role === Role.ADMIN) return `${dashboardPrefix}/owner-applications`;
    return null;
  }
  if (str(data.conversationId)) {
    // Deep-link into the thread itself (admins oversee under /conversations).
    return role === Role.ADMIN
      ? `${dashboardPrefix}/conversations/${data.conversationId}`
      : `${dashboardPrefix}/messages/${data.conversationId}`;
  }
  if (str(data.paymentId)) return `${dashboardPrefix}/payments`;
  if (str(data.reviewId)) return `${dashboardPrefix}/reviews`;
  if (str(data.reportId)) return `${dashboardPrefix}/reports`;
  if (str(data.bookingId)) return `${dashboardPrefix}/bookings`;
  if (str(data.propertyId)) {
    // Seekers get the public detail page; owners/admins land on their list
    // (owners manage a listing from /owner/properties/:id/edit).
    if (role === Role.SEEKER)
      return `${dashboardPrefix}/properties/${data.propertyId}`;
    if (role === Role.OWNER)
      return `${dashboardPrefix}/properties/${data.propertyId}/edit`;
    return `${dashboardPrefix}/properties`;
  }
  return null;
}
