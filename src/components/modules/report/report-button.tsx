"use client";

import { Flag } from "lucide-react";
import { useState } from "react";

import {
  ReportForm,
  type ReportTargets,
} from "@/components/modules/report/report-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * "Report" trigger that opens the report dialog for a fixed target
 * (a user, a property and/or a booking — at least one, per the backend).
 * Dropped onto property details, booking cards and conversation threads.
 */
export function ReportButton({
  targets,
  targetLabel,
  label = "Report",
  className,
}: {
  targets: ReportTargets;
  targetLabel: string;
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  // Remount the form per opening so fields start empty.
  const [openCount, setOpenCount] = useState(0);

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) setOpenCount((n) => n + 1);
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => handleOpenChange(true)}
        className={
          className ?? "rounded-lg px-3 text-red-600 hover:text-red-700"
        }
      >
        <Flag aria-hidden="true" className="size-4" />
        {label}
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="normal-case tracking-normal">
              Report this{" "}
              {targetLabel.startsWith("“")
                ? "listing"
                : "to the moderation team"}
            </DialogTitle>
            <DialogDescription>
              Tell us what went wrong with {targetLabel} — an admin will review
              it.
            </DialogDescription>
          </DialogHeader>
          {open && (
            <ReportForm
              key={openCount}
              targets={targets}
              targetLabel={targetLabel}
              onCancel={() => setOpen(false)}
              onSuccess={() => setOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
