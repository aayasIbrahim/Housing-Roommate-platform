import { z } from "zod";

// Mirrors the backend's conversation.validation.ts. The API schemas keep the
// backend's shapes; the form schema below keeps every input a string (like
// bookingFormSchema) and is converted to a payload on submit.

/** POST /conversations payload. The optional `message` is sent as the first
 * message when the conversation is opened (or appended when it already
 * exists — the backend create is idempotent per seeker+property+owner). */
export const createConversationSchema = z.object({
  propertyId: z.uuid({ error: "A valid propertyId is required" }),
  bookingId: z.uuid({ error: "bookingId must be a valid id" }).optional(),
  message: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(5000)
    .optional(),
  // Idempotency key for the optional first message (backend accepts it on
  // both REST creates and `message:send`; a retry with the same id returns
  // the already-saved message instead of duplicating it).
  clientMessageId: z
    .uuid({ error: "clientMessageId must be a valid id" })
    .optional(),
});

export type CreateConversationPayload = z.infer<
  typeof createConversationSchema
>;

/** POST /conversations/:id/messages payload (also the `message:send`
 * socket payload minus `conversationId`). */
export const sendMessageSchema = z.object({
  body: z
    .string({ error: "Message body is required" })
    .trim()
    .min(1, "Message body is required")
    .max(5000, "Message can be at most 5000 characters"),
  clientMessageId: z
    .uuid({ error: "clientMessageId must be a valid id" })
    .optional(),
});

export type SendMessagePayload = z.infer<typeof sendMessageSchema>;

/**
 * "Message owner" dialog form values — every input stays a string until
 * submit ("" = unset for the optional fields). Mirrors the API schema's
 * limits; `bookingId` is only offered when the seeker already has a booking
 * on this property (the backend rejects bookings of someone else / another
 * property).
 */
export const startConversationFormSchema = z.object({
  bookingId: z.string().trim(),
  message: z.string().trim().max(5000),
});

export type StartConversationFormValues = z.infer<
  typeof startConversationFormSchema
>;
