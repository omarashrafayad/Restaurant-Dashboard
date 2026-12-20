"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { UserTable } from "../components/UserTable";
import { useUsers } from "../hooks/useUsers";
import { useDebounce } from "@/hooks/useDebounce";
import { useAuthStore } from "@/stores/useAuthStore";
import { Input } from "@/components/ui/input";
import { Plus, Search, RotateCcw } from "lucide-react";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import GlobalError from "@/components/shared/globalerror";
import { cn } from "@/lib/utils";

const ROLE_TABS = [
  { label: "All Accounts", value: "all" },
  { label: "Delivery Drivers", value: "delivery" },
  { label: "Managers", value: "manager" },
  { label: "Admins", value: "admin" },
  { label: "Customers", value: "user" },
] as const;

export default function UserListPage() {
  const router = useRouter();
  const currentUser = useAuthStore((s) => s.user);
  const isAdmin = currentUser?.role === "admin";

  const [keyword, setKeyword] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<string>("all");
  const [page, setPage] = React.useState(1);
  const debouncedKeyword = useDebounce(keyword, 400);

  const isRoleFiltering = roleFilter !== "all";

  const { data: response, isLoading, isError } = useUsers({
    ...(isRoleFiltering ? { ignoreLimit: true } : { page, limit: 10 }),
    keyword: debouncedKeyword,
  });

  const allItems = response?.items || [];
  const filteredItems = isRoleFiltering
    ? allItems.filter((u) => u.role?.toLowerCase() === roleFilter)
    : allItems;

  const pageSize = 10;
  const totalCount = isRoleFiltering ? filteredItems.length : response?.totalCount ?? 0;
  const totalPages = isRoleFiltering
    ? Math.max(1, Math.ceil(filteredItems.length / pageSize))
    : response?.totalPages ?? 1;

  const displayedUsers = isRoleFiltering
    ? filteredItems.slice((page - 1) * pageSize, page * pageSize)
    : filteredItems;

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Users, Staff & Delivery Drivers"
        description="Manage admin credentials, kitchen managers, delivery driver accounts, and customers."
        actions={
          isAdmin ? (
            <Button
              onClick={() => router.push("/users/add")}
              className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-2xs"
            >
              <Plus className="size-4 stroke-[2.5]" />
              New Account
            </Button>
          ) : undefined
        }
      />

      <main className="flex-1 p-6 md:p-8 flex flex-col gap-6 max-w-7xl w-full">
        {/* Role Tabs + Search Bar */}
        <div className="p-4 bg-white rounded-2xl border border-zinc-200/80 shadow-2xs flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {ROLE_TABS.map((tab) => {
              const active = roleFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setRoleFilter(tab.value);
                    setPage(1);
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer",
                    active
                      ? "bg-[#FFF9F2] border-brand-orange text-[#D97706]"
                      : "bg-zinc-50 border-zinc-200/70 text-zinc-600 hover:bg-zinc-100"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
              <Input
                placeholder="Search users by name, email, or phone..."
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setPage(1);
                }}
                className="pl-9 h-10 rounded-xl border-zinc-200 bg-zinc-50/50 text-xs shadow-none"
              />
            </div>
            {(keyword || roleFilter !== "all") && (
              <Button
                variant="ghost"
                onClick={() => {
                  setKeyword("");
                  setRoleFilter("all");
                  setPage(1);
                }}
                className="h-10 px-3 text-xs text-zinc-500 rounded-xl cursor-pointer"
              >
                <RotateCcw className="size-3.5 mr-1" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {isLoading ? (
          <LoadingSpinner title="Loading accounts..." />
        ) : isError ? (
          <GlobalError message="Failed to load user accounts" />
        ) : (
          <UserTable
            data={displayedUsers}
            pageSize={pageSize}
            serverPagination={{
              currentPage: page,
              totalPages,
              totalItems: totalCount,
              onPageChange: (newPage: number) => setPage(newPage),
            }}
          />
        )}
      </main>
    </div>
  );
}
