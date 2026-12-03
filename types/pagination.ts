export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  meta?: Record<string, any>;
}

export interface PaginationParams {
  search?: string;
  page?: number;
  pageSize?: number;
}

/**
 * Normalizes different API response formats into a standard PaginatedResponse.
 * Supports:
 * 1. Backend PaginatedResult: { data: [...], totalCount, page, limit, pageCount }
 * 2. Backend Meta pattern: { data: [...], meta: { totalCount, page, limit, pageCount } }
 * 3. Standard pattern: { items: [...], totalCount, page, pageSize, totalPages }
 * 4. Raw array fallback: [ ... ]
 */
export function normalizePaginatedResponse<T>(
  resData: any,
  defaultPage = 1,
  defaultPageSize = 10
): PaginatedResponse<T> {
  if (!resData) {
    return {
      items: [],
      totalCount: 0,
      page: defaultPage,
      pageSize: defaultPageSize,
      totalPages: 1,
    };
  }

  if (Array.isArray(resData)) {
    const startIndex = (defaultPage - 1) * defaultPageSize;
    const items = resData.slice(startIndex, startIndex + defaultPageSize);
    return {
      items,
      totalCount: resData.length,
      page: defaultPage,
      pageSize: defaultPageSize,
      totalPages: Math.max(1, Math.ceil(resData.length / defaultPageSize)),
    };
  }

  const target =
    resData.data &&
    !Array.isArray(resData.data) &&
    (resData.data.items || resData.data.value || resData.data.data)
      ? resData.data
      : resData;

  const meta = target.meta && typeof target.meta === "object" ? target.meta : undefined;

  const items: T[] = Array.isArray(target.items)
    ? target.items
    : Array.isArray(target.data)
    ? target.data
    : Array.isArray(target.value)
    ? target.value
    : [];

  const totalCount =
    typeof target.totalCount === "number"
      ? target.totalCount
      : typeof meta?.totalCount === "number"
      ? meta.totalCount
      : typeof target.total === "number"
      ? target.total
      : items.length;

  const page =
    typeof target.page === "number"
      ? target.page
      : typeof meta?.page === "number"
      ? meta.page
      : typeof target.currentPage === "number"
      ? target.currentPage
      : defaultPage;

  const pageSize =
    typeof target.pageSize === "number"
      ? target.pageSize
      : typeof target.limit === "number"
      ? target.limit
      : typeof meta?.limit === "number"
      ? meta.limit
      : defaultPageSize;

  const totalPages =
    typeof target.totalPages === "number"
      ? Math.max(1, target.totalPages)
      : typeof target.pageCount === "number"
      ? Math.max(1, target.pageCount)
      : typeof meta?.pageCount === "number"
      ? Math.max(1, meta.pageCount)
      : Math.max(1, Math.ceil(totalCount / pageSize));

  return {
    items,
    totalCount,
    page,
    pageSize,
    totalPages,
    meta,
  };
}
