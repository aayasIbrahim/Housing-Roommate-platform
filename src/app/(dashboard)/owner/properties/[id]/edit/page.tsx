import { OwnerPropertyEdit } from "@/components/modules/property";

// The dashboard layout's RoleGuard reads usePathname(), which needs the
// request URL on dynamic routes. This auth-gated, client-fetched edit page
// has no useful static shell, so it renders per-request instead of blocking
// prerender (see next's blocking-prerender-client-hook guide).
export const instant = false;

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OwnerPropertyEdit id={id} />;
}
