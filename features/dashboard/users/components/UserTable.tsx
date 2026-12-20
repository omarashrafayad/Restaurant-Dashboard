"use client";

import * as React from "react";
import UniTable, { UniTableColumn } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { ApiUser } from "../types/user.types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, User, Pencil, KeyRound, X } from "lucide-react";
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
    if (confirm(`Delete account for "${u.name}"?`)) {
      deleteMutation.mutate(u._id);
    }
  };

  const columns: UniTableColumn<ApiUser>[] = [
    {
      id: "name",
      header: "NAME",
      headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
      cell: (_, u) => {
        const avatar = resolveImageUrl(u.profileImg);
        return (
          <div className="flex items-center gap-3">
            {avatar ? (
              <img
                src={avatar}
                alt={u.name}
                className="size-9 rounded-full object-cover border border-zinc-200 shrink-0"
              />
            ) : (
              <div className="size-9 rounded-full bg-amber-50 text-amber-700 font-bold text-xs flex items-center justify-center border border-amber-200 shrink-0">
                {u.name?.slice(0, 2).toUpperCase() || "US"}
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-semibold text-sm text-zinc-900 leading-tight">
                {u.name}
              </span>
              <span className="text-[11px] text-zinc-400">ID: {u._id.slice(-6)}</span>
            </div>
          </div>
        );
      },
    },
    {
      id: "contact",
      header: "EMAIL / PHONE",
      headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
      cell: (_, u) => (
        <div className="flex flex-col">
          <span className="text-sm text-zinc-700">{u.email}</span>
          <span className="text-xs text-zinc-400">{u.phone || "—"}</span>
        </div>
      ),
    },
    {
      id: "role",
      header: "ROLE",
      headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
      cell: (_, u) => {
        const role = u.role?.toLowerCase() || "user";
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border uppercase",
              role === "admin"
                ? "bg-purple-50 text-purple-700 border-purple-200"
                : role === "manager"
                ? "bg-amber-50 text-amber-700 border-amber-200"
                : role === "delivery"
                ? "bg-sky-50 text-sky-700 border-sky-200"
                : "bg-zinc-100 text-zinc-600 border-zinc-200"
            )}
          >
            {role}
          </span>
        );
      },
    },
    {
      id: "status",
      header: "STATUS",
      headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
      cell: (_, u) => {
        const isActive = u.active !== false;
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border",
              isActive
                ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                : "text-zinc-600 bg-zinc-100 border-zinc-200"
            )}
          >
            <span
              className={cn("size-1.5 rounded-full", isActive ? "bg-emerald-500" : "bg-zinc-400")}
            />
            {isActive ? "Active" : "Disabled"}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "",
      className: "w-28 text-right",
      cell: (_, u) =>
        isAdmin ? (
          <div className="flex items-center gap-1 justify-end">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleOpenEdit(u)}
              className="size-8 text-zinc-500 hover:text-zinc-900 cursor-pointer"
              title="Edit User"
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
              className="size-8 text-amber-600 hover:bg-amber-50 cursor-pointer"
              title="Reset Password"
            >
              <KeyRound className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDelete(u)}
              disabled={deleteMutation.isPending}
              className="size-8 text-red-500 hover:bg-red-50 cursor-pointer"
              title="Delete User"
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
        itemLabel="users"
        emptyMessage={
          <EmptyState
            icon={User}
            title="No users found"
            description="Manage staff, managers, and customer accounts."
            actionLabel="Add Staff Member"
            actionHref="/users/add"
          />
        }
        className="rounded-2xl border-zinc-200/80 shadow-2xs"
      />

      {editingUser && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
              <h3 className="font-bold text-base text-zinc-900">
                Edit User: {editingUser.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="text-zinc-400 hover:text-zinc-600 p-1 rounded-lg"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Full Name *
                </label>
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-10 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Email *
                </label>
                <Input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="h-10 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Phone (Egyptian Mobile)
                </label>
                <Input
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="+201012345678"
                  className="h-10 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Role
                </label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-xs outline-none"
                >
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="delivery">Delivery Driver</option>
                  <option value="user">Customer User</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditingUser(null)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSaveEdit}
                disabled={updateMutation.isPending}
                className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl"
              >
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {passwordUser && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
              <h3 className="font-bold text-base text-zinc-900">
                Change Password
              </h3>
              <button
                type="button"
                onClick={() => setPasswordUser(null)}
                className="text-zinc-400 hover:text-zinc-600 p-1 rounded-lg"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-500">
              Set a new password for <strong>{passwordUser.name}</strong> (minimum 8 characters).
            </p>
            <Input
              type="password"
              placeholder="New password (min 8 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-10 rounded-xl"
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPasswordUser(null)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleChangePassword}
                disabled={changePasswordMutation.isPending || newPassword.length < 8}
                className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl"
              >
                {changePasswordMutation.isPending ? "Updating..." : "Update Password"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
