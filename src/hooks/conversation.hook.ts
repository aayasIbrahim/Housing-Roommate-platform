import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  createConversation,
  deleteMessage,
  getAllConversations,
  getConversationById,
  getMessages,
  getMyConversations,
  getUnreadMessageCount,
  markConversationAsRead,
  sendMessage,
} from "@/api";
import { meQueryKey, useGetMe } from "@/hooks/auth.hook";
import { useSocket, useSocketIsConnected } from "@/hooks/socket.hook";
import {
  normalizeMessagePayload,
  type AppSocket,
} from "@/lib/socket";
import type {
  ApiResponse,
  ConversationListQuery,
  CreateConversationPayload,
  MarkConversationAsReadResult,
  MeUser,
  Message,
  MessageListQuery,
  SendMessagePayload,
} from "@/types";

export const myConversationsQueryKey = (query?: ConversationListQuery) =>
  ["conversations", "my", query ?? {}] as const;

export const allConversationsQueryKey = (query?: ConversationListQuery) =>
  ["conversations", "admin-all", query ?? {}] as const;

export const conversationQueryKey = (id: string) =>
  ["conversations", "detail", id] as const;

export const messagesQueryKey = (
  conversationId: string,
  query?: MessageListQuery,
) => ["conversations", "messages", conversationId, query ?? {}] as const;

export const unreadMessageCountQueryKey = [
  "conversations",
  "unread-count",
] as const;

// ---------------------------------------------------------------------------
// Cache helpers (optimistic updates + realtime upserts)
// ---------------------------------------------------------------------------

const SOCKET_ACK_TIMEOUT_MS = 3_000;

function messagesQueryPrefix(conversationId: string) {
  return ["conversations", "messages", conversationId] as const;
}

/** Only page-1 (newest) message queries receive upserts; older pages refetch. */
function isFirstMessagesPage(queryKey: readonly unknown[]): boolean {
  const query = queryKey[3] as MessageListQuery | undefined;
  return !query?.page || query.page === 1;
}

function sameMessage(a: Message, b: Message): boolean {
  return (
    a.id === b.id ||
    (Boolean(b.clientMessageId) && a.clientMessageId === b.clientMessageId)
  );
}

function upsertMessageInCache(
  queryClient: QueryClient,
  message: Message,
  options?: { replaceId?: string },
) {
  const entries = queryClient.getQueriesData<ApiResponse<Message[]>>({
    queryKey: messagesQueryPrefix(message.conversationId),
  });
  for (const [queryKey, data] of entries) {
    if (!data || !isFirstMessagesPage(queryKey)) continue;
    const withoutTemp = options?.replaceId
      ? data.data.filter((m) => m.id !== options.replaceId)
      : data.data;
    const exists = withoutTemp.some((m) => sameMessage(m, message));
    queryClient.setQueryData<ApiResponse<Message[]>>(queryKey, {
      ...data,
      // Page 1 is fetched `desc` in the thread; the thread re-sorts anyway.
      data: exists
        ? withoutTemp.map((m) => (sameMessage(m, message) ? message : m))
        : [message, ...withoutTemp],
    });
  }
}

function removeMessageFromCache(
  queryClient: QueryClient,
  conversationId: string,
  messageId: string,
) {
  const entries = queryClient.getQueriesData<ApiResponse<Message[]>>({
    queryKey: messagesQueryPrefix(conversationId),
  });
  for (const [queryKey, data] of entries) {
    if (!data) continue;
    queryClient.setQueryData<ApiResponse<Message[]>>(queryKey, {
      ...data,
      data: data.data.filter((m) => m.id !== messageId),
    });
  }
}

function markMessagesReadInCache(
  queryClient: QueryClient,
  conversationId: string,
  readerId: string | undefined,
  readAt: string,
) {
  const entries = queryClient.getQueriesData<ApiResponse<Message[]>>({
    queryKey: messagesQueryPrefix(conversationId),
  });
  for (const [queryKey, data] of entries) {
    if (!data) continue;
    queryClient.setQueryData<ApiResponse<Message[]>>(queryKey, {
      ...data,
      data: data.data.map((m) =>
        m.senderId !== readerId && !m.readAt ? { ...m, readAt } : m,
      ),
    });
  }
}

function invalidateConversations(
  queryClient: QueryClient,
  options?: { includeMessages?: boolean },
) {
  void queryClient.invalidateQueries({
    predicate: (query) =>
      query.queryKey[0] === "conversations" &&
      (options?.includeMessages === true || query.queryKey[1] !== "messages"),
  });
}

function snapshotMessages(
  queryClient: QueryClient,
  conversationId: string,
): [readonly unknown[], ApiResponse<Message[]> | undefined][] {
  return queryClient.getQueriesData<ApiResponse<Message[]>>({
    queryKey: messagesQueryPrefix(conversationId),
  });
}

function restoreMessages(
  queryClient: QueryClient,
  snapshot: [readonly unknown[], ApiResponse<Message[]> | undefined][],
) {
  for (const [queryKey, data] of snapshot) {
    if (data) queryClient.setQueryData(queryKey, data);
  }
}

function optimisticMessage(
  queryClient: QueryClient,
  conversationId: string,
  body: string,
  clientMessageId: string,
): Message | null {
  const me = queryClient.getQueryData<ApiResponse<MeUser>>(meQueryKey)?.data;
  if (!me) return null;
  return {
    id: `temp-${clientMessageId}`,
    conversationId,
    senderId: me.id,
    body,
    clientMessageId,
    readAt: null,
    createdAt: new Date().toISOString(),
    sender: {
      id: me.id,
      email: me.email,
      firstName: me.firstName,
      lastName: me.lastName,
      imageUrl: me.imageUrl,
      role: me.role,
    },
  };
}

// ---------------------------------------------------------------------------
// Socket-first transports (mirrors the backend ack contract:
// `{ ok: true, data } | { ok: false, error }`). REST fallback keeps the app
// working when the socket is down / disabled (SOCKET_IO_ENABLED=false) /
// the ack times out — retries reuse the same `clientMessageId`, so the
// backend dedupes instead of creating a duplicate message.
// ---------------------------------------------------------------------------

function isAckTimeout(error: unknown): boolean {
  return error instanceof Error && error.message.includes("timed out");
}

async function sendViaSocket(
  socket: AppSocket | null,
  conversationId: string,
  body: string,
  clientMessageId: string,
): Promise<ApiResponse<Message> | null> {
  if (!socket?.connected) return null;
  try {
    const ack = await socket
      .timeout(SOCKET_ACK_TIMEOUT_MS)
      .emitWithAck("message:send", { conversationId, body, clientMessageId });
    if (ack.ok) {
      return {
        success: true,
        statusCode: 201,
        message: "Message sent",
        data: ack.data,
      };
    }
    // A structured rejection (validation/permission/rate-limit) must not
    // fall through to REST — it would fail the same way, or worse, double-send.
    throw new Error(ack.error);
  } catch (error) {
    // Timeout / disconnected mid-flight: the caller falls back to REST with
    // the same clientMessageId (idempotent on the backend).
    if (isAckTimeout(error)) return null;
    throw error;
  }
}

async function markReadViaSocket(
  socket: AppSocket | null,
  conversationId: string,
): Promise<ApiResponse<MarkConversationAsReadResult> | null> {
  if (!socket?.connected) return null;
  try {
    const ack = await socket
      .timeout(SOCKET_ACK_TIMEOUT_MS)
      .emitWithAck("message:read", { conversationId });
    if (ack.ok) {
      return {
        success: true,
        statusCode: 200,
        message: "Marked as read",
        data: ack.data,
      };
    }
    throw new Error(ack.error);
  } catch (error) {
    if (isAckTimeout(error)) return null;
    throw error;
  }
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

/**
 * POST /conversations — open/reuse a conversation (optional first message).
 * When a first message is attached, a `clientMessageId` is generated so a
 * retry cannot append it twice (the backend create is otherwise idempotent
 * per seeker+property+owner, but appended messages are not).
 */
export function useCreateConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateConversationPayload) =>
      createConversation({
        ...payload,
        clientMessageId:
          payload.message && !payload.clientMessageId
            ? crypto.randomUUID()
            : payload.clientMessageId,
      }),
    onSuccess: () => invalidateConversations(queryClient),
  });
}

/** GET /conversations/my — the signed-in user's inbox (any role). */
export function useMyConversations(query?: ConversationListQuery) {
  return useQuery({
    queryKey: myConversationsQueryKey(query),
    queryFn: () => getMyConversations(query),
    placeholderData: (previous) => previous,
  });
}

/** GET /conversations/admin/all — ADMIN only; every conversation. */
export function useAllConversations(query?: ConversationListQuery) {
  return useQuery({
    queryKey: allConversationsQueryKey(query),
    queryFn: () => getAllConversations(query),
    placeholderData: (previous) => previous,
  });
}

/**
 * List hook for the inbox screens: `mode="my"` reads the signed-in user's
 * conversations, `mode="admin"` reads all of them (ADMIN only). One
 * unconditional `useQuery` whose key/fetcher follow the mode, so callers
 * don't pick between two hooks.
 */
export function useConversationList(
  mode: "my" | "admin",
  query?: ConversationListQuery,
) {
  return useQuery({
    queryKey:
      mode === "admin"
        ? allConversationsQueryKey(query)
        : myConversationsQueryKey(query),
    queryFn: () =>
      mode === "admin" ? getAllConversations(query) : getMyConversations(query),
    placeholderData: (previous) => previous,
  });
}

/** GET /conversations/:id — participant or ADMIN; disabled without an id. */
export function useConversation(id?: string) {
  return useQuery({
    queryKey: conversationQueryKey(id ?? ""),
    queryFn: () => getConversationById(id as string),
    enabled: Boolean(id),
  });
}

/**
 * GET /conversations/:id/messages — one page of a thread; disabled without a
 * conversation id. Polls as a safety net only while the socket is down;
 * when connected, `useConversationRealtime` keeps the cache fresh (and
 * refetches on reconnect, per the backend protocol notes).
 */
export function useMessages(conversationId?: string, query?: MessageListQuery) {
  const isConnected = useSocketIsConnected();
  return useQuery({
    queryKey: messagesQueryKey(conversationId ?? "", query),
    queryFn: () => getMessages(conversationId as string, query),
    enabled: Boolean(conversationId),
    refetchInterval: isConnected ? false : 15_000,
    staleTime: 15_000,
  });
}

/**
 * GET /conversations/my/unread-count — backs the header inbox badge. The
 * socket invalidates it in realtime; polling remains the offline fallback.
 */
export function useUnreadMessageCount(enabled = true) {
  const isConnected = useSocketIsConnected();
  return useQuery({
    queryKey: unreadMessageCountQueryKey,
    queryFn: getUnreadMessageCount,
    enabled,
    refetchInterval: isConnected ? false : 30_000,
    staleTime: 30_000,
  });
}

// ---------------------------------------------------------------------------
// Mutations (optimistic + socket-first with REST fallback)
// ---------------------------------------------------------------------------

/**
 * Send a message: `message:send` over the socket when connected, else
 * POST /conversations/:id/messages. Both carry the same `clientMessageId`
 * (generated per outgoing message) so a lost ack + REST fallback can never
 * duplicate the message on the backend.
 */
export function useSendMessage() {
  const queryClient = useQueryClient();
  const { socket } = useSocket();

  return useMutation({
    mutationFn: async ({
      conversationId,
      payload,
    }: {
      conversationId: string;
      payload: SendMessagePayload;
    }) => {
      const clientMessageId = payload.clientMessageId ?? crypto.randomUUID();
      const viaSocket = await sendViaSocket(
        socket,
        conversationId,
        payload.body,
        clientMessageId,
      );
      return (
        viaSocket ??
        (await sendMessage(conversationId, { ...payload, clientMessageId }))
      );
    },
    onMutate: async ({ conversationId, payload }) => {
      const clientMessageId = payload.clientMessageId ?? crypto.randomUUID();
      const tempId = `temp-${clientMessageId}`;
      await queryClient.cancelQueries({
        queryKey: messagesQueryPrefix(conversationId),
      });
      const snapshot = snapshotMessages(queryClient, conversationId);
      const optimistic = optimisticMessage(
        queryClient,
        conversationId,
        payload.body,
        clientMessageId,
      );
      if (optimistic) upsertMessageInCache(queryClient, optimistic);
      return { snapshot, conversationId, tempId };
    },
    onError: (_error, _variables, context) => {
      if (context) restoreMessages(queryClient, context.snapshot);
    },
    onSuccess: (data, _variables, context) => {
      if (context) {
        upsertMessageInCache(queryClient, data.data, {
          replaceId: context.tempId,
        });
      }
    },
    onSettled: (_data, _error, variables) => {
      invalidateConversations(queryClient);
      void queryClient.invalidateQueries({
        queryKey: messagesQueryPrefix(variables.conversationId),
        refetchType: "none",
      });
    },
  });
}

/**
 * Mark a conversation read: `message:read` over the socket when connected
 * (persists via ConversationService and broadcasts the receipt), else
 * PATCH /conversations/:id/read. Never both — the socket path already does
 * the REST path's job server-side.
 */
export function useMarkConversationAsRead() {
  const queryClient = useQueryClient();
  const { socket } = useSocket();

  return useMutation({
    mutationFn: async (conversationId: string) => {
      const viaSocket = await markReadViaSocket(socket, conversationId);
      return viaSocket ?? (await markConversationAsRead(conversationId));
    },
    onMutate: async (conversationId) => {
      await queryClient.cancelQueries({
        queryKey: messagesQueryPrefix(conversationId),
      });
      const snapshot = snapshotMessages(queryClient, conversationId);
      const me = queryClient.getQueryData<ApiResponse<MeUser>>(meQueryKey)
        ?.data;
      markMessagesReadInCache(
        queryClient,
        conversationId,
        me?.id,
        new Date().toISOString(),
      );
      return { snapshot };
    },
    onError: (_error, _id, context) => {
      if (context) restoreMessages(queryClient, context.snapshot);
    },
    onSettled: () => invalidateConversations(queryClient),
  });
}

/**
 * DELETE /conversations/:id/messages/:messageId — REST only: the backend
 * has no `message:delete` socket handler; it broadcasts `message:deleted`
 * after the REST delete persists.
 */
export function useDeleteMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      conversationId,
      messageId,
    }: {
      conversationId: string;
      messageId: string;
    }) => deleteMessage(conversationId, messageId),
    onMutate: async ({ conversationId, messageId }) => {
      await queryClient.cancelQueries({
        queryKey: messagesQueryPrefix(conversationId),
      });
      const snapshot = snapshotMessages(queryClient, conversationId);
      removeMessageFromCache(queryClient, conversationId, messageId);
      return { snapshot };
    },
    onError: (_error, _variables, context) => {
      if (context) restoreMessages(queryClient, context.snapshot);
    },
    onSettled: () => invalidateConversations(queryClient),
  });
}

// ---------------------------------------------------------------------------
// Realtime subscriptions
// ---------------------------------------------------------------------------

/**
 * Joins the conversation room (`conversation:join`, participants only on the
 * backend — gate with `enabled` for non-participants such as admins) and
 * folds socket events into the React Query cache without a refetch:
 * `message:new` / `message:deleted` / `message:read`, plus `presence:sync` /
 * `presence:update` exposed as `onlineUserIds`.
 *
 * Re-joins on every (re)connect and refetches the thread history then, per
 * the backend protocol ("after reconnect, refetch over REST and re-join").
 * Leaves on unmount. No-op without a socket — the polling fallback in
 * `useMessages` takes over.
 */
export function useConversationRealtime(
  conversationId?: string,
  options?: { enabled?: boolean },
) {
  const { socket, isConnected } = useSocket();
  const queryClient = useQueryClient();
  const enabled = Boolean(conversationId && options?.enabled !== false);
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>([]);

  useEffect(() => {
    setOnlineUserIds([]);
    if (!socket || !enabled || !conversationId) return;

    const join = () => {
      socket.emit(
        "conversation:join",
        { conversationId },
        (res) => {
          // 403 for non-participants / 404 are expected for gated callers
          // (e.g. admin oversight); REST remains available either way.
          if (!res.ok) return;
        },
      );
      // Heal anything missed while disconnected.
      void queryClient.invalidateQueries({
        queryKey: messagesQueryPrefix(conversationId),
      });
    };

    const onMessageNew = (payload: unknown) => {
      const message = normalizeMessagePayload(
        payload as Parameters<typeof normalizeMessagePayload>[0],
      );
      if (!message) return;
      upsertMessageInCache(queryClient, message);
      invalidateConversations(queryClient);
    };

    const onMessageDeleted = (payload: {
      conversationId: string;
      messageId: string;
    }) => {
      if (payload.conversationId !== conversationId) return;
      removeMessageFromCache(queryClient, conversationId, payload.messageId);
      invalidateConversations(queryClient);
    };

    const onMessageRead = (payload: {
      conversationId: string;
      readerId?: string;
      readAt?: string;
    }) => {
      if (payload.conversationId !== conversationId) return;
      markMessagesReadInCache(
        queryClient,
        conversationId,
        payload.readerId,
        payload.readAt ?? new Date().toISOString(),
      );
      invalidateConversations(queryClient);
    };

    const onPresenceSync = (payload: {
      conversationId: string;
      onlineUserIds: string[];
    }) => {
      if (payload.conversationId !== conversationId) return;
      setOnlineUserIds(payload.onlineUserIds);
    };

    const onPresenceUpdate = (payload: {
      conversationId: string;
      userId: string;
      online: boolean;
    }) => {
      if (payload.conversationId !== conversationId) return;
      setOnlineUserIds((prev) =>
        payload.online
          ? prev.includes(payload.userId)
            ? prev
            : [...prev, payload.userId]
          : prev.filter((id) => id !== payload.userId),
      );
    };

    socket.on("message:new", onMessageNew);
    socket.on("message:deleted", onMessageDeleted);
    socket.on("message:read", onMessageRead);
    socket.on("presence:sync", onPresenceSync);
    socket.on("presence:update", onPresenceUpdate);
    socket.on("connect", join);
    if (isConnected) join();

    return () => {
      socket.off("message:new", onMessageNew);
      socket.off("message:deleted", onMessageDeleted);
      socket.off("message:read", onMessageRead);
      socket.off("presence:sync", onPresenceSync);
      socket.off("presence:update", onPresenceUpdate);
      socket.off("connect", join);
      socket.emit("conversation:leave", { conversationId }, () => undefined);
    };
  }, [socket, isConnected, conversationId, enabled, queryClient]);

  return { onlineUserIds };
}

/**
 * Typing indicator for one thread: tracks who is typing, and exposes
 * throttled `typing:start` / `typing:stop` emitters for the composer
 * (payloads carry only `{ conversationId }` — the server derives the user
 * and only forwards for sockets that joined the room; starts are throttled
 * server-side too, and stopped automatically on send/disconnect).
 */
export function useTypingIndicator(conversationId?: string) {
  const { socket } = useSocket();
  const { data: meData } = useGetMe();
  const currentUserId = meData?.data?.id;
  const [typingUserIds, setTypingUserIds] = useState<string[]>([]);
  const lastStartRef = useRef(0);
  const isTypingRef = useRef(false);

  useEffect(() => {
    if (!socket || !conversationId) return;

    const onStart = (payload: { conversationId: string; userId: string }) => {
      if (payload.conversationId !== conversationId) return;
      if (payload.userId === currentUserId) return;
      setTypingUserIds((prev) =>
        prev.includes(payload.userId) ? prev : [...prev, payload.userId],
      );
    };
    const onStop = (payload: { conversationId: string; userId: string }) => {
      if (payload.conversationId !== conversationId) return;
      setTypingUserIds((prev) => prev.filter((id) => id !== payload.userId));
    };

    socket.on("typing:start", onStart);
    socket.on("typing:stop", onStop);
    return () => {
      socket.off("typing:start", onStart);
      socket.off("typing:stop", onStop);
      if (isTypingRef.current && conversationId) {
        socket.emit("typing:stop", { conversationId });
        isTypingRef.current = false;
      }
      setTypingUserIds([]);
    };
  }, [socket, conversationId, currentUserId]);

  const startTyping = useCallback(() => {
    if (!socket?.connected || !conversationId) return;
    const now = Date.now();
    if (isTypingRef.current && now - lastStartRef.current < 2_000) return;
    lastStartRef.current = now;
    isTypingRef.current = true;
    socket.emit("typing:start", { conversationId });
  }, [socket, conversationId]);

  const stopTyping = useCallback(() => {
    if (!socket?.connected || !conversationId) return;
    if (!isTypingRef.current) return;
    isTypingRef.current = false;
    socket.emit("typing:stop", { conversationId });
  }, [socket, conversationId]);

  return { typingUserIds, isOtherTyping: typingUserIds.length > 0, startTyping, stopTyping };
}
