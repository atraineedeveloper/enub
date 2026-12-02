import styled from "styled-components";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import { paginationRange, PAGE_SIZE } from "../hooks/usePagination";

const StyledPagination = styled.nav`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  width: 100%;
`;

const PageInfo = styled.p`
  font-size: 1.3rem;
  color: var(--color-grey-500);
  font-variant-numeric: tabular-nums;
`;

const Pages = styled.div`
  display: flex;
  gap: 0.4rem;
`;

const PageButton = styled.button<{ $current?: boolean }>`
  min-width: 3.4rem;
  height: 3.4rem;
  padding: 0 0.8rem;
  display: inline-grid;
  place-items: center;
  border-radius: 0.9rem;
  border: 1px solid ${(p) => (p.$current ? "var(--color-brand-600)" : "var(--color-grey-200)")};
  background: ${(p) => (p.$current ? "var(--color-brand-600)" : "var(--color-grey-0)")};
  color: ${(p) => (p.$current ? "#fff" : "var(--color-grey-700)")};
  font-size: 1.3rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  svg { width: 1.6rem; height: 1.6rem; }
  &:hover:not(:disabled) { border-color: var(--color-grey-400); }
  &:disabled { opacity: 0.4; cursor: default; }

  @media (max-width: 640px) {
    &[data-page]:not([aria-current]) { display: none; }
  }
`;

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  pageSize?: number;
}

function Pagination({ currentPage, totalPages, totalCount, onPageChange, pageSize = PAGE_SIZE }: PaginationProps) {
  if (totalCount === 0) return null;
  const from = (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, totalCount);

  return (
    <StyledPagination aria-label="Paginación">
      <PageInfo aria-live="polite">
        {totalPages > 1 ? `${from}–${to} de ${totalCount}` : `${totalCount} ${totalCount === 1 ? "registro" : "registros"}`}
      </PageInfo>
      {totalPages > 1 && (
        <Pages>
          <PageButton type="button" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} aria-label="Página anterior">
            <HiChevronLeft aria-hidden="true" />
          </PageButton>
          {paginationRange(currentPage, totalPages).map((page, index) =>
            page === "…" ? (
              <PageInfo key={`gap-${index}`} aria-hidden="true">…</PageInfo>
            ) : (
              <PageButton key={page} type="button" data-page $current={page === currentPage} aria-current={page === currentPage ? "page" : undefined}
                aria-label={`Página ${page}`} onClick={() => onPageChange(page)}>
                {page}
              </PageButton>
            )
          )}
          <PageButton type="button" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Página siguiente">
            <HiChevronRight aria-hidden="true" />
          </PageButton>
        </Pages>
      )}
    </StyledPagination>
  );
}

export default Pagination;
