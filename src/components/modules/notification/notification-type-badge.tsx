import type { NotificationType } from "@/types";

import {
  NOTIFICATION_TYPE_BADGE_CLASSES,
  NOTIFICATION_TYPE_ICONS,
  NOTIFICATION_TYPE_LABELS,
} from "./notification.shared";

export function NotificationTypeBadge({ type }: { type: NotificationType }) {
  const Icon = NOTIFICATION_TYPE_ICONS[type];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${NOTIFICATION_TYPE_BADGE_CLASSES[type]}`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {NOTIFICATION_TYPE_LABELS[type]}
    </span>
  );
}
