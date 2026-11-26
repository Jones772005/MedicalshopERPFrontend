import { useId, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 50, 100];
const MIN_CUSTOM_PAGE_SIZE = 1;
const MAX_CUSTOM_PAGE_SIZE = 500;

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  totalItems,
  onItemsPerPageChange,
}) => {
  const selectId = useId();
  const isPreset = PAGE_SIZE_OPTIONS.includes(itemsPerPage);
  const [prevItemsPerPage, setPrevItemsPerPage] = useState(itemsPerPage);
  const [isCustomMode, setIsCustomMode] = useState(!isPreset);
  const [customInput, setCustomInput] = useState(String(itemsPerPage || 10));

  if (prevItemsPerPage !== itemsPerPage) {
    setPrevItemsPerPage(itemsPerPage);
    setIsCustomMode(!PAGE_SIZE_OPTIONS.includes(itemsPerPage));
    setCustomInput(String(itemsPerPage || 10));
  }

  if (totalPages <= 0 && totalItems <= 0) return null;

  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const commitCustomSize = () => {
    const parsed = parseInt(customInput, 10);
    if (Number.isNaN(parsed)) {
      setCustomInput(String(itemsPerPage));
      return;
    }
    const clamped = Math.min(MAX_CUSTOM_PAGE_SIZE, Math.max(MIN_CUSTOM_PAGE_SIZE, parsed));
    setCustomInput(String(clamped));
    if (clamped !== itemsPerPage && onItemsPerPageChange) {
      onItemsPerPageChange(clamped);
    }
  };

  const handleSelectChange = (e) => {
    const val = e.target.value;
    if (val === 'custom') {
      setIsCustomMode(true);
      setCustomInput(String(itemsPerPage));
      return;
    }
    setIsCustomMode(false);
    const num = Number(val);
    if (onItemsPerPageChange) {
      onItemsPerPageChange(num);
    }
  };

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages = [1];

    if (currentPage > 3) {
      pages.push('...');
    }

    const rangeStart = Math.max(2, currentPage - 1);
    const rangeEnd = Math.min(totalPages - 1, currentPage + 1);

    for (let i = rangeStart; i <= rangeEnd; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) {
      pages.push('...');
    }

    if (totalPages > 1) {
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div
      className="px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t transition-colors"
      style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)' }}
    >
      {/* Left: Info and page-size selector */}
      <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-[#64748B] dark:text-[#A1AAB5]">
        <p className="whitespace-nowrap">
          Showing{' '}
          <span className="font-semibold text-[#1C2024] dark:text-[#F5F5F5]">{startItem}</span>
          {totalItems > 0 && (
            <>
              {' '}to{' '}
              <span className="font-semibold text-[#1C2024] dark:text-[#F5F5F5]">{endItem}</span>
            </>
          )}{' '}
          of <span className="font-semibold text-[#1C2024] dark:text-[#F5F5F5]">{totalItems}</span> results
        </p>

        {onItemsPerPageChange && (
          <div className="flex items-center gap-1.5">
            <label htmlFor={selectId} className="whitespace-nowrap text-xs sm:text-[13px] text-[#64748B] dark:text-[#A1AAB5]">
              Rows per page:
            </label>
            <select
              id={selectId}
              value={isCustomMode || !isPreset ? 'custom' : itemsPerPage}
              onChange={handleSelectChange}
              className="h-8 px-2 text-xs sm:text-[13px] font-medium border rounded-md cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#991B1B] focus:border-[#991B1B] transition-colors bg-white dark:bg-[#141619] border-[#E2E8F0] dark:border-[#343A40] text-[#1C2024] dark:text-[#F5F5F5]"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
              <option value="custom">Custom</option>
            </select>

            {(isCustomMode || !isPreset) && (
              <div className="inline-flex items-center gap-1 ml-1">
                <input
                  type="number"
                  min={MIN_CUSTOM_PAGE_SIZE}
                  max={MAX_CUSTOM_PAGE_SIZE}
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      commitCustomSize();
                    }
                  }}
                  onBlur={commitCustomSize}
                  aria-label="Custom rows per page (1 to 500)"
                  title="Enter rows per page (1–500)"
                  className="w-16 h-8 px-2 text-xs font-medium border rounded-md focus:outline-none focus:ring-1 focus:ring-[#991B1B] focus:border-[#991B1B] bg-white dark:bg-[#141619] border-[#E2E8F0] dark:border-[#343A40] text-[#1C2024] dark:text-[#F5F5F5]"
                />
                <button
                  type="button"
                  onClick={commitCustomSize}
                  className="h-8 px-2 text-xs font-semibold rounded-md bg-[#991B1B] text-white hover:bg-[#7A1216] transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Page navigation */}
      {totalPages > 1 && (
        <nav className="relative z-0 inline-flex rounded-md shadow-xs -space-x-px" aria-label="Pagination">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Previous page"
            className="relative inline-flex items-center px-2 py-1.5 rounded-l-md border border-[#E2E8F0] dark:border-[#343A40] bg-white dark:bg-[#1E2226] text-sm font-medium text-[#64748B] dark:text-[#A1AAB5] hover:bg-[#FEF2F2] hover:text-[#991B1B] dark:hover:bg-[#252A30] dark:hover:text-[#F87171] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          {getPageNumbers().map((page, idx) =>
            page === '...' ? (
              <span
                key={`ellipsis-${idx}`}
                className="relative inline-flex items-center px-3 py-1.5 border border-[#E2E8F0] dark:border-[#343A40] bg-white dark:bg-[#1E2226] text-xs sm:text-sm font-medium text-[#94A3B8] dark:text-[#7C8591] select-none"
              >
                …
              </span>
            ) : (
              <button
                type="button"
                key={page}
                onClick={() => onPageChange(page)}
                aria-label={`Page ${page}`}
                aria-current={page === currentPage ? 'page' : undefined}
                className={cn(
                  'relative inline-flex items-center px-3.5 py-1.5 border text-xs sm:text-sm font-medium cursor-pointer transition-colors',
                  page === currentPage
                    ? 'z-10 bg-[#991B1B] border-[#991B1B] text-white font-semibold'
                    : 'bg-white dark:bg-[#1E2226] border-[#E2E8F0] dark:border-[#343A40] text-[#1C2024] dark:text-[#A1AAB5] hover:bg-[#FEF2F2] hover:text-[#991B1B] dark:hover:bg-[#252A30] dark:hover:text-[#F87171]'
                )}
              >
                {page}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Next page"
            className="relative inline-flex items-center px-2 py-1.5 rounded-r-md border border-[#E2E8F0] dark:border-[#343A40] bg-white dark:bg-[#1E2226] text-sm font-medium text-[#64748B] dark:text-[#A1AAB5] hover:bg-[#FEF2F2] hover:text-[#991B1B] dark:hover:bg-[#252A30] dark:hover:text-[#F87171] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
};

export default Pagination;
