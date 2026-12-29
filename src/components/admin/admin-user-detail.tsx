"use client";

import { BadgeCheck, ShieldAlert, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { formatDateTime, personName } from "@/components/admin/admin.shared";
import {
  selectClassName,
  toastError,
} from "@/components/modules/owner-application/owner-application.shared";
import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useChangeUserRole, useChangeUserStatus } from "@/hooks";
import { Role, UserStatus, type SafeUser } from "@/types";

const ROLE_OPTIONS = [Role.SEEKER, Role.OWNER, Role.ADMIN];

/**
 * Admin user detail + moderation actions (mirrors the owner-application
 * review dialog): change role and block/unblock. The backend forbids acting
 * on your own account, so `isSelf` disables every action up front.
 */
export function AdminUserDetail({
  user,
  isSelf,
  onDone,
}: {
  user: SafeUser;
  isSelf: boolean;
  onDone: () => void;
}) {
  const { mutate: changeRole, isPending: isChangingRole } = useChangeUserRole();
  const { mutate: changeStatus, isPending: isChangingStatus } =
    useChangeUserStatus();

  const [role, setRole] = useState<Role>(user.role);
  const [confirmingStatus, setConfirmingStatus] = useState(false);

  const name = personName(user);
  const isBlocked = user.status === UserStatus.BLOCKED;
  const roleChanged = role !== user.role;

  function handleChangeRole() {
    changeRole(
      { id: user.id, payload: { role } },
      {
        onSuccess: () => {
          toast.add({
            title: "Role updated",
            description: `${name} is now a ${role.toLowerCase()}.`,
            type: "success",
          });
          onDone();
        },
        onError: (error) => toastError(error, "Failed to change the role."),
      },
    );
  }

  function handleChangeStatus() {
    changeStatus(
      {
        id: user.id,
        payload: { status: isBlocked ? UserStatus.ACTIVE : UserStatus.BLOCKED },
      },
      {
        onSuccess: () => {
          toast.add({
            title: isBlocked ? "Account unblocked" : "Account blocked",
            description: isBlocked
              ? `${name} can log in again.`
              : `${name} can no longer log in.`,
            type: "success",
          });
          onDone();
        },
        onError: (error) =>
          toastError(error, "Failed to update the account status."),
      },
    );
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="normal-case tracking-normal">
          {name}
        </DialogTitle>
        <DialogDescription>
          {user.email}
          {user.phone ? ` · ${user.phone}` : ""}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <AdminStatusBadge status={user.role} />
          <AdminStatusBadge status={user.status} />
          {user.emailVerified ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#176b5b]">
              <BadgeCheck className="size-3.5" aria-hidden="true" />
              Email verified
            </span>
          ) : (
            <span className="text-xs font-medium text-muted-foreground">
              Email not verified
            </span>
          )}
          {isSelf && (
            <span className="rounded-full bg-[#e6f2ed] px-2.5 py-0.5 text-xs font-semibold text-[#176b5b]">
              This is you
            </span>
          )}
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <DetailItem label="Provider" value={user.authProvider} />
          <DetailItem label="Joined" value={formatDateTime(user.createdAt)} />
          <DetailItem
            label="Email verified at"
            value={formatDateTime(user.emailVerifiedAt)}
          />
          <DetailItem
            label="Must change password"
            value={user.needPasswordChange ? "Yes" : "No"}
          />
        </dl>

        {isSelf ? (
          <p className="rounded-xl bg-[#f4f8f5] px-4 py-3 text-sm text-[#52665d]">
            You can&apos;t change your own role or block your own account.
          </p>
        ) : (
          <>
            <div className="space-y-4 border-t border-[#eef3f0] pt-5">
              <Field>
                <FieldLabel htmlFor="user-role">Role</FieldLabel>
                <select
                  id="user-role"
                  value={role}
                  disabled={isChangingRole}
                  onChange={(event) => setRole(event.target.value as Role)}
                  className={selectClassName}
                >
                  {ROLE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option.charAt(0) + option.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>
                {role === Role.OWNER && roleChanged && (
                  <p className="text-xs text-amber-700">
                    Granting OWNER here bypasses the owner-application review
                    flow.
                  </p>
                )}
              </Field>
              <Button
                type="button"
                disabled={!roleChanged || isChangingRole}
                onClick={handleChangeRole}
                className="h-12 w-full rounded-xl bg-[#176b5b] px-5 text-sm font-semibold text-white hover:bg-[#12594c]"
              >
                {isChangingRole ? <Spinner /> : null}
                Save role
              </Button>
            </div>

            {user.status === UserStatus.DELETED ? (
              <p className="border-t border-[#eef3f0] pt-4 text-sm text-[#52665d]">
                This account is deleted (soft-delete) — its status is managed
                outside the block/unblock flow.
              </p>
            ) : (
              <div className="border-t border-[#eef3f0] pt-4">
                {confirmingStatus ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-sm text-[#263b35]">
                      {isBlocked
                        ? `Unblock ${name}? They will be able to log in again.`
                        : `Block ${name}? They will no longer be able to log in.`}
                    </p>
                    <Button
                      type="button"
                      variant={isBlocked ? "outline" : "destructive"}
                      disabled={isChangingStatus}
                      onClick={handleChangeStatus}
                      className="rounded-xl px-4"
                    >
                      {isChangingStatus ? <Spinner /> : null}
                      {isBlocked ? "Yes, unblock" : "Yes, block"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isChangingStatus}
                      onClick={() => setConfirmingStatus(false)}
                      className="rounded-xl px-4"
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setConfirmingStatus(true)}
                    className={
                      isBlocked
                        ? "h-11 rounded-xl border-emerald-200 px-4 text-emerald-700 hover:bg-emerald-50"
                        : "h-11 rounded-xl border-red-200 px-4 text-red-700 hover:bg-red-50"
                    }
                  >
                    {isBlocked ? (
                      <ShieldCheck className="size-4" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="size-4" aria-hidden="true" />
                    )}
                    {isBlocked ? "Unblock account" : "Block account"}
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold tracking-widest text-[#7c8c85] uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-[#263b35]">{value}</dd>
    </div>
  );
}
