import type { VariantProps } from "class-variance-authority";
import Link, { type LinkProps } from "next/link";
import type { ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface LinkButtonProps
  extends Omit<LinkProps, "className">,
    VariantProps<typeof buttonVariants> {
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
}

/**
 * A navigation link styled with the shadcn button variants. Keeps server
 * components free of interactive handlers while sharing the same look as
 * `<Button />`.
 */
export function LinkButton({
  href,
  variant,
  size,
  className,
  children,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      href={href}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {children}
    </Link>
  );
}
