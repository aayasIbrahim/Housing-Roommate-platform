import type { LucideIcon } from "lucide-react";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
}

/** Reusable icon + title + description card built on the shadcn Card. */
export function FeatureCard({
  icon: Icon,
  title,
  description,
  className,
}: FeatureCardProps) {
  return (
    <Card
      className={cn(
        "h-full gap-4 rounded-2xl border border-[#dce5df] bg-white shadow-sm ring-0 transition-shadow hover:shadow-md hover:shadow-[#153b2f]/10 [--card-spacing:--spacing(5)]",
        className,
      )}
    >
      <CardHeader className="gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-[#e6f2ed] text-[#176b5b]">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <CardTitle className="text-base font-semibold tracking-normal text-[#172a25] normal-case">
          {title}
        </CardTitle>
        <CardDescription className="text-sm leading-6">
          {description}
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
