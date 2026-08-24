import React from 'react';
import { Calendar, RefreshCw, Download } from 'lucide-react';

export default function DateFilter({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  activeFilter,
  setActiveFilter,
  onResetFilters,
  onExportCSV
}) {
  const quickFilters = [
    { id: 'all', label: 'Semua' },
    { id: 'today', label: 'Hari Ini' },
    { id: 'week', label: '7 Hari Terakhir' },
    { id: 'month', label: 'Bulan Ini' }
  ];

  return (
    <div className="glass-panel p-5 rounded-2xl mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
      {/* Quick Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-gray-400 mr-2">Filter Rentang:</span>
        {quickFilters.map((filter) => (
          <button
            key={filter.id}
            onClick={() => setActiveFilter(filter.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
              activeFilter === filter.id
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/20'
                : 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white border border-white/5'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Date Inputs */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              <Calendar size={16} />
            </span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="glass-input pl-9 pr-4 py-2 rounded-xl text-sm w-40"
              placeholder="Mulai"
            />
          </div>
          <span className="text-gray-500 text-sm">s/d</span>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              <Calendar size={16} />
            </span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="glass-input pl-9 pr-4 py-2 rounded-xl text-sm w-40"
              placeholder="Selesai"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 ml-auto lg:ml-0">
          <button
            onClick={onResetFilters}
            title="Reset Filter"
            className="p-2.5 rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/5 transition-all cursor-pointer"
          >
            <RefreshCw size={18} />
          </button>
          
          <button
            onClick={onExportCSV}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition-all duration-200 cursor-pointer shadow-lg shadow-emerald-500/20"
          >
            <Download size={16} />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
}
