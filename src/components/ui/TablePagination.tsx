"use client";

import { Pagination } from "@heroui/react";

function pageNumbers(
  page: number,
  totalPages: number,
): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];

  if (page > 3) pages.push("ellipsis");

  for (
    let number = Math.max(2, page - 1);
    number <= Math.min(totalPages - 1, page + 1);
    number += 1
  ) {
    pages.push(number);
  }

  if (page < totalPages - 2) pages.push("ellipsis");

  pages.push(totalPages);
  return pages;
}

interface TablePaginationProps {
  page: number;
  totalPages: number;
  totalResults: number;
  perPage: number;
  loading: boolean;
  itemLabel: string;
  onPageChange: (page: number) => void;
}

export default function TablePagination({
  page,
  totalPages,
  totalResults,
  perPage,
  loading,
  itemLabel,
  onPageChange,
}: TablePaginationProps) {
  const firstItem = totalResults === 0 ? 0 : (page - 1) * perPage + 1;
  const lastItem = Math.min(page * perPage, totalResults);

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-[11px] text-slate-500">
        {totalResults > 0
          ? `Showing ${firstItem}–${lastItem} of ${totalResults} ${itemLabel}`
          : `No matching ${itemLabel}`}
      </span>

      {totalPages > 1 && (
        <Pagination size="sm">
          <Pagination.Content>
            <Pagination.Item>
              <Pagination.Previous
                isDisabled={page <= 1 || loading}
                onPress={() => onPageChange(page - 1)}
              >
                <Pagination.PreviousIcon />
                <span>Prev</span>
              </Pagination.Previous>
            </Pagination.Item>

            {pageNumbers(page, totalPages).map((number, index) =>
              number === "ellipsis" ? (
                <Pagination.Item key={`ellipsis-${index}`}>
                  <Pagination.Ellipsis />
                </Pagination.Item>
              ) : (
                <Pagination.Item key={number}>
                  <Pagination.Link
                    isActive={number === page}
                    isDisabled={loading}
                    onPress={() => onPageChange(number)}
                  >
                    {number}
                  </Pagination.Link>
                </Pagination.Item>
              ),
            )}

            <Pagination.Item>
              <Pagination.Next
                isDisabled={page >= totalPages || loading}
                onPress={() => onPageChange(page + 1)}
              >
                <span>Next</span>
                <Pagination.NextIcon />
              </Pagination.Next>
            </Pagination.Item>
          </Pagination.Content>
        </Pagination>
      )}
    </div>
  );
}