"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface InlineConfirmProps {
  message: string;
  /** Label of the confirming (destructive) button. Defaults to "Yes". */
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Inline "are you sure?" row shown in place of a trigger button while a
 * destructive action (delete / archive) waits for confirmation.
 */
export function InlineConfirm({
  message,
  confirmLabel = "Yes",
  busy = false,
  onConfirm,
  onCancel,
}: InlineConfirmProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#dce5df] bg-white px-3 py-2.5">
      <p className="min-w-40 flex-1 text-sm text-[#263b35]">{message}</p>
      <Button
        type="button"
        variant="destructive"
        size="sm"
        disabled={busy}
        onClick={onConfirm}
        className="rounded-lg px-3"
      >
        {busy ? <Spinner /> : null}
        {confirmLabel}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={onCancel}
        className="rounded-lg px-3"
      >
        Keep
      </Button>
    </div>
  );
}
