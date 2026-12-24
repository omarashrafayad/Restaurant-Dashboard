"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import UniTable, { UniTableColumn } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { ApiUser } from "../types/user.types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppSelect } from "@/components/shared/UniSelect";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Trash2, User, Pencil, KeyRound } from "lucide-react";
import {
  useDeleteUser,
  useUpdateUser,
  useChangeUserPassword,
} from "../hooks/useUsers";
import { useAuthStore } from "@/stores/useAuthStore";
import { cn, resolveImageUrl } from "@/lib/utils";

export function UserTable({
  data,
  serverPagination,
  pageSize,
}: {
  data: ApiUser[];
  serverPagination?: any;
  pageSize?: number;
}) {
  const t = useTranslations("users");
  const tCommon = useTranslations("common");
  const currentUser = useAuthStore((s) => s.user);
  const isAdmin = currentUser?.role === "admin";
  const deleteMutation = useDeleteUser();
  const updateMutation = useUpdateUser();
  const changePasswordMutation = useChangeUserPassword();

  const [editingUser, setEditingUser] = React.useState<ApiUser | null>(null);
  const [editName, setEditName] = React.useState("");
  const [editEmail, setEditEmail] = React.useState("");
  const [editPhone, setEditPhone] = React.useState("");
  const [editRole, setEditRole] = React.useState("user");

  const [passwordUser, setPasswordUser] = React.useState<ApiUser | null>(null);
  const [newPassword, setNewPassword] = React.useState("");

  const handleOpenEdit = (u: ApiUser) => {
    setEditingUser(u);
    setEditName(u.name || "");
    setEditEmail(u.email || "");
    setEditPhone(u.phone || "");
    setEditRole(u.role || "user");
  };

  const handleSaveEdit = () => {
    if (!editingUser || !editName.trim() || !editEmail.trim()) return;
    updateMutation.mutate(
      {
        id: editingUser._id,
        data: {
          name: editName.trim(),
          email: editEmail.trim(),
          ...(editPhone.trim() ? { phone: editPhone.trim() } : {}),
          role: editRole,
        },
      },
      { onSuccess: () => setEditingUser(null) }
    );
  };

  const handleChangePassword = () => {
    if (!passwordUser || newPassword.length < 8) return;
    changePasswordMutation.mutate(
      { id: passwordUser._id, password: newPassword },
      {
        onSuccess: () => {
          setNewPassword("");
          setPasswordUser(null);
        },
      }
    );
  };

  const handleDelete = (u: ApiUser) => {
    if (confirm(t("table.deleteConfirm", { name: u.name }))) {
      deleteMutation.mutate(u._id);
    }
  };

  const getRoleLabel = (role: string) => {
    const r = role?.toLowerCase();
    if (r === "admin" || r === "manager" || r === "delivery" || r === "user") {
      return tCommon(`roles.${r}`);
    }
    return role;
  };

  const columns: UniTableColumn<ApiUser>[] = [
    {
      id: "name",
      header: t("table.name"),
      cell: (_, u) => {
        const avatar = resolveImageUrl(u.profileImg);
        return (
          <div className="flex items-center gap-3">
            {avatar ? (
              <img
                src={avatar}
                alt={u.name}
                className="size-9 rounded-full object-cover border border-stone-200 shrink-0"
              />
            ) : (
              <div className="size-9 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center border border-primary/20 shrink-0">
                {u.name?.slice(0, 2).toUpperCase() || "US"}
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-bold text-sm text-stone-900 leading-tight">
                {u.name}
              </span>
              <span className="text-[11px] text-stone-400">
                ID: {u._id.slice(-6)}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      id: "contact",
      header: t("table.contact"),
      cell: (_, u) => (
        <div className="flex flex-col">
          <span className="text-sm text-stone-700">{u.email}</span>
          <span className="text-xs text-stone-400" dir="ltr">
            {u.phone || "—"}
          </span>
        </div>
      ),
    },
    {
      id: "role",
      header: t("table.role"),
      cell: (_, u) => {
        const role = u.role?.toLowerCase() || "user";
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border",
              role === "admin"
                ? "bg-primary/10 text-primary border-primary/20"
                : role === "manager"
                ? "bg-amber-50 text-amber-800 border-amber-200"
                : role === "delivery"
                ? "bg-sky-50 text-sky-700 border-sky-200"
                : "bg-stone-100 text-stone-600 border-stone-200"
            )}
          >
            {getRoleLabel(role)}
          </span>
        );
      },
    },
    {
      id: "status",
      header: t("table.status"),
      cell: (_, u) => {
        const isActive = u.active !== false;
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border",
              isActive
                ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                : "text-stone-600 bg-stone-100 border-stone-200"
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                isActive ? "bg-emerald-500" : "bg-stone-400"
              )}
            />
            {isActive ? tCommon("active") : tCommon("disabled")}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "",
      className: "w-28 text-end",
      cell: (_, u) =>
        isAdmin ? (
          <div className="flex items-center gap-1 justify-end">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleOpenEdit(u)}
              className="size-8 text-stone-500 hover:text-primary hover:bg-primary/[0.07] cursor-pointer"
              title={t("table.editUser")}
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setPasswordUser(u);
                setNewPassword("");
              }}
              className="size-8 text-amber-700 hover:bg-amber-50 cursor-pointer"
              title={t("table.resetPassword")}
            >
              <KeyRound className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDelete(u)}
              disabled={deleteMutation.isPending}
              className="size-8 text-red-500 hover:bg-red-50 cursor-pointer"
              title={t("table.deleteUser")}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ) : null,
    },
  ];

  return (
    <div className="w-full">
      <UniTable
        data={data}
        columns={columns}
        enablePagination={false}
        serverPagination={serverPagination}
        pageSize={pageSize}
        itemLabel={t("itemLabel")}
        emptyMessage={
          <EmptyState
            icon={User}
            title={t("table.emptyTitle")}
            description={t("table.emptyDescription")}
            actionLabel={isAdmin ? t("table.addAction") : undefined}
            actionHref={isAdmin ? "/users/add" : undefined}
          />
        }
      />

      {/* Edit User Modal */}
      <Dialog
        open={!!editingUser}
        onOpenChange={(open) => !open && setEditingUser(null)}
        size="md"
      >
        <DialogContent onClose={() => setEditingUser(null)}>
          <DialogHeader icon={<User className="size-5" />}>
            <DialogTitle>
              {editingUser
                ? t("modals.editTitle", { name: editingUser.name })
                : ""}
            </DialogTitle>
          </DialogHeader>

          <DialogBody>
            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">
                  {t("modals.fullName")}
                </label>
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-10 rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">
                  {t("modals.email")}
                </label>
                <Input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="h-10 rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">
                  {t("modals.phone")}
                </label>
                <Input
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="+201012345678"
                  className="h-10 rounded-xl"
                />
              </div>
              <AppSelect
                label={t("modals.role")}
                value={editRole}
                onValueChange={(val) => setEditRole(val)}
                options={[
                  { value: "admin", label: tCommon("roles.admin") },
                  { value: "manager", label: tCommon("roles.manager") },
                  { value: "delivery", label: tCommon("roles.delivery") },
                  { value: "user", label: tCommon("roles.user") },
                ]}
              />
            </div>
          </DialogBody>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditingUser(null)}
              className="w-full sm:w-auto"
            >
              {tCommon("cancel")}
            </Button>
            <Button
              size="sm"
              onClick={handleSaveEdit}
              disabled={updateMutation.isPending}
              className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white"
            >
              {updateMutation.isPending
                ? tCommon("saving")
                : tCommon("saveChanges")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Password Modal */}
      <Dialog
        open={!!passwordUser}
        onOpenChange={(open) => !open && setPasswordUser(null)}
        size="sm"
      >
        <DialogContent onClose={() => setPasswordUser(null)}>
          <DialogHeader icon={<KeyRound className="size-5" />}>
            <DialogTitle>{t("modals.changePasswordTitle")}</DialogTitle>
            <DialogDescription>
              {passwordUser
                ? t("modals.changePasswordDesc", { name: passwordUser.name })
                : ""}
            </DialogDescription>
          </DialogHeader>

          <DialogBody>
            <Input
              type="password"
              placeholder={t("modals.newPasswordPlaceholder")}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-10 rounded-xl"
            />
          </DialogBody>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPasswordUser(null)}
              className="w-full sm:w-auto"
            >
              {tCommon("cancel")}
            </Button>
            <Button
              size="sm"
              onClick={handleChangePassword}
              disabled={
                changePasswordMutation.isPending || newPassword.length < 8
              }
              className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white"
            >
              {changePasswordMutation.isPending
                ? t("modals.updating")
                : t("modals.updatePassword")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
