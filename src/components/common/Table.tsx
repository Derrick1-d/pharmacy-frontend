import { ReactNode, useState, useMemo } from 'react';
import { FiSearch, FiFilter, FiChevronUp, FiChevronDown } from 'react-icons/fi';

interface Column<T> {
  header: string;
  accessor: keyof T | ((row: T) => ReactNode);
  className?: string;
  sortable?: boolean;
  sortKey?: keyof T; // Key to use for sorting when accessor is a function
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
}

type SortConfig<T> = {
  key: keyof T | null;
  direction: 'asc' | 'desc' | null;
};

export default function Table<T extends { id: string | number; name?: string; createdAt?: string | Date }>({
  columns,
  data,
  loading = false,
  emptyMessage = 'No data available',
  searchable = true,
  searchPlaceholder = 'Search...',
}: TableProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig<T>>({ key: null, direction: null });
  const [filterOpen, setFilterOpen] = useState(false);

  // Filtering and Searching
  const filteredData = useMemo(() => {
    if (!searchTerm) return data;

    return data.filter((item) => {
      const searchLower = searchTerm.toLowerCase();
      
      // Search through all string and number fields
      return Object.values(item).some((value) => {
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(searchLower);
      });
    });
  }, [data, searchTerm]);

  // Sorting
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return filteredData;

    const sorted = [...filteredData].sort((a, b) => {
      const aValue = a[sortConfig.key!];
      const bValue = b[sortConfig.key!];

      // Handle different data types
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortConfig.direction === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
      }

      // Handle dates
      if (aValue instanceof Date && bValue instanceof Date) {
        return sortConfig.direction === 'asc'
          ? aValue.getTime() - bValue.getTime()
          : bValue.getTime() - aValue.getTime();
      }

      return 0;
    });

    return sorted;
  }, [filteredData, sortConfig]);

  const handleSort = (column: Column<T>) => {
    if (!column.sortable) return;

    const key = column.sortKey || (typeof column.accessor === 'string' ? column.accessor : null);
    if (!key) return;

    setSortConfig((prev) => {
      if (prev.key === key) {
        if (prev.direction === 'asc') return { key, direction: 'desc' };
        if (prev.direction === 'desc') return { key: null, direction: null };
      }
      return { key, direction: 'asc' };
    });
  };

  const getSortIcon = (column: Column<T>) => {
    if (!column.sortable) return null;

    const key = column.sortKey || (typeof column.accessor === 'string' ? column.accessor : null);
    if (sortConfig.key !== key) {
      return <FiChevronUp className="text-gray-400 opacity-0 group-hover:opacity-50" />;
    }

    return sortConfig.direction === 'asc' ? (
      <FiChevronUp className="text-white" />
    ) : (
      <FiChevronDown className="text-white" />
    );
  };

  // Quick filters
  const handleQuickFilter = (type: 'name-asc' | 'name-desc' | 'date-asc' | 'date-desc') => {
    if (type === 'name-asc') {
      setSortConfig({ key: 'name' as keyof T, direction: 'asc' });
    } else if (type === 'name-desc') {
      setSortConfig({ key: 'name' as keyof T, direction: 'desc' });
    } else if (type === 'date-asc') {
      setSortConfig({ key: 'createdAt' as keyof T, direction: 'asc' });
    } else if (type === 'date-desc') {
      setSortConfig({ key: 'createdAt' as keyof T, direction: 'desc' });
    }
    setFilterOpen(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center ">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-green-500"></div>
        <p className="mt-4 text-sm text-gray-500">Loading data...</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden">
      {/* Search and Filter Bar */}
      {searchable && (
        <div className="bg-white border-b border-gray-200 p-4 flex items-center gap-4">
          {/* Search Input */}
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          {/* Filter Dropdown */}
          <div className="relative">
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <FiFilter className="text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Filter</span>
            </button>

            {filterOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-10">
                <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Sort By</div>
                <button
                  onClick={() => handleQuickFilter('name-asc')}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Name (A → Z)
                </button>
                <button
                  onClick={() => handleQuickFilter('name-desc')}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Name (Z → A)
                </button>
                <div className="border-t border-gray-200 my-2"></div>
                <button
                  onClick={() => handleQuickFilter('date-desc')}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Newest First
                </button>
                <button
                  onClick={() => handleQuickFilter('date-asc')}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Oldest First
                </button>
                <div className="border-t border-gray-200 my-2"></div>
                <button
                  onClick={() => {
                    setSortConfig({ key: null, direction: null });
                    setFilterOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {sortedData.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-lg">
          <svg
            className="h-16 w-16 text-gray-300 mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
          <p className="text-gray-500 text-base font-medium">
            {searchTerm ? `No results found for "${searchTerm}"` : emptyMessage}
          </p>
          <p className="text-gray-400 text-sm mt-1">
            {searchTerm ? 'Try adjusting your search' : 'Get started by adding your first item'}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-b from-gray-900 to-black">
                <tr>
                  {columns.map((column, index) => (
                    <th
                      key={index}
                      onClick={() => handleSort(column)}
                      className={`px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider ${
                        column.sortable ? 'cursor-pointer group hover:bg-green-600/50 transition-colors' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span>{column.header}</span>
                        {column.sortable && getSortIcon(column)}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {sortedData.map((row, rowIndex) => (
                  <tr
                    key={row.id}
                    className={`
                      hover:bg-green-50 transition-all duration-150 ease-in-out
                      ${rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                    `}
                  >
                    {columns.map((column, colIndex) => (
                      <td
                        key={colIndex}
                        className={`px-6 py-4 text-sm text-gray-900 ${column.className || ''}`}
                      >
                        {typeof column.accessor === 'function'
                          ? column.accessor(row)
                          : String(row[column.accessor])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing <span className="font-semibold text-gray-900">{sortedData.length}</span> of{' '}
              <span className="font-semibold text-gray-900">{data.length}</span>{' '}
              {data.length === 1 ? 'entry' : 'entries'}
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-sm text-green-600 hover:text-green-700 font-medium"
              >
                Clear search
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}