"use client";

import { Pagination } from "@heroui/react";

interface TablePaginationProps {
  page: number;
  totalPages: number;
  totalResults: number;
  perPage: number;
  loading: boolean;
  itemLabel: string;
  onPageChange: (page: number) => void;
}

function pageNumbers(page: number, totalPages: number): Array<number | "ellipsis"> {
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

export default function TablePagination({
  page,
  totalPages,
  totalResults,
  perPage,
  loading,
  itemLabel,
  onPageChange,
}: TablePaginationProps) {
  const startItem = totalResults === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, totalResults);

  return (
    <div className="w-full border-t border-slate-200 px-4 py-3">
      <Pagination
        aria-label="Pagination"
        className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
      >
        <Pagination.Summary className="text-[11px] text-slate-500">
          Showing {startItem}-{endItem} of {totalResults} {itemLabel}
        </Pagination.Summary>

        {totalPages > 1 && (
          <Pagination.Content>
          <Pagination.Item>
            <Pagination.Previous
              isDisabled={page === 1 || loading}
              onPress={() => onPageChange(page - 1)}
            >
              <Pagination.PreviousIcon />
              <span>Previous</span>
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
              isDisabled={page === totalPages || loading}
              onPress={() => onPageChange(page + 1)}
            >
              <span>Next</span>
              <Pagination.NextIcon />
            </Pagination.Next>
          </Pagination.Item>
        </Pagination.Content>
        )}
      </Pagination>
    </div>
  );
}