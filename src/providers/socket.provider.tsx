"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createContext, useEffect, useState, type ReactNode } from "react";

import { useGetMe } from "@/hooks/auth.hook";
import { disconnectSocket, getSocket, type AppSocket } from "@/lib/socket";
import type { SocketStatus } from "@/types";

interface SocketContextValue {
  socket: AppSocket | null;
  status: SocketStatus;
  isConnected: boolean;
}

export const SocketContext = createContext<SocketContextValue>({
  socket: null,
  status: "idle",
  isConnected: false,
});

/**
 * Owns the app-wide Socket.IO connection.
 *
 * Lifecycle follows the session: connects once `GET /auth/me` succeeds and
 * disconnects on logout (me-cache cleared). Reconnection is handled by
 * socket.io-client (exponential backoff); room membership is re-established
 * by `useConversationRealtime` on every `connect`.
 *
 * Global conversation events invalidate the inbox lists + unread badge here
 * so they stay fresh on the list pages too, where no thread is joined.
 * The thread hook additionally upserts incoming messages into its cache —
 * both listeners can coexist because the invalidation predicate skips the
 * per-conversation message queries.
 */
export default function SocketProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { data: meData } = useGetMe();
  const userId = meData?.data?.id;
  const [status, setStatus] = useState<SocketStatus>("idle");
  const [socket, setSocket] = useState<AppSocket | null>(null);

  useEffect(() => {
    if (!userId) {
      disconnectSocket();
      setSocket(null);
      setStatus("idle");
      return;
    }

    const client = getSocket();
    if (!client) return;
    setSocket(client);
    setStatus(client.connected ? "connected" : "connecting");

    const invalidateConversationLists = () => {
      void queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === "conversations" &&
          query.queryKey[1] !== "messages",
      });
    };

    const onConnect = () => setStatus("connected");
    const onDisconnect = () => setStatus("disconnected");
    const onConnectError = () => setStatus("error");
    const onMessageNew = () => invalidateConversationLists();
    const onConversationUpdated = () => invalidateConversationLists();
    const onMessageDeleted = () => invalidateConversationLists();
    const onMessageRead = () => invalidateConversationLists();

    client.on("connect", onConnect);
    client.on("disconnect", onDisconnect);
    client.on("connect_error", onConnectError);
    client.on("message:new", onMessageNew);
    client.on("conversation:updated", onConversationUpdated);
    client.on("message:deleted", onMessageDeleted);
    client.on("message:read", onMessageRead);

    if (!client.connected) client.connect();

    return () => {
      client.off("connect", onConnect);
      client.off("disconnect", onDisconnect);
      client.off("connect_error", onConnectError);
      client.off("message:new", onMessageNew);
      client.off("conversation:updated", onConversationUpdated);
      client.off("message:deleted", onMessageDeleted);
      client.off("message:read", onMessageRead);
    };
  }, [userId, queryClient]);

  return (
    <SocketContext.Provider
      value={{ socket, status, isConnected: status === "connected" }}
    >
      {children}
    </SocketContext.Provider>
  );
}
