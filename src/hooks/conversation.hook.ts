import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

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
import type {
  ConversationListQuery,
  CreateConversationPayload,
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

function invalidateConversations(queryClient: QueryClient) {
  // One prefix covers the my/admin lists, unread badge, detail and message
  // threads — a sent/read/deleted message touches all of them.
  void queryClient.invalidateQueries({ queryKey: ["conversations"] });
}

/** POST /conversations — open/reuse a conversation (optional first message). */
export function useCreateConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateConversationPayload) =>
      createConversation(payload),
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
 * conversation id. Polls quietly because the backend has no realtime channel:
 * new messages from the other party arrive without a page reload.
 */
export function useMessages(conversationId?: string, query?: MessageListQuery) {
  return useQuery({
    queryKey: messagesQueryKey(conversationId ?? "", query),
    queryFn: () => getMessages(conversationId as string, query),
    enabled: Boolean(conversationId),
    refetchInterval: 15_000,
    staleTime: 15_000,
  });
}

/**
 * GET /conversations/my/unread-count — backs the header inbox badge, so it
 * polls quietly in the background (like the notifications bell).
 */
export function useUnreadMessageCount(enabled = true) {
  return useQuery({
    queryKey: unreadMessageCountQueryKey,
    queryFn: getUnreadMessageCount,
    enabled,
    refetchInterval: 30_000,
    staleTime: 30_000,
  });
}

/** POST /conversations/:id/messages — refreshes thread, lists and badge. */
export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      conversationId,
      payload,
    }: {
      conversationId: string;
      payload: SendMessagePayload;
    }) => sendMessage(conversationId, payload),
    onSuccess: () => invalidateConversations(queryClient),
  });
}

/** PATCH /conversations/:id/read — refreshes thread, lists and badge. */
export function useMarkConversationAsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (conversationId: string) =>
      markConversationAsRead(conversationId),
    onSuccess: () => invalidateConversations(queryClient),
  });
}

/** DELETE /conversations/:id/messages/:messageId — refreshes thread and lists. */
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
    onSuccess: () => invalidateConversations(queryClient),
  });
}
