import { Hammer } from "lucide-react";

interface DashboardPlaceholderProps {
  title: string;
  description?: string;
  /** Backend endpoint this page will eventually call, shown as a hint. */
  endpoint?: string;
}

/**
 * Scaffold body for dashboard sub-pages that do not have their real
 * UI yet. The sidebar links land here instead of a 404; replace each
 * page's body with the real feature when it is built.
 */
export function DashboardPlaceholder({
  title,
  description = "This page is under construction. The real UI will be built here next.",
  endpoint,
}: DashboardPlaceholderProps) {
  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="w-full max-w-md rounded-3xl border border-[#dce5df] bg-white p-8 text-center shadow-xl shadow-[#153b2f]/5 sm:p-10">
        <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-[#e6f2ed] text-[#176b5b]">
          <Hammer className="size-7" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-[#172a25]">
          {title}
        </h1>
        <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
          {description}
        </p>
        {endpoint && (
          <p className="mt-5">
            <code className="inline-block rounded-lg bg-[#eef4ef] px-3 py-1.5 text-xs font-medium break-all text-[#176b5b]">
              {endpoint}
            </code>
          </p>
        )}
      </div>
    </div>
  );
}

export default DashboardPlaceholder;
