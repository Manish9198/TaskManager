'use client';

import { useEffect, useRef, useState } from 'react';
import { TaskStatus } from '@/types/task';

interface SearchFilterProps {
  onSearch: (search: string) => void;
  onFilter: (status: TaskStatus | '') => void;
  currentStatus: TaskStatus | '';
  currentSearch: string;
}

export default function SearchFilter({
  onSearch,
  onFilter,
  currentStatus,
  currentSearch,
}: SearchFilterProps) {
  const [searchValue, setSearchValue] = useState(currentSearch);
  // Keep a stable ref to onSearch to avoid stale closure in the debounce effect
  const onSearchRef = useRef(onSearch);
  useEffect(() => { onSearchRef.current = onSearch; }, [onSearch]);

  // Debounce search — depend only on searchValue, call via ref
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchRef.current(searchValue);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchValue]);

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      {/* Search input */}
      <div className="relative flex-1">
        <svg
          className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          placeholder="Search tasks..."
          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
        />
        {searchValue && (
          <button
            onClick={() => setSearchValue('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Status filter */}
      <div className="flex gap-2">
        {(['', 'PENDING', 'COMPLETED'] as const).map((status) => (
          <button
            key={status}
            onClick={() => onFilter(status)}
            className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
              currentStatus === status
                ? status === 'COMPLETED'
                  ? 'bg-green-600 text-white'
                  : status === 'PENDING'
                  ? 'bg-yellow-500 text-white'
                  : 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {status === '' ? 'All' : status === 'PENDING' ? 'Pending' : 'Completed'}
          </button>
        ))}
      </div>
    </div>
  );
}
