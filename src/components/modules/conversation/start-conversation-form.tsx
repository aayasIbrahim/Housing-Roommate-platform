"use client";

import { useForm } from "@tanstack/react-form";
import { MessageSquare } from "lucide-react";

import {
  formatPropertyDate,
  formatRentAmount,
} from "@/components/modules/property/property.shared";
import { selectClassName } from "@/components/modules/owner-application/owner-application.shared";
import { toastError } from "@/components/modules/owner-application/owner-application.shared";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useCreateConversation, useMyBookings } from "@/hooks";
import type {
  Conversation,
  CreateConversationPayload,
  Property,
} from "@/types";
import { startConversationFormSchema } from "@/validations/conversation.validation";

/** The listing facts the dialog needs from the property being messaged about. */
export type StartConversationProperty = Pick<
  Property,
  "id" | "title" | "rentAmount" | "currency" | "city" | "owner"
>;

/** Every form input stays a string; conversion happens on submit. */
interface FormState {
  bookingId: string;
  message: string;
}

const textareaClassName =
  "rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";

/** Form values -> POST /conversations payload ("" = unset, like BookingForm). */
function toCreatePayload(
  propertyId: string,
  values: FormState,
): CreateConversationPayload {
  const parsed = startConversationFormSchema.parse({
    bookingId: values.bookingId.trim(),
    message: values.message.trim(),
  });
  return {
    propertyId,
    bookingId: parsed.bookingId || undefined,
    message: parsed.message || undefined,
  };
}

/**
 * "Message owner" form (TanStack Form + Zod), used in a dialog on the seeker
 * property detail page. POST /conversations is idempotent on the backend —
 * reopening a property returns the existing thread (and appends the message
 * when one is given) instead of creating a duplicate.
 */
export function StartConversationForm({
  property,
  onSuccess,
  onCancel,
}: {
  property: StartConversationProperty;
  /** Called with the conversation id after create/reuse (e.g. open the thread). */
  onSuccess?: (conversationId: string) => void;
  /** When given, a Cancel button closes without submitting. */
  onCancel?: () => void;
}) {
  const { mutate: createConversation, isPending } = useCreateConversation();
  // The backend only lets a seeker link their OWN booking on THIS property,
  // so the select is only offered when such bookings exist.
  const { data: bookingsData } = useMyBookings({
    propertyId: property.id,
    limit: 100,
  });
  const bookings = bookingsData?.data ?? [];

  const form = useForm({
    defaultValues: {
      bookingId: "",
      message: "",
    } satisfies FormState,
    validators: {
      onSubmit: startConversationFormSchema,
    },
    onSubmit: ({ value }) => {
      createConversation(toCreatePayload(property.id, value), {
        onSuccess: (data: { data: Conversation }) => {
          toast.add({
            title: "Conversation opened",
            description: `You can message ${property.owner.firstName} about "${property.title}" now.`,
            type: "success",
          });
          onSuccess?.(data.data.id);
        },
        onError: (err) => toastError(err, "Failed to start the conversation."),
      });
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
      className="space-y-5"
    >
      <div className="rounded-xl bg-[#f4f8f5] px-4 py-3 text-sm text-[#263b35]">
        <p className="font-semibold text-[#172a25]">{property.title}</p>
        <p className="mt-1 text-xs leading-5 text-[#40554d]">
          {property.city} ·{" "}
          <span className="font-semibold text-[#176b5b]">
            {formatRentAmount(property.rentAmount, property.currency)}
          </span>{" "}
          · Owner: {property.owner.firstName} {property.owner.lastName ?? ""}
        </p>
      </div>

      <FieldGroup className="gap-4">
        {bookings.length > 0 && (
          <form.Field name="bookingId">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Link a booking{" "}
                    <span className="font-normal">(optional)</span>
                  </FieldLabel>
                  <select
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    className={selectClassName}
                  >
                    <option value="">No booking — just asking</option>
                    {bookings.map((booking) => (
                      <option key={booking.id} value={booking.id}>
                        {booking.status} · move-in{" "}
                        {formatPropertyDate(booking.moveInDate)}
                      </option>
                    ))}
                  </select>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
        )}

        <form.Field name="message">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel
                  className="text-[13px] font-semibold text-[#263b35]"
                  htmlFor={field.name}
                >
                  Message{" "}
                  <span className="font-normal">
                    (optional — you can also just open the thread)
                  </span>
                </FieldLabel>
                <Textarea
                  id={field.name}
                  name={field.name}
                  rows={4}
                  maxLength={5000}
                  placeholder={`Hi ${property.owner.firstName}, I have a question about this property…`}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  className={textareaClassName}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>
      </FieldGroup>

      <div className="flex flex-wrap justify-end gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onCancel}
            className="rounded-xl px-4"
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-[#176b5b] px-5 text-white hover:bg-[#12594c]"
        >
          {isPending ? (
            <>
              <Spinner /> Opening…
            </>
          ) : (
            <>
              <MessageSquare aria-hidden="true" className="size-4" />
              Open conversation
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
