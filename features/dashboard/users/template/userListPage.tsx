"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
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

const ROLE_TAB_VALUES = ["all", "delivery", "manager", "admin", "user"] as const;

export default function UserListPage() {
  const router = useRouter();
  const t = useTranslations("users");
  const tCommon = useTranslations("common");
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
  const totalCount = isRoleFiltering
    ? filteredItems.length
    : response?.totalCount ?? 0;
  const totalPages = isRoleFiltering
    ? Math.max(1, Math.ceil(filteredItems.length / pageSize))
    : response?.totalPages ?? 1;

  const displayedUsers = isRoleFiltering
    ? filteredItems.slice((page - 1) * pageSize, page * pageSize)
    : filteredItems;

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          isAdmin ? (
            <Button
              onClick={() => router.push("/users/add")}
              className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-sm shadow-primary/20"
            >
              <Plus className="size-4 stroke-[2.5]" />
              {t("newAccount")}
            </Button>
          ) : undefined
        }
      />

      <main className="flex-1 p-4 sm:p-6 md:p-8 flex flex-col gap-5 sm:gap-6 max-w-7xl w-full">
        {/* Role Tabs + Search Bar */}
        <div className="p-3.5 sm:p-4 bg-white rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {ROLE_TAB_VALUES.map((val) => {
              const active = roleFilter === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setRoleFilter(val);
                    setPage(1);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer",
                    active
                      ? "bg-primary text-white border-primary shadow-xs shadow-primary/20"
                      : "bg-stone-50 border-stone-200/80 text-stone-600 hover:bg-stone-100"
                  )}
                >
                  {t(`tabs.${val}`)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 size-4 text-stone-400" />
              <Input
                placeholder={t("searchPlaceholder")}
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setPage(1);
                }}
                className="ps-9 h-10 rounded-xl border-stone-200/90 bg-stone-50/50 text-xs shadow-none"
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
                className="h-10 px-3 text-xs text-stone-500 hover:text-primary rounded-xl cursor-pointer gap-1.5"
              >
                <RotateCcw className="size-3.5" />
                {tCommon("reset")}
              </Button>
            )}
          </div>
        </div>

        {isLoading ? (
          <LoadingSpinner title={t("loading")} />
        ) : isError ? (
          <GlobalError message={t("failed")} />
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
