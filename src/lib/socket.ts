import { io, type Socket } from "socket.io-client";

import type {
  ClientToServerEvents,
  ConversationUpdatedPayload,
  Message,
  MessageNewPayload,
  ServerToClientEvents,
} from "@/types";

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

/**
 * Socket.IO singleton client.
 *
 * Unlike REST (`apiClient`, proxied same-origin through Next rewrites so the
 * httpOnly auth cookies stay first-party), a WebSocket upgrade cannot go
 * through the Next rewrite — the browser connects straight to the backend:
 *
 *   NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
 *
 * Auth reuses the same httpOnly cookies as REST (`withCredentials: true`);
 * the backend socket handshake must accept the cookie (or an `auth` token
 * if it was built that way — see `getSocketOptions`).
 */
function getSocketUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SOCKET_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");

  if (typeof window !== "undefined") {
    const { protocol, hostname } = window.location;
    // Local dev: the frontend runs on :3000, the API on :5000.
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return `${protocol}//${hostname}:5000`;
    }
    // Production behind a reverse proxy that forwards /socket.io.
    return window.location.origin;
  }
  return "http://localhost:5000";
}

function getSocketPath(): string {
  return process.env.NEXT_PUBLIC_SOCKET_PATH?.trim() || "/socket.io";
}

function getNamespace(): string {
  const ns = process.env.NEXT_PUBLIC_SOCKET_NAMESPACE?.trim();
  if (!ns || ns === "/") return "";
  return ns.startsWith("/") ? ns : `/${ns}`;
}

let socket: AppSocket | null = null;

/** Lazily create (but do not connect) the shared socket. Client-only. */
export function getSocket(): AppSocket | null {
  if (typeof window === "undefined") return null;
  if (socket) return socket;

  socket = io(`${getSocketUrl()}${getNamespace()}`, {
    path: getSocketPath(),
    autoConnect: false,
    withCredentials: true,
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1_000,
    reconnectionDelayMax: 5_000,
    timeout: 20_000,
  });
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}

/** Accept a bare `Message` or a `{ conversationId, message }` wrapper. */
export function normalizeMessagePayload(
  payload: MessageNewPayload,
): Message | null {
  if (!payload || typeof payload !== "object") return null;
  const message =
    "message" in payload && payload.message ? payload.message : payload;
  if (!message || typeof message !== "object") return null;
  if (!("id" in message) || !("body" in message)) return null;
  return message as Message;
}

export function normalizeConversationId(
  payload: ConversationUpdatedPayload,
): string | null {
  if (!payload || typeof payload !== "object") return null;
  if ("id" in payload && typeof payload.id === "string") return payload.id;
  if ("conversationId" in payload) return payload.conversationId;
  return null;
}
