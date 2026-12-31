import type { Conversation, Message } from "@/types/conversation.types";

/**
 * Typed Socket.IO contract for conversations.
 *
 * Event names follow the common `resource:action` convention. They are
 * declared once, here, so aligning with a differently-named backend event
 * (e.g. `chat:message` instead of `message:new`) is a one-file change —
 * everything else (provider, hooks, UI) only speaks these types.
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
  /** Client-generated idempotency/optimistic key, echoed back by the server. */
  clientMutationId?: string;
}

export interface SendMessageAck {
  success: boolean;
  message?: Message;
  error?: string;
}

export interface DeleteMessageSocketPayload {
  conversationId: string;
  messageId: string;
}

export interface DeleteMessageAck {
  success: boolean;
  error?: string;
}

export interface MarkReadSocketPayload {
  conversationId: string;
}

// ---------------------------------------------------------------------------
// Server -> Client
// ---------------------------------------------------------------------------

/** A bare `Message`, or wrapped with its conversation id. Both are accepted. */
export type MessageNewPayload =
  | Message
  | { conversationId: string; message: Message };

export interface MessageDeletedPayload {
  conversationId: string;
  messageId: string;
  deletedById?: string;
}

export interface MessageReadPayload {
  conversationId: string;
  /** Id of the user who read the messages (also sent as `readerId`). */
  readBy?: string;
  readerId?: string;
  readAt: string;
  messageIds?: string[];
}

/** A full conversation, or a partial update carrying the fresh last message. */
export type ConversationUpdatedPayload =
  | Conversation
  | { conversationId: string; conversation: Conversation }
  | {
      conversationId: string;
      lastMessage?: Message | null;
      unreadCount?: number;
      updatedAt?: string;
    };

export interface TypingPayload {
  conversationId: string;
  userId: string;
}

export interface PresencePayload {
  userId: string;
  isOnline: boolean;
}

export interface SocketErrorPayload {
  message: string;
  code?: string;
  conversationId?: string;
}

// ---------------------------------------------------------------------------
// Event maps (socket.io-client generics)
// ---------------------------------------------------------------------------

export interface ServerToClientEvents {
  "message:new": (payload: MessageNewPayload) => void;
  "message:deleted": (payload: MessageDeletedPayload) => void;
  "message:read": (payload: MessageReadPayload) => void;
  "conversation:updated": (payload: ConversationUpdatedPayload) => void;
  "typing:start": (payload: TypingPayload) => void;
  "typing:stop": (payload: TypingPayload) => void;
  "presence:update": (payload: PresencePayload) => void;
  "socket:error": (payload: SocketErrorPayload) => void;
}

export interface ClientToServerEvents {
  "conversation:join": (payload: JoinConversationPayload) => void;
  "conversation:leave": (payload: JoinConversationPayload) => void;
  "message:send": (
    payload: SendMessageSocketPayload,
    ack: (response: SendMessageAck) => void,
  ) => void;
  "message:delete": (
    payload: DeleteMessageSocketPayload,
    ack: (response: DeleteMessageAck) => void,
  ) => void;
  "message:read": (payload: MarkReadSocketPayload) => void;
  "typing:start": (payload: TypingPayload) => void;
  "typing:stop": (payload: TypingPayload) => void;
}

export type SocketStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "disconnected"
  | "error";
