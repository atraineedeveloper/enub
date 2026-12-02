import { useState } from "react";

export const PAGE_SIZE = 10;

// Page numbers to show: first, last, current and its neighbours, with gaps.
export function paginationRange(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((page, i) => {
    if (i > 0 && page - sorted[i - 1] > 1) out.push("…");
    out.push(page);
  });
  return out;
}

export function usePagination<T>(data: T[] = []) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalCount = data.length;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  // Si los datos cambian y la página actual ya no existe, volvemos a la 1
  const safePage = totalPages > 0 ? Math.min(currentPage, totalPages) : 1;

  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedData = data.slice(startIndex, startIndex + PAGE_SIZE);

  return {
    currentPage: safePage,
    totalPages,
    totalCount,
    paginatedData,
    setCurrentPage,
  };
}
