"use client";

import { useForm, useStore } from "@tanstack/react-form";
import { Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type ReactNode } from "react";

import { PropertyImagesManager } from "@/components/modules/property/property-images-manager";
import { EDITABLE_LISTING_STATUSES } from "@/components/modules/property/property.shared";
import {
  fileInputClassName,
  inputClassName,
  selectClassName,
  textareaClassName,
  toastError,
} from "@/components/modules/owner-application/owner-application.shared";
import { PageHeader } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useCreateProperty, useUpdateProperty } from "@/hooks";
import {
  FurnishingStatus,
  PropertyType,
  RentalPeriod,
  type CreatePropertyPayload,
  type Property,
  type PropertyFormValues,
} from "@/types";
import { formatFileSize } from "@/utils/file-size.util";
import {
  PROPERTY_IMAGE_ACCEPT,
  validatePropertyImages,
} from "@/utils/property-image.util";
import { propertyFormSchema } from "@/validations/property.validation";

/** Every form input stays a string; conversion happens on submit. */
interface FormState {
  title: string;
  description: string;
  propertyType: PropertyType;
  furnishing: string;
  addressLine: string;
  city: string;
  region: string;
  postalCode: string;
  countryCode: string;
  latitude: string;
  longitude: string;
  bedrooms: string;
  bathrooms: string;
  maxOccupants: string;
  rentAmount: string;
  currency: string;
  rentalPeriod: RentalPeriod;
  securityDeposit: string;
  minimumStay: string;
  availableFrom: string;
  houseRules: string;
  amenities: string;
}

const CREATE_DEFAULTS: FormState = {
  title: "",
  description: "",
  propertyType: PropertyType.APARTMENT,
  furnishing: "",
  addressLine: "",
  city: "",
  region: "",
  postalCode: "",
  countryCode: "BD",
  latitude: "",
  longitude: "",
  bedrooms: "1",
  bathrooms: "1",
  maxOccupants: "1",
  rentAmount: "",
  currency: "BDT",
  rentalPeriod: RentalPeriod.MONTHLY,
  securityDeposit: "",
  minimumStay: "",
  availableFrom: "",
  houseRules: "",
  amenities: "",
};

function valuesFromProperty(property: Property): FormState {
  return {
    title: property.title,
    description: property.description,
    propertyType: property.propertyType,
    furnishing: property.furnishing ?? "",
    addressLine: property.addressLine,
    city: property.city,
    region: property.region ?? "",
    postalCode: property.postalCode ?? "",
    countryCode: property.countryCode,
    latitude: property.latitude ? String(property.latitude) : "",
    longitude: property.longitude ? String(property.longitude) : "",
    bedrooms: String(property.bedrooms),
    bathrooms: String(property.bathrooms),
    maxOccupants: String(property.maxOccupants),
    rentAmount: String(property.rentAmount),
    currency: property.currency,
    rentalPeriod: property.rentalPeriod,
    securityDeposit: property.securityDeposit
      ? String(property.securityDeposit)
      : "",
    minimumStay: property.minimumStay ? String(property.minimumStay) : "",
    availableFrom: property.availableFrom
      ? property.availableFrom.slice(0, 10)
      : "",
    houseRules: property.houseRules ?? "",
    amenities: property.amenities.join(", "),
  };
}

/** Form output (validated) -> API payload; empty optional fields are omitted. */
function toPayload(values: PropertyFormValues): CreatePropertyPayload {
  const num = (value: string | number) =>
    value === "" ? undefined : Number(value);
  return {
    title: values.title,
    description: values.description,
    propertyType: values.propertyType,
    furnishing: values.furnishing || undefined,
    addressLine: values.addressLine,
    city: values.city,
    region: values.region || undefined,
    postalCode: values.postalCode || undefined,
    countryCode: values.countryCode,
    latitude: num(values.latitude),
    longitude: num(values.longitude),
    bedrooms: num(values.bedrooms) ?? 1,
    bathrooms: num(values.bathrooms) ?? 1,
    maxOccupants: num(values.maxOccupants) ?? 1,
    rentAmount: Number(values.rentAmount),
    currency: values.currency,
    rentalPeriod: values.rentalPeriod,
    securityDeposit: num(values.securityDeposit),
    minimumStay: num(values.minimumStay),
    availableFrom: values.availableFrom || undefined,
    houseRules: values.houseRules || undefined,
    amenities: values.amenities
      .split(",")
      .map((amenity) => amenity.trim())
      .filter(Boolean),
  };
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-[#dce5df] bg-white p-6 shadow-sm shadow-[#153b2f]/5">
      <h2 className="text-base font-semibold text-[#172a25]">{title}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

/**
 * Create/edit listing form. Create mode also uploads initial photos; edit mode
 * manages photos via PropertyImagesManager.
 */
export function PropertyForm({ property }: { property?: Property }) {
  const router = useRouter();
  const isEdit = Boolean(property);
  const editable =
    !property || EDITABLE_LISTING_STATUSES.includes(property.status);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [images, setImages] = useState<File[]>([]);

  const { mutate: create, isPending: isCreating } = useCreateProperty();
  const { mutate: update, isPending: isUpdating } = useUpdateProperty();
  const isPending = isCreating || isUpdating;
  const form = useForm({
    defaultValues: property ? valuesFromProperty(property) : CREATE_DEFAULTS,
    validators: { onSubmit: propertyFormSchema },
    onSubmit: ({ value }) => {
      const payload = toPayload(propertyFormSchema.parse(value));
      setErrors({});

      if (property) {
        update(
          { id: property.id, payload },
          {
            onSuccess: () => {
              toast.add({ title: "Listing updated", type: "success" });
              router.push("/owner/properties");
            },
            onError: (err) => toastError(err, "Failed to update the property."),
          },
        );
      } else {
        create(
          { payload, images },
          {
            onSuccess: () => {
              toast.add({
                title: "Draft created",
                description:
                  "Add photos if you haven't yet, then submit it for review from My properties.",
                type: "success",
              });
              router.push("/owner/properties");
            },
            onError: (err) =>
              toastError(err, "Failed to create the property."),
          },
        );
      }
    },
    onSubmitInvalid: ({ value }) => {
      const parsed = propertyFormSchema.safeParse(value);
      if (!parsed.success) {
        const nextErrors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] ?? "form");
          if (!nextErrors[key]) nextErrors[key] = issue.message;
        }
        setErrors(nextErrors);
        toast.add({
          title: "Check the form",
          description: "Some fields need attention before this can be saved.",
          type: "error",
        });
      }
    },
  });
  const values = useStore(form.store, (state) => state.values);

  function field<K extends keyof FormState>(name: K) {
    return {
      value: values[name],
      onChange: (
        event: ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
      ) => {
        form.setFieldValue(name, event.target.value as any);
        setErrors((prev) => ({ ...prev, [name]: "" }));
      },
    };
  }

  function FieldWrap({
    label,
    htmlFor,
    error,
    children,
    className,
  }: {
    label: string;
    htmlFor: string;
    error?: string;
    children: ReactNode;
    className?: string;
  }) {
    return (
      <Field data-invalid={Boolean(error)} className={className}>
        <FieldLabel htmlFor={htmlFor}>{label}</FieldLabel>
        {children}
        {error && <p className="text-xs text-red-600">{error}</p>}
      </Field>
    );
  }

  function handleImages(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    const message = validatePropertyImages(selected);
    if (message) {
      toast.add({
        title: "Invalid photos",
        description: message,
        type: "error",
      });
      event.target.value = "";
      return;
    }
    setImages(selected);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My listings"
        title={isEdit ? "Edit property" : "Add a property"}
        description={
          isEdit
            ? "Only draft, rejected or paused listings can be edited."
            : "Your listing starts as a draft. Add at least one photo, then submit it for admin review to make it live."
        }
      />

      {property && !editable && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This listing is currently “{property.status.replace("_", " ")}” and
          can&apos;t be edited right now. Editing unlocks again while it is a
          draft, rejected or paused.
        </p>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (editable && !isPending) form.handleSubmit();
        }}
        className="space-y-6"
      >
        <Section title="The basics">
          <FieldWrap
            label="Title"
            htmlFor="title"
            error={errors.title}
            className="sm:col-span-2"
          >
            <Input
              id="title"
              maxLength={180}
              placeholder="e.g. Sunny 3-bed apartment near Uttara"
              disabled={!editable}
              className={inputClassName}
              {...field("title")}
            />
          </FieldWrap>
          <FieldWrap
            label="Description"
            htmlFor="description"
            error={errors.description}
            className="sm:col-span-2"
          >
            <Textarea
              id="description"
              rows={5}
              maxLength={5000}
              placeholder="What makes this place great? Light, noise, commute, neighbors…"
              disabled={!editable}
              className={textareaClassName}
              {...field("description")}
            />
          </FieldWrap>
          <FieldWrap
            label="Property type"
            htmlFor="propertyType"
            error={errors.propertyType}
          >
            <select
              id="propertyType"
              disabled={!editable}
              className={selectClassName}
              {...field("propertyType")}
            >
              {Object.values(PropertyType).map((value) => (
                <option key={value} value={value}>
                  {value.charAt(0) +
                    value.slice(1).toLowerCase().replace("_", " ")}
                </option>
              ))}
            </select>
          </FieldWrap>
          <FieldWrap
            label="Furnishing (optional)"
            htmlFor="furnishing"
            error={errors.furnishing}
          >
            <select
              id="furnishing"
              disabled={!editable}
              className={selectClassName}
              {...field("furnishing")}
            >
              <option value="">Not specified</option>
              {Object.values(FurnishingStatus).map((value) => (
                <option key={value} value={value}>
                  {value.charAt(0) +
                    value.slice(1).toLowerCase().replace("_", "-")}
                </option>
              ))}
            </select>
          </FieldWrap>
          <FieldWrap
            label="Amenities (comma separated)"
            htmlFor="amenities"
            error={errors.amenities}
            className="sm:col-span-2"
          >
            <Input
              id="amenities"
              placeholder="Wifi, Parking, Lift, Balcony"
              disabled={!editable}
              className={inputClassName}
              {...field("amenities")}
            />
          </FieldWrap>
          <FieldWrap
            label="House rules (optional)"
            htmlFor="houseRules"
            error={errors.houseRules}
            className="sm:col-span-2"
          >
            <Textarea
              id="houseRules"
              rows={3}
              maxLength={2000}
              placeholder="e.g. No smoking indoors, guests until 10pm"
              disabled={!editable}
              className={textareaClassName}
              {...field("houseRules")}
            />
          </FieldWrap>
        </Section>

        <Section title="Location">
          <FieldWrap
            label="Address line"
            htmlFor="addressLine"
            error={errors.addressLine}
          >
            <Input
              id="addressLine"
              maxLength={255}
              placeholder="House / road / area"
              disabled={!editable}
              className={inputClassName}
              {...field("addressLine")}
            />
          </FieldWrap>
          <FieldWrap label="City" htmlFor="city" error={errors.city}>
            <Input
              id="city"
              maxLength={100}
              placeholder="e.g. Dhaka"
              disabled={!editable}
              className={inputClassName}
              {...field("city")}
            />
          </FieldWrap>
          <FieldWrap
            label="Region / district (optional)"
            htmlFor="region"
            error={errors.region}
          >
            <Input
              id="region"
              maxLength={100}
              disabled={!editable}
              className={inputClassName}
              {...field("region")}
            />
          </FieldWrap>
          <FieldWrap
            label="Postal code (optional)"
            htmlFor="postalCode"
            error={errors.postalCode}
          >
            <Input
              id="postalCode"
              maxLength={32}
              disabled={!editable}
              className={inputClassName}
              {...field("postalCode")}
            />
          </FieldWrap>
          <FieldWrap
            label="Country code"
            htmlFor="countryCode"
            error={errors.countryCode}
          >
            <Input
              id="countryCode"
              maxLength={2}
              placeholder="BD"
              disabled={!editable}
              className={inputClassName}
              {...field("countryCode")}
            />
          </FieldWrap>
          <div className="grid grid-cols-2 gap-3">
            <FieldWrap
              label="Latitude (optional)"
              htmlFor="latitude"
              error={errors.latitude}
            >
              <Input
                id="latitude"
                inputMode="decimal"
                placeholder="23.8103"
                disabled={!editable}
                className={inputClassName}
                {...field("latitude")}
              />
            </FieldWrap>
            <FieldWrap
              label="Longitude (optional)"
              htmlFor="longitude"
              error={errors.longitude}
            >
              <Input
                id="longitude"
                inputMode="decimal"
                placeholder="90.4125"
                disabled={!editable}
                className={inputClassName}
                {...field("longitude")}
              />
            </FieldWrap>
          </div>
        </Section>

        <Section title="Rooms & rent">
          <FieldWrap
            label="Bedrooms"
            htmlFor="bedrooms"
            error={errors.bedrooms}
          >
            <Input
              id="bedrooms"
              type="number"
              min={0}
              max={50}
              disabled={!editable}
              className={inputClassName}
              {...field("bedrooms")}
            />
          </FieldWrap>
          <FieldWrap
            label="Bathrooms"
            htmlFor="bathrooms"
            error={errors.bathrooms}
          >
            <Input
              id="bathrooms"
              type="number"
              step="0.5"
              min={0}
              max={99.9}
              disabled={!editable}
              className={inputClassName}
              {...field("bathrooms")}
            />
          </FieldWrap>
          <FieldWrap
            label="Max occupants"
            htmlFor="maxOccupants"
            error={errors.maxOccupants}
          >
            <Input
              id="maxOccupants"
              type="number"
              min={1}
              max={100}
              disabled={!editable}
              className={inputClassName}
              {...field("maxOccupants")}
            />
          </FieldWrap>
          <FieldWrap
            label="Available from (optional)"
            htmlFor="availableFrom"
            error={errors.availableFrom}
          >
            <Input
              id="availableFrom"
              type="date"
              disabled={!editable}
              className={inputClassName}
              {...field("availableFrom")}
            />
          </FieldWrap>
          <FieldWrap
            label="Rent amount"
            htmlFor="rentAmount"
            error={errors.rentAmount}
          >
            <Input
              id="rentAmount"
              inputMode="decimal"
              placeholder="e.g. 25000"
              disabled={!editable}
              className={inputClassName}
              {...field("rentAmount")}
            />
          </FieldWrap>
          <div className="grid grid-cols-2 gap-3">
            <FieldWrap
              label="Currency"
              htmlFor="currency"
              error={errors.currency}
            >
              <Input
                id="currency"
                maxLength={3}
                disabled={!editable}
                className={inputClassName}
                {...field("currency")}
              />
            </FieldWrap>
            <FieldWrap
              label="Per"
              htmlFor="rentalPeriod"
              error={errors.rentalPeriod}
            >
              <select
                id="rentalPeriod"
                disabled={!editable}
                className={selectClassName}
                {...field("rentalPeriod")}
              >
                {Object.values(RentalPeriod).map((value) => (
                  <option key={value} value={value}>
                    {value.charAt(0) + value.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </FieldWrap>
          </div>
          <FieldWrap
            label="Security deposit (optional)"
            htmlFor="securityDeposit"
            error={errors.securityDeposit}
          >
            <Input
              id="securityDeposit"
              inputMode="decimal"
              placeholder="e.g. 50000"
              disabled={!editable}
              className={inputClassName}
              {...field("securityDeposit")}
            />
          </FieldWrap>
          <FieldWrap
            label="Minimum stay in days (optional)"
            htmlFor="minimumStay"
            error={errors.minimumStay}
          >
            <Input
              id="minimumStay"
              type="number"
              min={1}
              max={3650}
              disabled={!editable}
              className={inputClassName}
              {...field("minimumStay")}
            />
          </FieldWrap>
        </Section>

        {!isEdit && (
          <section className="rounded-2xl border border-[#dce5df] bg-white p-6 shadow-sm shadow-[#153b2f]/5">
            <h2 className="text-base font-semibold text-[#172a25]">
              Photos (optional now, required to go live)
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              JPEG, PNG or WEBP — up to 10 photos, 5 MB each. You can also add
              photos later from the edit screen.
            </p>
            <div className="mt-4">
              <Field>
                <FieldLabel htmlFor="initial-photos">Photos</FieldLabel>
                <Input
                  id="initial-photos"
                  type="file"
                  multiple
                  accept={PROPERTY_IMAGE_ACCEPT}
                  onChange={handleImages}
                  className={fileInputClassName}
                />
                {images.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {images.map((file) => (
                      <li
                        key={`${file.name}-${file.size}`}
                        className="flex items-center justify-between text-xs text-muted-foreground"
                      >
                        <span className="truncate">{file.name}</span>
                        <span className="ml-2 shrink-0">
                          {formatFileSize(file.size)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Field>
            </div>
          </section>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="submit"
            disabled={isPending || !editable}
            className="h-12 rounded-xl bg-[#176b5b] px-6 text-sm font-semibold text-white shadow-md shadow-[#176b5b]/15 hover:bg-[#12594c]"
          >
            {isPending ? (
              <>
                <Spinner /> Saving…
              </>
            ) : (
              <>
                <Save aria-hidden="true" className="size-4" />
                {isEdit ? "Save changes" : "Create draft"}
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-12 rounded-xl px-5"
            render={<Link href="/owner/properties" />}
          >
            Cancel
          </Button>
        </div>
      </form>

      {property && (
        <PropertyImagesManager
          propertyId={property.id}
          images={property.images}
          editable={editable}
        />
      )}
    </div>
  );
}
