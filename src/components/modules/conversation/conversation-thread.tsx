"use client";

import { useForm } from "@tanstack/react-form";
import { useQueries } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  CheckCheck,
  ChevronUp,
  SendHorizonal,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { ConversationAvatar } from "@/components/modules/conversation/Conversation-avatar";
import {
  dayKey,
  formatDayLabel,
  formatMessageTimestamp,
  getConversationUserName,
  getCounterpart,
  isConversationParticipant,
} from "@/components/modules/conversation/conversation.shared";
import { toastError } from "@/components/modules/owner-application/owner-application.shared";
import { ReportButton } from "@/components/modules/report/report-button";
import { InlineConfirm, ListErrorState } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { getMessages } from "@/api";
import {
  messagesQueryKey,
  useConversation,
  useConversationRealtime,
  useDeleteMessage,
  useGetMe,
  useMarkConversationAsRead,
  useSendMessage,
  useSocketIsConnected,
  useTypingIndicator,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { dashboardPathByRole } from "@/routes";
import { Role, type Message } from "@/types";
import { sendMessageSchema } from "@/validations/conversation.validation";

/** Messages per fetch — the backend caps a page at 100 (`paginateMessages`). */
const MESSAGE_PAGE_LIMIT = 100;

const textareaClassName =
  "max-h-32 min-h-11 rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";

/**
 * One conversation thread (/conversations/:id): header with the other party
 * and the property, the chronological message history, and the composer.
 *
 * Messages are fetched newest-first (backend default sort is oldest-first,
 * so the thread asks for `desc`) and merged/de-duped back into chronological
 * order; "Load older messages" pages further back. Realtime delivery is over
 * Socket.IO (`useConversationRealtime`: joins the room for participants,
 * folds `message:new`/`message:read`/`message:deleted` into the cache,
 * refetches on reconnect; `useTypingIndicator` for typing/presence) with
 * REST polling only as the socket-down fallback. Opening the thread (or a
 * new incoming message arriving) marks the other party's messages as read.
 * ADMINs get a read-only view: the backend forbids them from joining the
 * room or sending/marking/deleting.
 */
export function ConversationThread({
  conversationId,
}: {
  conversationId: string;
}) {
  const { data: meData } = useGetMe();
  const user = meData?.data;
  const {
    data: conversationData,
    isPending: isConversationPending,
    isError: isConversationError,
    error: conversationError,
    refetch: refetchConversation,
  } = useConversation(conversationId);
  const conversation = conversationData?.data;
  const dashboardPrefix = user ? dashboardPathByRole[user.role] : undefined;
  const isParticipant = conversation
    ? isConversationParticipant(conversation, user?.id)
    : false;
  const counterpart = conversation
    ? getCounterpart(conversation, user?.id)
    : undefined;

  // Realtime: participants join the conversation room (admins cannot —
  // the backend 403s the join — so they stay REST/polling-only read-only).
  const { onlineUserIds } = useConversationRealtime(conversationId, {
    enabled: isParticipant,
  });
  const { isOtherTyping, startTyping, stopTyping } = useTypingIndicator(
    isParticipant ? conversationId : undefined,
  );
  const isSocketConnected = useSocketIsConnected();
  const isCounterpartOnline = counterpart
    ? onlineUserIds.includes(counterpart.id)
    : false;

  // How many desc pages to load (page 1 = newest messages).
  const [loadedPages, setLoadedPages] = useState(1);

  const pageQueries = useQueries({
    queries: Array.from({ length: loadedPages }, (_, index) => {
      const page = index + 1;
      return {
        queryKey: messagesQueryKey(conversationId, {
          page,
          limit: MESSAGE_PAGE_LIMIT,
          sortBy: "createdAt" as const,
          sortOrder: "desc" as const,
        }),
        queryFn: () =>
          getMessages(conversationId, {
            page,
            limit: MESSAGE_PAGE_LIMIT,
            sortBy: "createdAt",
            sortOrder: "desc",
          }),
        enabled: Boolean(conversationId),
        // Socket-connected threads stay fresh via realtime events (and a
        // refetch on reconnect); poll only as the socket-down fallback.
        refetchInterval: isSocketConnected ? false : 15_000,
        staleTime: 15_000,
      };
    }),
  });

  const messages = useMemo<Message[]>(() => {
    const byId = new Map<string, Message>();
    for (const pageQuery of pageQueries) {
      for (const message of pageQuery.data?.data ?? []) {
        byId.set(message.id, message);
      }
    }
    return [...byId.values()].sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
  }, [pageQueries]);

  const firstPage = pageQueries[0];
  const meta = firstPage?.data?.meta;
  const isMessagesPending = pageQueries.some((q) => q.isPending);
  const messagesError = pageQueries.find((q) => q.isError)?.error;
  const hasOlder = Boolean(meta) && loadedPages < (meta?.totalPages ?? 1);

  function refetchAll() {
    void refetchConversation();
    for (const pageQuery of pageQueries) {
      void pageQuery.refetch();
    }
  }

  // ---- mark-as-read -------------------------------------------------------
  const { mutate: markAsRead } = useMarkConversationAsRead();
  const lastMarkedUnreadIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isParticipant || !user) return;
    const latestUnread = [...messages]
      .reverse()
      .find((m) => m.senderId !== user.id && !m.readAt);
    if (!latestUnread) return;
    if (lastMarkedUnreadIdRef.current === latestUnread.id) return;
    lastMarkedUnreadIdRef.current = latestUnread.id;
    markAsRead(conversationId);
  }, [isParticipant, user, messages, markAsRead, conversationId]);

  // ---- auto-scroll --------------------------------------------------------
  const scrollRef = useRef<HTMLDivElement>(null);
  const nearBottomRef = useRef(true);
  const loadedOnceRef = useRef(false);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || messages.length === 0) return;
    if (!loadedOnceRef.current || nearBottomRef.current) {
      container.scrollTop = container.scrollHeight;
    }
    loadedOnceRef.current = true;
  }, [messages.length]);

  function handleScroll() {
    const container = scrollRef.current;
    if (!container) return;
    nearBottomRef.current =
      container.scrollHeight - container.scrollTop - container.clientHeight <
      160;
  }

  // ---- send (TanStack Form, mirrors the backend sendMessageSchema) -------
  const { mutate: sendMessage, isPending: isSending } = useSendMessage();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(
    null,
  );
  const { mutate: deleteMessage, isPending: isDeleting } = useDeleteMessage();

  const form = useForm({
    defaultValues: { body: "" },
    validators: { onSubmit: sendMessageSchema },
    onSubmit: ({ value }) => {
      stopTyping();
      sendMessage(
        {
          conversationId,
          // One UUID per outgoing message: if the socket ack is lost and
          // the send falls back to REST, the backend dedupes on this id
          // instead of creating a duplicate.
          payload: {
            body: value.body.trim(),
            clientMessageId: crypto.randomUUID(),
          },
        },
        {
          onSuccess: () => form.reset(),
          onError: (err) => toastError(err, "Failed to send the message."),
        },
      );
    },
  });

  function handleDelete(messageId: string) {
    if (isDeleting) return;
    setDeletingId(messageId);
    deleteMessage(
      { conversationId, messageId },
      {
        onSuccess: () => {
          toast.add({ title: "Message deleted", type: "success" });
          setConfirmingDeleteId(null);
        },
        onError: (err) => toastError(err, "Failed to delete the message."),
        onSettled: () => setDeletingId(null),
      },
    );
  }

  const inboxHref = user
    ? user.role === Role.ADMIN
      ? `${dashboardPrefix}/conversations`
      : `${dashboardPrefix}/messages`
    : undefined;
  const propertyImage = conversation?.property.images[0];
  const propertyHref =
    conversation && user?.role === Role.SEEKER
      ? `${dashboardPrefix}/properties/${conversation.propertyId}`
      : undefined;

  if (isConversationPending) {
    return <ConversationThreadSkeleton />;
  }

  if (isConversationError || !conversation) {
    return (
      <ListErrorState
        title="Failed to load this conversation"
        message={getApiErrorMessage(
          conversationError,
          "Failed to load this conversation.",
        )}
        onRetry={() => void refetchConversation()}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        {inboxHref && (
          <Link
            href={inboxHref}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#176b5b] hover:text-[#104c40] hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            All conversations
          </Link>
        )}
        {isParticipant && counterpart && (
          <span className="ml-auto">
            <ReportButton
              targets={{ reportedUserId: counterpart.id }}
              targetLabel={
                getConversationUserName(counterpart) || counterpart.email
              }
              className="rounded-xl px-4"
            />
          </span>
        )}
      </div>

      <div className="rounded-2xl border border-[#dce5df] bg-white shadow-sm shadow-[#153b2f]/5">
        <div className="flex flex-wrap items-center gap-3 border-b border-[#eef3f0] px-5 py-4">
          {counterpart && (
            <span className="relative shrink-0">
              <ConversationAvatar user={counterpart} />
              {isCounterpartOnline && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-white bg-emerald-500"
                />
              )}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#172a25]">
              {user?.role === Role.ADMIN
                ? `${getConversationUserName(conversation.seeker)} ↔ ${getConversationUserName(conversation.owner)}`
                : getConversationUserName(counterpart ?? conversation.owner) ||
                  counterpart?.email}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user?.role === Role.ADMIN
                ? `Seeker ${conversation.seeker.email} · Owner ${conversation.owner.email}`
                : (counterpart?.email ?? "")}
              {isParticipant && isCounterpartOnline ? " · Online" : ""}
              {isParticipant && isOtherTyping ? " · typing…" : ""}
              {!isParticipant && user?.role === Role.ADMIN
                ? " · Read-only admin view"
                : ""}
            </p>
          </div>

          {/* Property strip */}
          <div className="flex items-center gap-3">
            {propertyImage?.url && (
              <img
                src={propertyImage.url}
                alt=""
                className="size-11 rounded-xl object-cover"
              />
            )}
            <div className="text-right">
              {propertyHref ? (
                <Link
                  href={propertyHref}
                  className="text-sm font-medium text-[#176b5b] hover:underline"
                >
                  {conversation.property.title}
                </Link>
              ) : (
                <p className="text-sm font-medium text-[#172a25]">
                  {conversation.property.title}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                {conversation.property.city}
                {conversation.booking
                  ? ` · Booking ${conversation.booking.status}`
                  : ""}
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        {isMessagesPending ? (
          <div className="space-y-3 px-5 py-6" aria-busy="true">
            <span className="sr-only">Loading messages…</span>
            <Skeleton className="h-12 w-2/5 rounded-2xl" />
            <Skeleton className="ml-auto h-12 w-2/5 rounded-2xl" />
            <Skeleton className="h-12 w-1/3 rounded-2xl" />
          </div>
        ) : messagesError ? (
          <div className="px-5 py-6">
            <ListErrorState
              title="Failed to load messages"
              message={getApiErrorMessage(
                messagesError,
                "Failed to load messages.",
              )}
              onRetry={refetchAll}
            />
          </div>
        ) : (
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="h-[52vh] space-y-1 overflow-y-auto px-4 py-4 sm:px-5 lg:h-[58vh]"
            aria-live="polite"
          >
            {hasOlder && (
              <div className="pb-3 text-center">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pageQueries.some((q) => q.isFetching)}
                  onClick={() => setLoadedPages((n) => n + 1)}
                  className="rounded-xl px-4"
                >
                  <ChevronUp aria-hidden="true" className="size-4" />
                  Load older messages
                </Button>
              </div>
            )}

            {messages.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                No messages yet — say hello 👋
              </p>
            ) : (
              messages.map((message, index) => {
                const isOwn = message.senderId === user?.id;
                const showDaySeparator =
                  index === 0 ||
                  dayKey(message.createdAt) !==
                    dayKey(messages[index - 1].createdAt);
                return (
                  <div key={message.id}>
                    {showDaySeparator && (
                      <div className="flex items-center gap-3 py-3">
                        <span className="h-px flex-1 bg-[#eef3f0]" />
                        <span className="rounded-full bg-[#f4f8f5] px-3 py-1 text-[11px] font-medium text-[#6b7f76]">
                          {formatDayLabel(message.createdAt)}
                        </span>
                        <span className="h-px flex-1 bg-[#eef3f0]" />
                      </div>
                    )}

                    {confirmingDeleteId === message.id ? (
                      <div className="py-2">
                        <InlineConfirm
                          message="Delete this message? This can't be undone."
                          confirmLabel="Yes, delete"
                          busy={deletingId === message.id}
                          onConfirm={() => handleDelete(message.id)}
                          onCancel={() => setConfirmingDeleteId(null)}
                        />
                      </div>
                    ) : (
                      <div
                        className={`group flex items-end gap-2 py-1 ${
                          isOwn ? "justify-end" : "justify-start"
                        }`}
                      >
                        {!isOwn && (
                          <ConversationAvatar
                            user={message.sender}
                            size="size-7"
                          />
                        )}
                        <div
                          className={`max-w-[75%] sm:max-w-[65%] ${
                            isOwn ? "text-right" : "text-left"
                          }`}
                        >
                          <div
                            className={`rounded-2xl px-3.5 py-2.5 text-left text-sm leading-6 whitespace-pre-wrap ${
                              isOwn
                                ? "rounded-br-md bg-[#176b5b] text-white"
                                : "rounded-bl-md bg-[#f4f8f5] text-[#263b35]"
                            }`}
                          >
                            {message.body}
                          </div>
                          <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                            {formatMessageTimestamp(message.createdAt)}
                            {isOwn &&
                              (message.readAt ? (
                                <span className="inline-flex items-center gap-0.5 text-[#176b5b]">
                                  <CheckCheck
                                    aria-hidden="true"
                                    className="size-3.5"
                                  />
                                  Read
                                </span>
                              ) : (
                                <Check
                                  aria-hidden="true"
                                  className="size-3.5"
                                />
                              ))}
                          </p>
                        </div>
                        {isOwn && isParticipant && (
                          <button
                            type="button"
                            aria-label="Delete this message"
                            onClick={() => setConfirmingDeleteId(message.id)}
                            className="shrink-0 rounded-full p-1.5 text-red-500 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red-50 focus-visible:opacity-100"
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Typing indicator (socket `typing:start/stop`) */}
        {isParticipant && isOtherTyping && (
          <p className="flex items-center gap-1.5 border-t border-[#eef3f0] px-5 py-2 text-xs text-muted-foreground" aria-live="polite">
            <span className="flex gap-0.5" aria-hidden="true">
              <span className="size-1.5 animate-bounce rounded-full bg-[#6b7f76]" />
              <span className="size-1.5 animate-bounce rounded-full bg-[#6b7f76] [animation-delay:150ms]" />
              <span className="size-1.5 animate-bounce rounded-full bg-[#6b7f76] [animation-delay:300ms]" />
            </span>
            {counterpart
              ? `${getConversationUserName(counterpart) || counterpart.email} is typing…`
              : "Typing…"}
          </p>
        )}

        {/* Composer / read-only note */}
        {isParticipant ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              form.handleSubmit();
            }}
            className="border-t border-[#eef3f0] px-4 py-3 sm:px-5"
          >
            <form.Field name="body">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <div className="flex items-end gap-2">
                      <Textarea
                        id={field.name}
                        name={field.name}
                        rows={1}
                        maxLength={5000}
                        placeholder="Type a message…"
                        aria-label="Type a message"
                        value={field.state.value}
                        onChange={(event) => {
                          field.handleChange(event.target.value);
                          if (event.target.value.trim()) startTyping();
                          else stopTyping();
                        }}
                        onBlur={field.handleBlur}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" && !event.shiftKey) {
                            event.preventDefault();
                            form.handleSubmit();
                          }
                        }}
                        className={`${textareaClassName} flex-1`}
                      />
                      <Button
                        type="submit"
                        disabled={isSending || !field.state.value.trim()}
                        className="size-11 shrink-0 rounded-xl bg-[#176b5b] p-0 text-white hover:bg-[#12594c]"
                        aria-label="Send message"
                      >
                        {isSending ? (
                          <Spinner />
                        ) : (
                          <SendHorizonal
                            aria-hidden="true"
                            className="size-5"
                          />
                        )}
                      </Button>
                    </div>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Enter to send · Shift+Enter for a new line · up to 5,000
              characters
            </p>
          </form>
        ) : (
          <p className="border-t border-[#eef3f0] px-5 py-3 text-xs text-muted-foreground">
            You are viewing this conversation as an admin — only the seeker and
            the owner can take part.
          </p>
        )}
      </div>
    </div>
  );
}

function ConversationThreadSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <span className="sr-only">Loading conversation…</span>
      <Skeleton className="h-5 w-44" />
      <div className="space-y-3 rounded-2xl border border-[#dce5df] bg-white p-5">
        <Skeleton className="h-11 w-72 max-w-full" />
        <Skeleton className="h-[300px] rounded-xl" />
        <Skeleton className="h-11 rounded-xl" />
      </div>
    </div>
  );
}
