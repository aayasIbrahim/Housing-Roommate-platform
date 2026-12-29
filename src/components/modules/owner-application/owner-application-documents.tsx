"use client";

import { Download, ExternalLink, Eye, FileText, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  fetchOwnerApplicationDocumentBlob,
  ownerApplicationDocumentFileUrl,
} from "@/api";
import { formatDate } from "@/components/modules/owner-application/owner-application.shared";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { getApiErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import type { OwnerApplicationDocument } from "@/types";
import { OWNER_DOCUMENT_TYPE_LABELS } from "@/utils";

interface OwnerApplicationDocumentsProps {
  documents: OwnerApplicationDocument[];
  /** When given, a delete button is shown next to each document (PENDING, own application). */
  onRemove?: (document: OwnerApplicationDocument) => void;
  removingId?: string | null;
  /** Disables every delete button (e.g. while the application is being withdrawn). */
  removeDisabled?: boolean;
}

type PreviewState =
  | { status: "loading"; document: OwnerApplicationDocument }
  | {
      status: "ready";
      document: OwnerApplicationDocument;
      blobUrl: string;
      contentType: string;
    }
  | {
      status: "first-page";
      document: OwnerApplicationDocument;
      imageUrl: string;
    }
  | {
      status: "error";
      document: OwnerApplicationDocument;
      message: string;
    };

/**
 * Old documents were uploaded to Cloudinary as images; their original PDF
 * URL is ACL-blocked, but Cloudinary can still render page 1 as a JPEG.
 */
function firstPageImageUrl(fileUrl: string) {
  if (!fileUrl.includes("/image/upload/") || !/\.pdf($|\?)/i.test(fileUrl)) {
    return null;
  }
  return fileUrl.replace("/image/upload/", "/image/upload/pg_1,w_1200,f_jpg/");
}

/** Browsers render PDF/image blobs inline; DOC/DOCX can only be downloaded. */
function isPreviewable(contentType: string) {
  return contentType === "application/pdf" || contentType.startsWith("image/");
}

export function OwnerApplicationDocuments({
  documents,
  onRemove,
  removingId,
  removeDisabled = false,
}: OwnerApplicationDocumentsProps) {
  const [preview, setPreview] = useState<PreviewState | null>(null);

  async function openPreview(document: OwnerApplicationDocument) {
    if (preview?.status === "ready") URL.revokeObjectURL(preview.blobUrl);
    setPreview({ status: "loading", document });
    try {
      const blob = await fetchOwnerApplicationDocumentBlob(
        document.applicationId,
        document.id,
      );
      setPreview({
        status: "ready",
        document,
        blobUrl: URL.createObjectURL(blob),
        contentType: blob.type || "application/octet-stream",
      });
    } catch (error) {
      const imageUrl = firstPageImageUrl(document.fileUrl);
      setPreview(
        imageUrl
          ? { status: "first-page", document, imageUrl }
          : {
              status: "error",
              document,
              message: getApiErrorMessage(
                error,
                "Could not load this document for preview.",
              ),
            },
      );
    }
  }

  function closePreview() {
    if (preview?.status === "ready") URL.revokeObjectURL(preview.blobUrl);
    setPreview(null);
  }

  if (documents.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No documents uploaded.</p>
    );
  }

  return (
    <>
      <ul className="space-y-2">
        {documents.map((document) => (
          <li
            key={document.id}
            className="flex items-center gap-3 rounded-xl border border-[#dce5df] bg-white px-3.5 py-2.5"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e6f2ed] text-[#176b5b]">
              <FileText className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-[#172a25]">
                {OWNER_DOCUMENT_TYPE_LABELS[document.type]}
              </span>
              <span className="block text-xs text-muted-foreground">
                {formatDate(document.createdAt)}
              </span>
            </span>
            <button
              type="button"
              onClick={() => openPreview(document)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#176b5b] hover:text-[#104c40]"
            >
              <Eye className="size-3.5" aria-hidden="true" />
              Preview
            </button>
            <a
              href={ownerApplicationDocumentFileUrl(
                document.applicationId,
                document.id,
                true,
              )}
              target="_blank"
              rel="noreferrer"
              aria-label="Download document"
              className="inline-flex size-8 items-center justify-center rounded-lg text-[#176b5b] transition-colors hover:bg-[#e6f2ed]"
            >
              <Download className="size-4" aria-hidden="true" />
            </a>
            {onRemove && (
              <button
                type="button"
                disabled={removeDisabled || removingId === document.id}
                onClick={() => onRemove(document)}
                aria-label="Delete document"
                className="inline-flex size-8 items-center justify-center rounded-lg text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
              >
                {removingId === document.id ? (
                  <Spinner className="size-4" />
                ) : (
                  <Trash2 className="size-4" aria-hidden="true" />
                )}
              </button>
            )}
          </li>
        ))}
      </ul>

      <Dialog
        open={preview !== null}
        onOpenChange={(open) => {
          if (!open) closePreview();
        }}
      >
        <DialogContent className="flex max-h-[90vh] flex-col rounded-2xl sm:max-w-4xl">
          {preview && <PreviewBody preview={preview} onClose={closePreview} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function PreviewBody({
  preview,
  onClose,
}: {
  preview: PreviewState;
  onClose: () => void;
}) {
  const { document } = preview;
  const downloadUrl = ownerApplicationDocumentFileUrl(
    document.applicationId,
    document.id,
    true,
  );

  return (
    <>
      <DialogHeader>
        <DialogTitle className="normal-case tracking-normal">
          {OWNER_DOCUMENT_TYPE_LABELS[document.type]}
        </DialogTitle>
        <DialogDescription>
          Uploaded {formatDate(document.createdAt)}
        </DialogDescription>
      </DialogHeader>

      <div className="min-h-0 flex-1 overflow-hidden rounded-xl border border-[#dce5df] bg-[#f4f8f5]">
        {preview.status === "loading" && (
          <div className="flex h-64 items-center justify-center gap-2 text-sm text-muted-foreground">
            <Spinner /> Loading preview…
          </div>
        )}

        {preview.status === "ready" &&
          (isPreviewable(preview.contentType) ? (
            preview.contentType.startsWith("image/") ? (
              // biome-ignore lint/performance/noImgElement: blob URL preview cannot use next/image
              <img
                src={preview.blobUrl}
                alt={OWNER_DOCUMENT_TYPE_LABELS[document.type]}
                className="max-h-[65vh] w-full object-contain"
              />
            ) : (
              <iframe
                src={preview.blobUrl}
                title={OWNER_DOCUMENT_TYPE_LABELS[document.type]}
                className="h-[65vh] w-full"
              />
            )
          ) : (
            <div className="flex h-64 flex-col items-center justify-center gap-3 px-6 text-center">
              <FileText className="size-10 text-[#7c8c85]" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">
                This file type (DOC/DOCX) can&apos;t be previewed in the browser
                — download it to view.
              </p>
            </div>
          ))}

        {preview.status === "first-page" && (
          <div className="space-y-3 p-4">
            {/* biome-ignore lint/performance/noImgElement: external Cloudinary image cannot use next/image */}
            <img
              src={preview.imageUrl}
              alt="First page preview"
              className="max-h-[58vh] w-full rounded-lg object-contain"
            />
            <p className="text-center text-xs text-muted-foreground">
              First-page preview only. Enable “Allow delivery of PDF files” in
              Cloudinary settings to preview the full document.
            </p>
          </div>
        )}

        {preview.status === "error" && (
          <div className="flex h-64 items-center justify-center px-6 text-center text-sm text-red-600">
            {preview.message}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <a
          href={preview.status === "ready" ? preview.blobUrl : downloadUrl}
          {...(preview.status === "ready"
            ? { download: OWNER_DOCUMENT_TYPE_LABELS[document.type] }
            : { target: "_blank", rel: "noreferrer" })}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "rounded-xl px-4",
          )}
        >
          <Download className="size-4" aria-hidden="true" />
          Download
        </a>
        {preview.status === "first-page" && (
          <a
            href={document.fileUrl}
            target="_blank"
            rel="noreferrer"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-xl px-4",
            )}
          >
            <ExternalLink className="size-4" aria-hidden="true" />
            Open original
          </a>
        )}
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="rounded-xl px-4"
        >
          Close
        </Button>
      </div>
    </>
  );
}
