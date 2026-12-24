"use client"

import * as React from "react"
import { useReactTable, getCoreRowModel, getPaginationRowModel, flexRender, type ColumnDef } from "@tanstack/react-table"
import { Check, Minus, Trash2, Pencil, Eye, ImageOff, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { cn, resolveImageUrl } from "@/lib/utils"
import { Pagination } from "./Pagination"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { HeaderContext, CellContext } from "@tanstack/react-table"

export { Check, Minus, Trash2, Pencil, Eye, RotateCcw }

export type CellRenderer<TData> = (value: unknown, row: TData, props: CellContext<TData, unknown>) => React.ReactNode

export interface UniTableColumn<TData> {
  id: string
  header: string | React.ReactNode | ((props: HeaderContext<TData, unknown>) => React.ReactNode)
  accessorKey?: keyof TData | string
  cell?: CellRenderer<TData>
  enableSorting?: boolean
  className?: string
  headerClassName?: string
}

export interface UniTableProps<TData> {
  data: TData[]
  columns: UniTableColumn<TData>[]
  className?: string
  enablePagination?: boolean
  pageSize?: number
  emptyMessage?: React.ReactNode
  itemLabel?: string
  showSelection?: boolean
  onSelectionChange?: (selectedRows: TData[]) => void
  getRowId?: (row: TData) => string
  serverPagination?: {
    currentPage: number
    totalPages: number
    totalItems: number
    onPageChange: (page: number) => void
    pageSizeOptions?: number[]
    onPageSizeChange?: (pageSize: number) => void
  }
}

export function ProductCell({
  image,
  title,
  subtitle,
  imageSize = "h-11 w-11",
  className,
}: {
  image?: string
  title: string
  subtitle?: string
  imageSize?: string
  className?: string
}) {
  const imageUrl = resolveImageUrl(image)

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Avatar className={cn("rounded-xl bg-stone-100 border border-stone-200/70 shrink-0", imageSize)}>
        <AvatarImage src={imageUrl} alt={title} className="object-cover" />
        <AvatarFallback className="rounded-xl bg-stone-100 text-stone-400">
          <ImageOff className="h-4 w-4" />
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col min-w-0">
        <span className="font-semibold text-sm text-stone-900 leading-tight truncate max-w-[200px] sm:max-w-xs">
          {title}
        </span>
        {subtitle && (
          <span className="text-xs text-stone-500 mt-0.5 truncate max-w-[200px] sm:max-w-xs">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  )
}

export function SelectionHeader({
  checked,
  indeterminate,
  onChange,
  label,
}: {
  checked?: boolean
  indeterminate?: boolean
  onChange?: (checked: boolean) => void
  label?: string
}) {
  return (
    <div className="flex items-center gap-3">
      <Checkbox
        checked={checked}
        onCheckedChange={(val) => onChange?.(!!val)}
        className={cn(
          "rounded transition-colors shrink-0",
          checked || indeterminate
            ? "bg-primary border-primary data-[state=checked]:bg-primary data-[state=checked]:text-white"
            : "border-stone-300 bg-white"
        )}
      />
      {label && <span className="whitespace-nowrap">{label}</span>}
    </div>
  )
}

export function SelectionCell({
  checked = false,
  onChange,
  id,
}: {
  checked?: boolean
  onChange?: (checked: boolean) => void
  id?: string | number
}) {
  return (
    <div className="flex items-center gap-3">
      <Checkbox
        checked={checked}
        onCheckedChange={(val) => onChange?.(!!val)}
        className={cn(
          "rounded transition-colors shrink-0",
          checked
            ? "bg-primary border-primary data-[state=checked]:bg-primary data-[state=checked]:text-white"
            : "border-stone-300 bg-white"
        )}
      />
      {id && <span className="font-semibold text-primary whitespace-nowrap">{id}</span>}
    </div>
  )
}

export function ActionButton({
  icon: Icon,
  onClick,
  variant = "default",
}: {
  icon: React.ComponentType<{ className?: string }>
  onClick?: () => void
  variant?: "default" | "danger"
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={(e) => {
        e.stopPropagation()
        onClick?.()
      }}
      className={cn(
        "h-8 w-8 rounded-lg shrink-0 cursor-pointer",
        variant === "danger"
          ? "text-red-500 hover:bg-red-50 hover:text-red-600"
          : "text-stone-500 hover:bg-stone-100 hover:text-stone-900"
      )}
    >
      <Icon className="h-4 w-4" />
    </Button>
  )
}

export function ActionCell({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-1">{children}</div>
}

export function StatusSelectCell({
  value,
  onValueChange,
  options,
  colorMap,
  className,
}: {
  value: string
  onValueChange: (newValue: string) => void
  options: string[]
  colorMap: Record<string, string>
  className?: string
}) {
  return (
    <Select
      value={value}
      onValueChange={(val) => {
        if (val) onValueChange(val)
      }}
    >
      <SelectTrigger
        className={cn(
          "h-8 w-[130px] border px-3 py-1 rounded-lg font-medium shadow-none transition-colors",
          colorMap[value] || "bg-stone-100 text-stone-600 border-stone-200",
          className
        )}
      >
        <SelectValue>{value.charAt(0).toUpperCase() + value.slice(1)}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option} className="flex items-center gap-2">
            <div
              className={cn(
                "size-2 rounded-full",
                colorMap[option]?.split(" ")[0]?.replace("bg-", "bg-") || "bg-stone-400"
              )}
            />
            {option.charAt(0).toUpperCase() + option.slice(1)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function UniTable<TData>({
  data,
  columns,
  className,
  enablePagination = false,
  pageSize = 10,
  emptyMessage = "No data found",
  itemLabel = "items",
  onSelectionChange,
  getRowId,
  serverPagination,
}: UniTableProps<TData>) {
  const [rowSelection, setRowSelection] = React.useState({})

  const tableColumns = React.useMemo<ColumnDef<TData>[]>(() => {
    return columns.map((col) => ({
      id: col.id,
      accessorKey: col.accessorKey as string,
      header: (headerProps) => {
        if (typeof col.header === "function") {
          return col.header(headerProps)
        }
        return col.header
      },
      cell: (cellProps) => {
        const value = cellProps.getValue()
        if (col.cell) {
          return col.cell(value, cellProps.row.original, cellProps)
        }
        return value ?? "-"
      },
      enableSorting: col.enableSorting ?? false,
    }))
  }, [columns])

  const table = useReactTable({
    data,
    columns: tableColumns,
    state: {
      rowSelection,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    getRowId: getRowId,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: enablePagination ? getPaginationRowModel() : undefined,
    initialState: {
      pagination: {
        pageSize,
      },
    },
  })

  const onSelectionChangeRef = React.useRef(onSelectionChange)
  onSelectionChangeRef.current = onSelectionChange

  React.useEffect(() => {
    if (onSelectionChangeRef.current) {
      const selectedRows = table.getSelectedRowModel().flatRows.map((row) => row.original)
      onSelectionChangeRef.current(selectedRows)
    }
  }, [rowSelection])

  if (data.length === 0) {
    return (
      <div
        className={cn(
          "text-center py-12 px-4 text-muted-foreground bg-white rounded-2xl border border-stone-200/80 shadow-2xs",
          className
        )}
      >
        {emptyMessage}
      </div>
    )
  }

  return (
    <div
      className={cn(
        "w-full bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-2xs",
        className
      )}
    >
      <div className="overflow-x-auto overscroll-x-contain">
        <table className="w-full text-sm text-start">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="border-b border-stone-200/80 bg-stone-50/75"
              >
                {headerGroup.headers.map((header) => {
                  const column = columns.find((col) => col.id === header.id)
                  return (
                    <th
                      key={header.id}
                      className={cn(
                        "h-11 px-3.5 sm:px-4 py-2.5 align-middle text-[11px] font-bold tracking-wider uppercase text-stone-500 first:ps-4 sm:first:ps-6 last:pe-4 sm:last:pe-6 whitespace-nowrap",
                        column?.headerClassName
                      )}
                    >
                      <div className="flex items-center gap-2">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </div>
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-stone-100">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-primary/[0.02] transition-colors cursor-default"
              >
                {row.getVisibleCells().map((cell) => {
                  const column = columns.find((col) => col.id === cell.column.id)
                  return (
                    <td
                      key={cell.id}
                      className={cn(
                        "px-3.5 sm:px-4 py-3.5 align-middle first:ps-4 sm:first:ps-6 last:pe-4 sm:last:pe-6",
                        column?.className
                      )}
                    >
                      <div className="flex items-center whitespace-nowrap">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(serverPagination || enablePagination) && (
        <Pagination
          currentPage={serverPagination?.currentPage ?? table.getState().pagination.pageIndex + 1}
          totalPages={serverPagination?.totalPages ?? table.getPageCount()}
          totalItems={serverPagination?.totalItems ?? data.length}
          pageSize={pageSize}
          onPageChange={serverPagination?.onPageChange ?? ((page) => table.setPageIndex(page - 1))}
          itemLabel={itemLabel}
          pageSizeOptions={serverPagination?.pageSizeOptions}
          onPageSizeChange={serverPagination?.onPageSizeChange}
        />
      )}
    </div>
  )
}

export { UniTable }
export default UniTable
