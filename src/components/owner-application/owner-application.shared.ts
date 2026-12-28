import { toast } from "@/components/ui/toast";
import { getApiErrorMessage } from "@/lib/api-error";

/** Shared field styles for the owner-application screens (seeker + admin). */
export const inputClassName =
  "h-12 rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] placeholder:text-[#a0ada6] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";

export const fileInputClassName = `${inputClassName} file:mr-3 file:font-semibold file:text-[#176b5b]`;

export const selectClassName =
  "flex h-12 w-full items-center rounded-xl border border-[#dce5df] bg-white px-3.5 text-sm shadow-sm shadow-[#153b2f]/[0.03] outline-none focus:border-[#38836d]";

export const textareaClassName =
  "rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";

/** Error toast for a failed owner-application request. */
export function toastError(
  error: unknown,
  fallback: string,
  title = "Something went wrong",
) {
  toast.add({
    title,
    description: getApiErrorMessage(error, fallback),
    type: "error",
  });
}

/** Error toast for a rejected document selection. */
export function toastInvalidDocument(message: string) {
  toast.add({ title: "Invalid document", description: message, type: "error" });
}

export function formatDate(value: string | null | undefined) {
  return value ? new Date(value).toLocaleDateString() : "—";
}
