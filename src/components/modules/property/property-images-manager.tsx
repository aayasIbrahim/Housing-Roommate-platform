"use client";

import { ImagePlus, Star, Trash2 } from "lucide-react";
import { useState, type ChangeEvent } from "react";

import {
  fileInputClassName,
  toastError,
} from "@/components/modules/owner-application/owner-application.shared";
import { InlineConfirm } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import {
  useAddPropertyImages,
  useRemovePropertyImage,
  useUpdatePropertyImage,
} from "@/hooks";
import type { PropertyImage } from "@/types";
import {
  PROPERTY_IMAGE_ACCEPT,
  validatePropertyImages,
} from "@/utils/property-image.util";

/**
 * Photo management for the owner edit screen (POST/PATCH/DELETE
 * /properties/:id/images...). The backend only allows this while the
 * listing is DRAFT, REJECTED or PAUSED.
 */
export function PropertyImagesManager({
  propertyId,
  images,
  editable,
}: {
  propertyId: string;
  images: PropertyImage[];
  editable: boolean;
}) {
  const { mutate: addImages, isPending: isUploading } = useAddPropertyImages();
  const { mutate: updateImage } = useUpdatePropertyImage();
  const { mutate: removeImage } = useRemovePropertyImage();

  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [altText, setAltText] = useState("");
  const [busyImageId, setBusyImageId] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(
    null,
  );

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    const message = validatePropertyImages(selected, images.length);
    if (message) {
      toast.add({
        title: "Invalid photos",
        description: message,
        type: "error",
      });
      event.target.value = "";
      return;
    }
    setNewFiles(selected);
  }

  function handleUpload() {
    if (newFiles.length === 0) return;
    addImages(
      { id: propertyId, files: newFiles, altText: altText.trim() || undefined },
      {
        onSuccess: () => {
          toast.add({ title: "Photos uploaded", type: "success" });
          setNewFiles([]);
          setAltText("");
        },
        onError: (err) => toastError(err, "Failed to upload the photos."),
      },
    );
  }

  function handleMakePrimary(image: PropertyImage) {
    setBusyImageId(image.id);
    updateImage(
      { propertyId, imageId: image.id, payload: { isPrimary: true } },
      {
        onSuccess: () =>
          toast.add({ title: "Cover photo updated", type: "success" }),
        onError: (err) => toastError(err, "Failed to update the cover photo."),
        onSettled: () => setBusyImageId(null),
      },
    );
  }

  function handleDelete(image: PropertyImage) {
    setBusyImageId(image.id);
    removeImage(
      { propertyId, imageId: image.id },
      {
        onSuccess: () => {
          toast.add({ title: "Photo deleted", type: "success" });
          setConfirmingDeleteId(null);
        },
        onError: (err) => toastError(err, "Failed to delete the photo."),
        onSettled: () => setBusyImageId(null),
      },
    );
  }

  return (
    <section className="rounded-2xl border border-[#dce5df] bg-white p-6 shadow-sm shadow-[#153b2f]/5">
      <h2 className="text-base font-semibold text-[#172a25]">Photos</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        At least one photo is required before the listing can be submitted for
        review. JPEG, PNG or WEBP — up to 10 per upload, 5 MB each.
      </p>

      {images.length > 0 ? (
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {images.map((image) => (
            <li
              key={image.id}
              className="overflow-hidden rounded-xl border border-[#dce5df]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary URLs */}
              <img
                src={image.url}
                alt={image.altText ?? ""}
                className="aspect-[16/10] w-full object-cover"
                loading="lazy"
              />
              <div className="space-y-2 p-3">
                {image.isPrimary ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#176b5b]">
                    <Star
                      aria-hidden="true"
                      className="size-3.5 fill-current"
                    />
                    Cover photo
                  </span>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {image.altText ?? "Photo"}
                  </p>
                )}
                {editable &&
                  (confirmingDeleteId === image.id ? (
                    <InlineConfirm
                      message="Delete this photo?"
                      confirmLabel="Delete"
                      busy={busyImageId === image.id}
                      onConfirm={() => handleDelete(image)}
                      onCancel={() => setConfirmingDeleteId(null)}
                    />
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {!image.isPrimary && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busyImageId === image.id}
                          onClick={() => handleMakePrimary(image)}
                          className="rounded-lg px-2.5"
                        >
                          {busyImageId === image.id ? (
                            <Spinner />
                          ) : (
                            <Star aria-hidden="true" className="size-3.5" />
                          )}
                          Make cover
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={busyImageId === image.id}
                        onClick={() => setConfirmingDeleteId(image.id)}
                        className="rounded-lg px-2.5 text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 aria-hidden="true" className="size-3.5" />
                        Delete
                      </Button>
                    </div>
                  ))}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl bg-[#f4f8f5] px-4 py-3 text-sm text-[#40554d]">
          No photos yet — add at least one below.
        </p>
      )}

      {editable && (
        <div className="mt-5 grid gap-3 border-t border-[#eef3f0] pt-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field>
            <FieldLabel htmlFor="new-photos">Photos</FieldLabel>
            <Input
              id="new-photos"
              type="file"
              multiple
              accept={PROPERTY_IMAGE_ACCEPT}
              onChange={handleFiles}
              className={fileInputClassName}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="photo-alt-text">
              Alt text for these photos (optional)
            </FieldLabel>
            <Input
              id="photo-alt-text"
              value={altText}
              onChange={(event) => setAltText(event.target.value)}
              maxLength={255}
              placeholder="e.g. Living room with balcony"
              className="h-12 rounded-xl border-[#dce5df] bg-white px-3.5"
            />
          </Field>
          <Button
            type="button"
            disabled={isUploading || newFiles.length === 0}
            onClick={handleUpload}
            className="h-12 rounded-xl bg-[#176b5b] px-5 text-sm font-semibold text-white hover:bg-[#12594c]"
          >
            {isUploading ? (
              <Spinner />
            ) : (
              <ImagePlus aria-hidden="true" className="size-4" />
            )}
            Upload{newFiles.length > 0 ? ` (${newFiles.length})` : ""}
          </Button>
        </div>
      )}
    </section>
  );
}
