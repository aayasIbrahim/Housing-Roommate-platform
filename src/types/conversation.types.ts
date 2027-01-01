import type { BookingStatus, DecimalValue } from "@/types/admin.types";
import type { ListingStatus } from "@/types/admin.types";
import type { PropertyImage, PropertyType } from "@/types/property.types";
import type { Role } from "@/types/user.types";

// Conversation shapes mirror the backend's
// src/app/module/conversation/* module (mounted at /api/v1/conversations)
// and prisma/schema/marketplace.prisma (`Conversation` / `Message` models).
// The service maps the raw include to `lastMessage` + `unreadCount`
// (see `toConversationResponse` in conversation.service.ts).

/** Participant summary included by the backend (`userSelect` in conversation.utils.ts). */
export interface ConversationUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
  imageUrl: string | null;
  role: Role;
}

/** Property summary on a conversation (backend `getConversationInclude`). */
export interface ConversationProperty {
  id: string;
  title: string;
  city: string;
  propertyType: PropertyType;
  status: ListingStatus;
  rentAmount: DecimalValue;
  currency: string;
  ownerId: string;
  /** At most one image (the primary one first). */
  images: PropertyImage[];
}

/** Booking summary linked to a conversation (`null` when none is attached). */
export interface ConversationBooking {
  id: string;
  status: BookingStatus;
  moveInDate: string;
  moveOutDate: string | null;
  rentAmount: DecimalValue;
  currency: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  /** Client-generated idempotency UUID for the send (`null` on legacy rows). */
  clientMessageId: string | null;
  /** `null` while unread by the other party; set by PATCH /:id/read. */
  readAt: string | null;
  createdAt: string;
  sender: ConversationUser;
}

export interface Conversation {
  id: string;
  propertyId: string;
  seekerId: string;
  ownerId: string;
  bookingId: string | null;
  createdAt: string;
  updatedAt: string;
  property: ConversationProperty;
  seeker: ConversationUser;
  owner: ConversationUser;
  booking: ConversationBooking | null;
  /** Newest message, or `null` when nothing has been sent yet. */
  lastMessage: Message | null;
  /**
   * Unread messages from the other party for the caller (the total unread
   * on the admin list, where no caller-specific count applies).
   */
  unreadCount: number;
}

/** Mirrors `paginateConversations` sort fields in the backend's conversation.utils.ts. */
export type ConversationSortBy = "createdAt" | "updatedAt";

/**
 * Query params shared by GET /conversations/my and GET /conversations/admin/all
 * (backend `buildConversationWhere` + `getMyConversations`). `as`/`unread`
 * are my-list only; `seekerId`/`ownerId` are effectively admin-list filters
 * (on /my they just narrow your own inbox further).
 */
export interface ConversationListQuery {
  page?: number;
  limit?: number;
  sortBy?: ConversationSortBy;
  sortOrder?: "asc" | "desc";
  /** Matches property title/city, seeker/owner name or email, or message body. */
  searchTerm?: string;
  /** My list only: restrict to conversations where I am the seeker/owner. */
  as?: "SEEKER" | "OWNER";
  /** My list only; sent as `?unread=true|false` (the backend rejects anything else). */
  unread?: boolean;
  propertyId?: string;
  bookingId?: string;
  seekerId?: string;
  ownerId?: string;
}

/** Mirrors `paginateMessages` sort fields (only `createdAt`). */
export type MessageSortBy = "createdAt";

/** Query params for GET /conversations/:id/messages (backend `getMessages`). */
export interface MessageListQuery {
  page?: number;
  limit?: number;
  sortBy?: MessageSortBy;
  sortOrder?: "asc" | "desc";
  searchTerm?: string;
  senderId?: string;
  /** Sent as `?isRead=true|false` (the backend rejects anything else). */
  isRead?: boolean;
}

/** GET /conversations/my/unread-count response. */
export interface UnreadMessageCount {
  unreadCount: number;
}

/** PATCH /conversations/:id/read response. */
export interface MarkConversationAsReadResult {
  conversationId: string;
  updatedCount: number;
}

// Payload types inferred from the Zod schemas in
// "@/validations/conversation.validation" (which mirror the backend's
// conversation.validation.ts), re-exported the same way booking payloads are.
export type {
  CreateConversationPayload,
  SendMessagePayload,
  StartConversationFormValues,
} from "@/validations/conversation.validation";
