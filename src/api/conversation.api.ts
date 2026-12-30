import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  Conversation,
  ConversationListQuery,
  CreateConversationPayload,
  MarkConversationAsReadResult,
  Message,
  MessageListQuery,
  SendMessagePayload,
  UnreadMessageCount,
} from "@/types";

// Every function mirrors a route in the backend's
// src/app/module/conversation/conversation.route.ts
// (mounted at /api/v1/conversations). There is no socket/realtime channel —
// the hooks poll instead (see conversation.hook.ts).

function toQuery(query?: object) {
  if (!query) return undefined;
  return Object.fromEntries(
    Object.entries(query)
      .filter(([, value]) => value !== undefined && value !== "")
      // The backend only accepts the literal strings "true"/"false" for its
      // boolean filters (unread / isRead).
      .map(([key, value]) => [
        key,
        typeof value === "boolean" ? String(value) : value,
      ]),
  );
}

/**
 * POST /conversations — SEEKER/OWNER opens (or reuses) the conversation with
 * a property's owner, optionally sending a first message and/or linking one
 * of the caller's own bookings on that property.
 */
export function createConversation(payload: CreateConversationPayload) {
  return apiClient<ApiResponse<Conversation>>("/conversations", {
    method: "POST",
    body: payload,
  });
}

/** GET /conversations/my/unread-count — unread total for the inbox badge. */
export function getUnreadMessageCount() {
  return apiClient<ApiResponse<UnreadMessageCount>>(
    "/conversations/my/unread-count",
  );
}

/**
 * GET /conversations/my — the signed-in user's inbox. Supports ?as=SEEKER|OWNER
 * and ?unread=true|false alongside the shared list filters/pagination.
 */
export function getMyConversations(query?: ConversationListQuery) {
  return apiClient<ApiResponse<Conversation[]>>("/conversations/my", {
    query: toQuery(query),
  });
}

/** GET /conversations/admin/all — ADMIN only; every conversation. */
export function getAllConversations(query?: ConversationListQuery) {
  return apiClient<ApiResponse<Conversation[]>>("/conversations/admin/all", {
    query: toQuery(query),
  });
}

/** GET /conversations/:id — a participant, or an ADMIN (read-only oversight). */
export function getConversationById(id: string) {
  return apiClient<ApiResponse<Conversation>>(`/conversations/${id}`);
}

/** POST /conversations/:id/messages — SEEKER/OWNER participant sends a message. */
export function sendMessage(
  conversationId: string,
  payload: SendMessagePayload,
) {
  return apiClient<ApiResponse<Message>>(
    `/conversations/${conversationId}/messages`,
    {
      method: "POST",
      body: payload,
    },
  );
}

/** GET /conversations/:id/messages — chronological history, paginated. */
export function getMessages(conversationId: string, query?: MessageListQuery) {
  return apiClient<ApiResponse<Message[]>>(
    `/conversations/${conversationId}/messages`,
    {
      query: toQuery(query),
    },
  );
}

/**
 * PATCH /conversations/:id/read — marks every message from the other party
 * as read (idempotent; participants only, never ADMIN).
 */
export function markConversationAsRead(conversationId: string) {
  return apiClient<ApiResponse<MarkConversationAsReadResult>>(
    `/conversations/${conversationId}/read`,
    { method: "PATCH" },
  );
}

/** DELETE /conversations/:id/messages/:messageId — sender deletes their own message. */
export function deleteMessage(conversationId: string, messageId: string) {
  return apiClient<ApiResponse<null>>(
    `/conversations/${conversationId}/messages/${messageId}`,
    { method: "DELETE" },
  );
}
