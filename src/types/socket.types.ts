import type { Message } from "@/types/conversation.types";

/**
 * Typed Socket.IO contract for conversations.
 *
 * Mirrors the backend exactly:
 * - `src/app/module/conversation/conversation.socket.ts` (handlers)
 * - `src/app/lib/socket.ts` (broadcast helpers)
 * - `project.md` ("Realtime conversations (Socket.IO)")
 *
 * Transport: default namespace, default `/socket.io` path, same HTTP
 * server/port as REST. Auth: `accessToken` cookie with
 * `withCredentials: true` (the browser path the backend supports).
 *
 * Every client->server event except typing accepts an ack callback shaped
 * `{ ok: true, data } | { ok: false, error }`.
 */

// ---------------------------------------------------------------------------
// Client -> Server
// ---------------------------------------------------------------------------

export interface JoinConversationPayload {
  conversationId: string;
}

export interface SendMessageSocketPayload {
  conversationId: string;
  body: string;
  /**
   * Client-generated UUID idempotency key. Retrying a send with the same id
   * after a lost ack returns the already-saved message instead of creating a
   * duplicate (backend `Message.clientMessageId`, unique).
   */
  clientMessageId?: string;
}

export interface MarkReadSocketPayload {
  conversationId: string;
}

/** Typing signals carry only the room id; the server derives the user id. */
export interface TypingSignalPayload {
  conversationId: string;
}

/** Ack payload for every client->server event that accepts a callback. */
export type SocketAck<T> = { ok: true; data: T } | { ok: false; error: string };

/** Ack `data` for `conversation:join` / `conversation:leave`. */
export interface ConversationAckData {
  conversationId: string;
}

/** Ack `data` for `message:read` (same shape as `PATCH /:id/read`). */
export interface MessageReadAckData {
  conversationId: string;
  updatedCount: number;
}

// ---------------------------------------------------------------------------
// Server -> Client
// ---------------------------------------------------------------------------

/** `message:new` — conversation room + both participants' other sessions. */
export interface MessageNewPayload {
  conversationId: string;
  message: Message;
}

/** `message:deleted` — sent by the REST delete flow; there is no socket delete. */
export interface MessageDeletedPayload {
  conversationId: string;
  messageId: string;
  senderId: string;
}

/** `message:read` — only emitted when `updatedCount > 0`. */
export interface MessageReadPayload {
  conversationId: string;
  readerId: string;
  readAt: string;
  updatedCount: number;
}

/** `typing:start` / `typing:stop` — room only, excluding the sender socket. */
export interface TypingPayload {
  conversationId: string;
  userId: string;
}

/** `presence:sync` — joiner only, right after a successful join. */
export interface PresenceSyncPayload {
  conversationId: string;
  onlineUserIds: string[];
}

/** `presence:update` — room, on join / leave / last-disconnect. */
export interface PresencePayload {
  conversationId: string;
  userId: string;
  online: boolean;
}

// ---------------------------------------------------------------------------
// Event maps (socket.io-client generics)
// ---------------------------------------------------------------------------

export interface ServerToClientEvents {
  "message:new": (payload: MessageNewPayload) => void;
  "message:deleted": (payload: MessageDeletedPayload) => void;
  "message:read": (payload: MessageReadPayload) => void;
  "typing:start": (payload: TypingPayload) => void;
  "typing:stop": (payload: TypingPayload) => void;
  "presence:sync": (payload: PresenceSyncPayload) => void;
  "presence:update": (payload: PresencePayload) => void;
}

export interface ClientToServerEvents {
  "conversation:join": (
    payload: JoinConversationPayload,
    ack: (response: SocketAck<ConversationAckData>) => void,
  ) => void;
  "conversation:leave": (
    payload: JoinConversationPayload,
    ack: (response: SocketAck<ConversationAckData>) => void,
  ) => void;
  "message:send": (
    payload: SendMessageSocketPayload,
    ack: (response: SocketAck<Message>) => void,
  ) => void;
  "message:read": (
    payload: MarkReadSocketPayload,
    ack: (response: SocketAck<MessageReadAckData>) => void,
  ) => void;
  "typing:start": (payload: TypingSignalPayload) => void;
  "typing:stop": (payload: TypingSignalPayload) => void;
}

export type SocketStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "disconnected"
  | "error";
