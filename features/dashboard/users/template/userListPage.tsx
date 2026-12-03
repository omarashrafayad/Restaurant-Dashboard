"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { UserTable } from "../components/UserTable";
import { useUsers } from "../hooks/useUsers";
import { useDebounce } from "@/hooks/useDebounce";
import { Input } from "@/components/ui/input";
import { Plus, Search, RotateCcw } from "lucide-react";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import GlobalError from "@/components/shared/globalerror";

export default function UserListPage() {
  const router = useRouter();
  const [keyword, setKeyword] = React.useState("");
  const [page, setPage] = React.useState(1);
  const debouncedKeyword = useDebounce(keyword, 400);

  const { data: response, isLoading, isError } = useUsers({
    page,
    limit: 10,
    keyword: debouncedKeyword,
  });

  const users = response?.items || [];
  const totalCount = response?.totalCount ?? 0;
  const totalPages = response?.totalPages ?? 1;

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Users & Restaurant Staff"
        description="Manage admin credentials, cashier accounts, and customer logins."
        actions={
          <Button
            onClick={() => router.push("/users/add")}
            className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-2xs"
          >
            <Plus className="size-4 stroke-[2.5]" />
            New Staff Member
          </Button>
        }
      />

      <main className="flex-1 p-6 md:p-8 flex flex-col gap-6 max-w-7xl w-full">
        {/* Search Bar */}
        <div className="p-4 bg-white rounded-2xl border border-zinc-200/80 shadow-2xs flex items-center gap-3">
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
          {keyword && (
            <Button
              variant="ghost"
              onClick={() => setKeyword("")}
              className="h-10 px-3 text-xs text-zinc-500 rounded-xl"
            >
              <RotateCcw className="size-3.5 mr-1" />
              Reset
            </Button>
          )}
        </div>

        {isLoading ? (
          <LoadingSpinner title="Loading accounts..." />
        ) : isError ? (
          <GlobalError message="Failed to load user accounts" />
        ) : (
          <UserTable
            data={users}
            pageSize={10}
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
