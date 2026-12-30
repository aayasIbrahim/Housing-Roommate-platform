import type { Conversation, ConversationUser } from "@/types";
import { Role } from "@/types";

/** Backend `fullName` (conversation.service.ts): first name alone when no last name. */
export function getConversationUserName(
  user: Pick<ConversationUser, "firstName" | "lastName">,
): string {
  return [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
}

export function getConversationUserInitials(
  user: Pick<ConversationUser, "firstName" | "lastName" | "email">,
): string {
  const initials = `${user.firstName?.charAt(0) ?? ""}${user.lastName?.charAt(0) ?? ""}`;
  return (initials || user.email.charAt(0)).toUpperCase();
}

/** The other party of a conversation from the caller's point of view. */
export function getCounterpart(
  conversation: Conversation,
  userId?: string,
): ConversationUser {
  return userId === conversation.ownerId
    ? conversation.seeker
    : conversation.owner;
}

/** True when the user is the seeker or the owner (admins only oversee). */
export function isConversationParticipant(
  conversation: Conversation,
  userId?: string,
): boolean {
  return (
    Boolean(userId) &&
    (conversation.seekerId === userId || conversation.ownerId === userId)
  );
}

/**
 * Deep link to a thread: participants land on their inbox thread
 * (`/<role>/messages/:id`), admins on the oversight view
 * (`/admin/conversations/:id`).
 */
export function conversationHref(
  conversation: Conversation,
  dashboardPrefix: string,
  role?: Role,
): string {
  return role === Role.ADMIN
    ? `${dashboardPrefix}/conversations/${conversation.id}`
    : `${dashboardPrefix}/messages/${conversation.id}`;
}

/** Inbox-thread path for a bare conversation id (e.g. from a notification). */
export function conversationIdHref(
  conversationId: string,
  dashboardPrefix: string,
  role?: Role,
): string {
  return role === Role.ADMIN
    ? `${dashboardPrefix}/conversations/${conversationId}`
    : `${dashboardPrefix}/messages/${conversationId}`;
}

/** "Just now" / "5m ago" / "3h ago" / "2d ago", falling back to a short date. */
export function formatRelativeTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const diffMs = Date.now() - date.getTime();
  if (diffMs < 60_000) return "Just now";
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** Bubble timestamp: clock time today, date + time for older messages. */
export function formatMessageTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return sameDay
    ? time
    : `${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · ${time}`;
}

/** Day-separator label for the thread ("Today" / "Yesterday" / "Mar 4, 2026"). */
export function formatDayLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round(
    (startOfDay(new Date()) - startOfDay(date)) / 86_400_000,
  );
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Stable key for grouping messages under one day separator. */
export function dayKey(value: string): string {
  const date = new Date(value);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}
