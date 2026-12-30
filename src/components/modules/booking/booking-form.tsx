"use client";

import { useForm } from "@tanstack/react-form";
import { CalendarCheck } from "lucide-react";

import {
  formatPropertyDate,
  formatRentAmount,
  RENTAL_PERIOD_LABELS,
} from "@/components/modules/property/property.shared";
import { toastError } from "@/components/modules/owner-application/owner-application.shared";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useCreateBooking } from "@/hooks";
import type { CreateBookingPayload, Property } from "@/types";
import { bookingFormSchema } from "@/validations/booking.validation";

/** The listing facts the form needs from the property being booked. */
export type BookingFormProperty = Pick<
  Property,
  | "id"
  | "title"
  | "rentAmount"
  | "currency"
  | "rentalPeriod"
  | "securityDeposit"
  | "maxOccupants"
  | "minimumStay"
  | "availableFrom"
>;

/** Every form input stays a string; conversion happens on submit. */
interface FormState {
  moveInDate: string;
  moveOutDate: string;
  occupants: string;
  message: string;
}

const inputClassName =
  "h-12 rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] placeholder:text-[#a0ada6] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";
const textareaClassName =
  "rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";

function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Earliest selectable move-in: today, or the listing's available-from date. */
function earliestMoveIn(property: BookingFormProperty): string {
  const today = toDateInputValue(new Date());
  const availableFrom = property.availableFrom?.slice(0, 10);
  return availableFrom && availableFrom > today ? availableFrom : today;
}

/** Form values -> POST /bookings payload (ISO dates, numeric occupants). */
function toCreatePayload(
  propertyId: string,
  values: FormState,
): CreateBookingPayload {
  const parsed = bookingFormSchema.parse({
    moveInDate: values.moveInDate.trim(),
    moveOutDate: values.moveOutDate.trim() || undefined,
    occupants: values.occupants.trim(),
    message: values.message.trim() || undefined,
  });
  return {
    propertyId,
    moveInDate: new Date(parsed.moveInDate).toISOString(),
    moveOutDate: parsed.moveOutDate
      ? new Date(parsed.moveOutDate).toISOString()
      : undefined,
    occupants: Number(parsed.occupants),
    message: parsed.message || undefined,
  };
}

/**
 * Booking request form (TanStack Form + Zod), used in a dialog on the
 * seeker property detail page. Rent/deposit/currency are snapshotted
 * server-side from the property — the client only sends dates, occupants
 * and an optional message.
 */
export function BookingForm({
  property,
  onSuccess,
  onCancel,
}: {
  property: BookingFormProperty;
  /** Called after the booking is created (e.g. close the dialog). */
  onSuccess?: () => void;
  /** When given, a Cancel button closes without submitting. */
  onCancel?: () => void;
}) {
  const { mutate: createBooking, isPending } = useCreateBooking();

  const form = useForm({
    defaultValues: {
      moveInDate: earliestMoveIn(property),
      moveOutDate: "",
      occupants: "1",
      message: "",
    } satisfies FormState,
    validators: {
      onSubmit: bookingFormSchema,
    },
    onSubmit: ({ value }) => {
      if (Number(value.occupants) > property.maxOccupants) {
        toast.add({
          title: "Too many occupants",
          description: `This property allows up to ${property.maxOccupants} occupant${property.maxOccupants === 1 ? "" : "s"}.`,
          type: "error",
        });
        return;
      }
      createBooking(toCreatePayload(property.id, value), {
        onSuccess: () => {
          toast.add({
            title: "Booking request sent",
            description: `The owner of "${property.title}" will review your request soon.`,
            type: "success",
          });
          onSuccess?.();
        },
        onError: (err) =>
          toastError(err, "Failed to send the booking request."),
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
          {formatRentAmount(property.rentAmount, property.currency)} /{" "}
          {RENTAL_PERIOD_LABELS[property.rentalPeriod]}
          {property.securityDeposit
            ? ` · ${formatRentAmount(property.securityDeposit, property.currency)} deposit`
            : ""}
          {` · up to ${property.maxOccupants} occupant${property.maxOccupants === 1 ? "" : "s"}`}
          {property.availableFrom
            ? ` · available from ${formatPropertyDate(property.availableFrom)}`
            : ""}
          {property.minimumStay
            ? ` · minimum stay ${property.minimumStay} ${RENTAL_PERIOD_LABELS[property.rentalPeriod]}(s)`
            : ""}
        </p>
      </div>

      <FieldGroup className="gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="moveInDate">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Move-in date
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="date"
                    min={earliestMoveIn(property)}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    className={inputClassName}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="moveOutDate">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Move-out date{" "}
                    <span className="font-normal">(optional)</span>
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="date"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    className={inputClassName}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
        </div>

        <form.Field name="occupants">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel
                  className="text-[13px] font-semibold text-[#263b35]"
                  htmlFor={field.name}
                >
                  Occupants
                </FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="number"
                  min={1}
                  max={property.maxOccupants}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  className={inputClassName}
                />
                <p className="text-xs text-muted-foreground">
                  Up to {property.maxOccupants} occupant
                  {property.maxOccupants === 1 ? "" : "s"} for this property.
                </p>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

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
                  Message to the owner{" "}
                  <span className="font-normal">(optional)</span>
                </FieldLabel>
                <Textarea
                  id={field.name}
                  name={field.name}
                  rows={4}
                  placeholder="Tell the owner a bit about yourself and your stay…"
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
              <Spinner /> Sending…
            </>
          ) : (
            <>
              <CalendarCheck aria-hidden="true" className="size-4" />
              Send booking request
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
