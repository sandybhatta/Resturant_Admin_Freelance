import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpDown, Search, Filter } from 'lucide-react';
import GlassCard from './GlassCard';
import Input from './Input';
import Button from './Button';
import { cn } from '../../utils/cn';

const DataTable = ({ 
  columns, 
  data, 
  isLoading, 
  onSearch, 
  searchPlaceholder = "Search...",
  actions,
  pagination = true
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState(null);

  // Sorting
  const sortedData = React.useMemo(() => {
    let sortableItems = [...data];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [data, sortConfig]);

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = pagination ? sortedData.slice(indexOfFirstItem, indexOfLastItem) : sortedData;
  const totalPages = Math.ceil(data.length / itemsPerPage);

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  if (isLoading) {
    return (
      <GlassCard className="animate-pulse space-y-4">
        <div className="h-10 bg-white/5 rounded w-full"></div>
        <div className="h-64 bg-white/5 rounded w-full"></div>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="p-0 overflow-hidden">
      {/* Header Actions */}
      <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row gap-4 justify-between items-center">
        {onSearch && (
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input 
              type="text" 
              placeholder={searchPlaceholder} 
              className="w-full pl-10 pr-4 py-2 bg-dark-bg/50 border border-white/10 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/50"
              onChange={(e) => onSearch(e.target.value)}
            />
          </div>
        )}
        <div className="flex gap-2">
            {actions}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 bg-white/5">
              {columns.map((col) => (
                <th 
                  key={col.key} 
                  className="p-4 text-xs font-semibold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors whitespace-nowrap"
                  onClick={() => col.sortable && requestSort(col.key)}
                >
                  <div className="flex items-center gap-2">
                    {col.header}
                    {col.sortable && <ArrowUpDown className="w-3 h-3" />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {currentItems.length > 0 ? (
              currentItems.map((item, index) => (
                <tr key={item.id || index} className="hover:bg-white/5 transition-colors">
                  {columns.map((col) => (
                    <td key={`${item.id}-${col.key}`} className="p-4 text-sm text-gray-300 whitespace-nowrap">
                      {col.render ? col.render(item) : item[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
                <tr>
                    <td colSpan={columns.length} className="p-8 text-center text-gray-500">
                        No data found
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && totalPages > 1 && (
        <div className="p-4 border-t border-white/5 flex items-center justify-between">
          <span className="text-xs text-gray-500">
            Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, data.length)} of {data.length} entries
          </span>
          <div className="flex items-center gap-2">
            <Button 
              variant="secondary" 
              size="icon" 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              className="w-8 h-8 p-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm text-white px-2">Page {currentPage} of {totalPages}</span>
            <Button 
              variant="secondary" 
              size="icon" 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              className="w-8 h-8 p-0"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </GlassCard>
  );
};

export default DataTable;
