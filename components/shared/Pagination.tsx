"use client"

import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"
import { AppSelect } from "@/components/shared/UniSelect"
import {
  Pagination as UiPagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination"

interface PaginationProps {
  currentPage: number
  totalPages: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
  itemLabel?: string
  pageSizeOptions?: number[]
  onPageSizeChange?: (pageSize: number) => void
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = "items",
  pageSizeOptions,
  onPageSizeChange,
}: PaginationProps) {
  const t = useTranslations("common")
  const effectiveTotalPages = Math.max(1, totalPages)

  const getPageNumbers = () => {
    const pages: (number | string)[] = []
    const maxVisible = 5

    if (effectiveTotalPages <= maxVisible) {
      for (let i = 1; i <= effectiveTotalPages; i++) {
        pages.push(i)
      }
      return pages
    }

    pages.push(1)

    let start = Math.max(2, currentPage - 1)
    let end = Math.min(effectiveTotalPages - 1, currentPage + 1)

    if (currentPage <= 3) {
      start = 2
      end = 4
    }

    if (currentPage >= effectiveTotalPages - 2) {
      start = effectiveTotalPages - 3
      end = effectiveTotalPages - 1
    }

    if (start > 2) {
      pages.push("...")
    }

    for (let i = start; i <= end; i++) {
      if (i > 1 && i < effectiveTotalPages) {
        pages.push(i)
      }
    }

    if (end < effectiveTotalPages - 1) {
      pages.push("...")
    }

    pages.push(effectiveTotalPages)

    return pages
  }

  const pageNumbers = getPageNumbers()
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, totalItems)

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 w-full px-4 py-3.5 sm:px-6 sm:py-4 bg-stone-50/40 border-t border-stone-200/70">
      {/* Page Info & Size Selector */}
      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 text-xs font-medium text-stone-500">
        <span>
          {t("showingRange", {
            start: startItem,
            end: endItem,
            total: totalItems,
            label: itemLabel,
          })}
        </span>

        {pageSizeOptions && onPageSizeChange && (
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-stone-400">{t("perPage")}</span>
            <AppSelect
              size="sm"
              value={String(pageSize)}
              onValueChange={(val) => onPageSizeChange(Number(val))}
              options={pageSizeOptions.map((opt) => ({
                value: String(opt),
                label: String(opt),
              }))}
              className="w-[72px]"
              triggerClassName="h-8 px-2.5 text-xs font-bold"
            />
          </div>
        )}
      </div>

      <UiPagination className="justify-center sm:justify-end mx-0 w-auto">
        <PaginationContent className="gap-1.5">
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={(e) => {
                e.preventDefault()
                if (currentPage > 1) onPageChange(currentPage - 1)
              }}
              className={cn(
                "h-8.5 w-8.5 p-0 flex items-center justify-center rounded-xl bg-white border border-stone-200 text-stone-700 hover:bg-stone-100 hover:text-stone-900 transition-colors cursor-pointer",
                currentPage <= 1 && "pointer-events-none opacity-45 cursor-not-allowed"
              )}
            />
          </PaginationItem>

          {pageNumbers.map((page, index) => {
            if (page === "...") {
              return (
                <PaginationItem key={`ellipsis-${index}`}>
                  <PaginationEllipsis className="h-8.5 w-8.5 flex items-center justify-center text-stone-400" />
                </PaginationItem>
              )
            }

            const pageNum = page as number
            const isActive = pageNum === currentPage

            return (
              <PaginationItem key={pageNum}>
                <PaginationLink
                  href="#"
                  isActive={isActive}
                  className={cn(
                    "flex h-8.5 w-8.5 items-center justify-center rounded-xl cursor-pointer text-xs font-bold transition-all shadow-none",
                    isActive
                      ? "bg-primary text-white border border-primary shadow-xs shadow-primary/25 hover:bg-primary/90 hover:text-white"
                      : "bg-white border border-stone-200/80 text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                  )}
                  onClick={(e) => {
                    e.preventDefault()
                    onPageChange(pageNum)
                  }}
                >
                  {pageNum}
                </PaginationLink>
              </PaginationItem>
            )
          })}

          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={(e) => {
                e.preventDefault()
                if (currentPage < effectiveTotalPages) onPageChange(currentPage + 1)
              }}
              className={cn(
                "h-8.5 w-8.5 p-0 flex items-center justify-center rounded-xl bg-white border border-stone-200 text-stone-700 hover:bg-stone-100 hover:text-stone-900 transition-colors cursor-pointer",
                currentPage >= effectiveTotalPages &&
                  "pointer-events-none opacity-45 cursor-not-allowed"
              )}
            />
          </PaginationItem>
        </PaginationContent>
      </UiPagination>
    </div>
  )
}
