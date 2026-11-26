import { useMemo, useState } from 'react';
import { Search, ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react';
import Pagination from './Pagination';

const STORAGE_PREFIX = 'everykadai_table_pagesize:';

const clampPageSize = (value, fallback = 10) => {
  const num = parseInt(value, 10);
  if (Number.isNaN(num) || num < 1) return fallback;
  return Math.min(500, num);
};

const readStoredPageSize = (storageKey, fallback) => {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw === null) return fallback;
    return clampPageSize(raw, fallback);
  } catch {
    return fallback;
  }
};

const DataTable = ({
  columns,
  data = [],
  searchPlaceholder = 'Search...',
  loading = false,
  emptyMessage = 'No data found',
  itemsPerPage: defaultItemsPerPage = 10,
  searchable = true,
  customToolbar = null,
  tableId = null,
  filterResetKey = undefined,
}) => {
  const resolvedStorageKey = useMemo(() => {
    const route = typeof window !== 'undefined' ? window.location.pathname : 'table';
    const colKey = (columns || [])
      .map((c) => c.accessor || (typeof c.header === 'string' ? c.header : ''))
      .filter(Boolean)
      .join('|');
    return `${STORAGE_PREFIX}${tableId || `${route}:${colKey}`}`;
  }, [tableId, columns]);

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(() =>
    readStoredPageSize(resolvedStorageKey, clampPageSize(defaultItemsPerPage, 10))
  );
  const [prevStorageKey, setPrevStorageKey] = useState(resolvedStorageKey);
  const [prevDefaultSize, setPrevDefaultSize] = useState(defaultItemsPerPage);
  const [prevFilterKey, setPrevFilterKey] = useState(filterResetKey);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  // Sync per-table stored preference when table key changes
  if (prevStorageKey !== resolvedStorageKey || prevDefaultSize !== defaultItemsPerPage) {
    setPrevStorageKey(resolvedStorageKey);
    setPrevDefaultSize(defaultItemsPerPage);
    setPageSize(readStoredPageSize(resolvedStorageKey, clampPageSize(defaultItemsPerPage, 10)));
    setCurrentPage(1);
  }

  // Reset to page 1 when explicit external filter key changes
  if (prevFilterKey !== filterResetKey) {
    setPrevFilterKey(filterResetKey);
    if (filterResetKey !== undefined) {
      setCurrentPage(1);
    }
  }

  const handleSort = (accessor) => {
    if (!accessor) return;
    let direction = 'asc';
    if (sortConfig.key === accessor && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key: accessor, direction });
  };

  const handlePageSizeChange = (newSize) => {
    const clamped = clampPageSize(newSize, 10);
    setPageSize(clamped);
    setCurrentPage(1);
    try {
      localStorage.setItem(resolvedStorageKey, String(clamped));
    } catch {
      // Ignore storage write errors cleanly
    }
  };

  const processedData = useMemo(() => {
    let filtered = [...data];

    if (searchTerm) {
      const needle = searchTerm.toLowerCase();
      filtered = filtered.filter((row) =>
        Object.values(row).some(
          (value) =>
            value !== null &&
            value !== undefined &&
            typeof value !== 'object' &&
            value.toString().toLowerCase().includes(needle)
        )
      );
    }

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [data, searchTerm, sortConfig]);

  const totalItems = processedData.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const safePage = totalPages === 0 ? 1 : Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const startIndex = (safePage - 1) * pageSize;
    return processedData.slice(startIndex, startIndex + pageSize);
  }, [processedData, safePage, pageSize]);

  const renderSortIcon = (accessor) => {
    if (!accessor) return null;
    if (sortConfig.key !== accessor) {
      return <ChevronsUpDown className="w-3.5 h-3.5 ml-1.5 opacity-45" />;
    }
    return sortConfig.direction === 'asc' ? (
      <ChevronUp className="w-3.5 h-3.5 ml-1.5 text-[#F87171]" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 ml-1.5 text-[#F87171]" />
    );
  };

  return (
    <div
      className="rounded-[10px] shadow-xs overflow-hidden flex flex-col border transition-colors"
      style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)' }}
    >
      {(searchable || customToolbar) && (
        <div
          className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b transition-colors"
          style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)' }}
        >
          {searchable ? (
            <div className="relative w-full sm:max-w-xs">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-[#64748B] dark:text-[#A1AAB5]" />
              </div>
              <input
                type="text"
                className="block w-full pl-9 pr-3 py-2 rounded-lg text-sm placeholder-[#94A3B8] dark:placeholder-[#7C8591] text-[#1C2024] dark:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#991B1B]/25 focus:border-[#991B1B] transition-colors"
                style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
                placeholder={searchPlaceholder}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          ) : (
            <div />
          )}

          {customToolbar && (
            <div className="flex flex-wrap items-center gap-2">
              {customToolbar}
            </div>
          )}
        </div>
      )}

      <div className="overflow-x-auto w-full">
        <table className="min-w-full divide-y divide-[#E2E8F0] dark:divide-[#343A40]">
          <thead
            className="border-b-2 border-[#991B1B]"
            style={{ backgroundColor: 'var(--table-header-bg)' }}
          >
            <tr>
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  scope="col"
                  className={`px-4 sm:px-5 py-3 text-left text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.05em] text-white whitespace-nowrap ${
                    col.sortable !== false && col.accessor
                      ? 'cursor-pointer transition-colors hover:bg-white/10'
                      : ''
                  }`}
                  onClick={() => col.sortable !== false && handleSort(col.accessor)}
                >
                  <div className="flex items-center">
                    {col.header}
                    {col.sortable !== false && renderSortIcon(col.accessor)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody
            className="divide-y divide-[#E2E8F0] dark:divide-[#343A40]"
            style={{ backgroundColor: 'var(--card-bg)' }}
          >
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center">
                  <div className="flex justify-center items-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#E2E8F0] border-t-[#991B1B]" />
                  </div>
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-10 text-center">
                  <p className="text-sm text-[#64748B] dark:text-[#A1AAB5]">{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIndex) => (
                <tr
                  key={row.id || rowIndex}
                  className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#252A30]"
                >
                  {columns.map((col, colIndex) => (
                    <td
                      key={colIndex}
                      className="px-4 sm:px-5 py-3 whitespace-nowrap text-sm text-[#1C2024] dark:text-[#E5E7EB]"
                    >
                      {col.cell
                        ? col.cell(row, (safePage - 1) * pageSize + rowIndex)
                        : row[col.accessor]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && totalItems > 0 && (
        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          itemsPerPage={pageSize}
          totalItems={totalItems}
          onItemsPerPageChange={handlePageSizeChange}
        />
      )}
    </div>
  );
};

export default DataTable;
