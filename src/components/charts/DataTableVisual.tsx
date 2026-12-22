import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp, ArrowUpDown } from 'lucide-react';

export interface DataTableColumn {
  id: string;
  label: string;
  isNumeric?: boolean;
}

export interface DataTableVisualProps {
  title?: string;
  subtitle?: string;
  columns?: DataTableColumn[];
  rows: Record<string, any>[];
  pageSize?: number;
  emptyMessage?: string;
}

export const DataTableVisual: React.FC<DataTableVisualProps> = ({
  title,
  subtitle,
  columns,
  rows,
  pageSize = 5,
  emptyMessage = 'No records in dataset'
}) => {
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [page, setPage] = useState<number>(1);

  // Derive columns if not provided
  const derivedColumns: DataTableColumn[] = columns || (rows.length > 0
    ? Object.keys(rows[0]).slice(0, 5).map(k => ({
        id: k,
        label: k.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        isNumeric: typeof rows[0][k] === 'number'
      }))
    : []);

  const filtered = rows.filter(r => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return Object.values(r).some(val => String(val).toLowerCase().includes(term));
  });

  if (sortCol) {
    filtered.sort((a, b) => {
      const vA = a[sortCol];
      const vB = b[sortCol];
      if (typeof vA === 'number' && typeof vB === 'number') {
        return sortAsc ? vA - vB : vB - vA;
      }
      return sortAsc ? String(vA).localeCompare(String(vB)) : String(vB).localeCompare(String(vA));
    });
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (colId: string) => {
    if (sortCol === colId) {
      setSortAsc(!sortAsc);
    } else {
      setSortCol(colId);
      setSortAsc(true);
    }
  };

  return (
    <div className="space-y-3 w-full">
      {(title || subtitle) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            {title && <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">{title}</h4>}
            {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
          </div>

          <div className="relative w-44">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-8 pr-3 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
          </div>
        </div>
      )}

      <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-[10px] uppercase border-b border-slate-200 dark:border-slate-800">
              <tr>
                {derivedColumns.map(col => (
                  <th
                    key={col.id}
                    onClick={() => handleSort(col.id)}
                    className="px-3 py-2 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{col.label}</span>
                      {sortCol === col.id ? (
                        sortAsc ? <ChevronUp className="w-3 h-3 text-sky-600" /> : <ChevronDown className="w-3 h-3 text-sky-600" />
                      ) : (
                        <ArrowUpDown className="w-2.5 h-2.5 text-slate-400 opacity-60" />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={derivedColumns.length} className="px-4 py-8 text-center text-slate-400 font-sans text-xs">
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                paginated.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    {derivedColumns.map(col => {
                      const val = row[col.id];
                      const formatted = typeof val === 'number'
                        ? val.toLocaleString('en-IN')
                        : String(val ?? '—');
                      return (
                        <td key={col.id} className="px-3 py-2 text-slate-800 dark:text-slate-200 truncate max-w-[180px]">
                          {formatted}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="p-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500 bg-slate-50/50 dark:bg-slate-900">
            <span>Showing {(currentPage - 1) * pageSize + 1} to {Math.min(filtered.length, currentPage * pageSize)} of {filtered.length}</span>
            <div className="flex items-center gap-1">
              <button
                disabled={currentPage === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
              >
                Prev
              </button>
              <span>{currentPage} / {totalPages}</span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
