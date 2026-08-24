import React, { useState } from 'react';
import { Edit2, Trash2, Search, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';

export default function TransactionTable({ transactions, onEdit, onDelete }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc' or 'desc'
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Search filter
  const filteredTransactions = transactions.filter(t => {
    const term = searchTerm.toLowerCase();
    return (
      (t.description && t.description.toLowerCase().includes(term)) ||
      t.category.toLowerCase().includes(term) ||
      t.amount.toString().includes(term)
    );
  });

  // Sorting
  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];

    if (sortField === 'amount') {
      aVal = parseFloat(aVal);
      bVal = parseFloat(bVal);
    }

    if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sortedTransactions.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedTransactions.slice(indexOfFirstItem, indexOfLastItem);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc'); // default to desc on new fields
    }
    setCurrentPage(1);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('id-ID', options);
  };

  return (
    <div className="glass-panel rounded-2xl overflow-hidden shadow-xl">
      {/* Table Toolbar */}
      <div className="p-5 border-b border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50 dark:bg-white/5">
        <h3 className="font-serif text-lg font-bold text-slate-800 dark:text-white">Riwayat Transaksi</h3>
        
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <Search size={16} />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            placeholder="Cari deskripsi, kategori..."
            className="glass-input pl-9 pr-4 py-2 rounded-xl text-sm w-full"
          />
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/2 text-slate-500 dark:text-gray-400 font-medium">
              <th 
                onClick={() => handleSort('date')}
                className="p-4 cursor-pointer hover:text-slate-800 dark:hover:text-white transition-all select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Tanggal</span>
                  <ArrowUpDown size={14} />
                </div>
              </th>
              <th className="p-4">Kategori</th>
              <th className="p-4">Deskripsi</th>
              <th 
                onClick={() => handleSort('amount')}
                className="p-4 cursor-pointer hover:text-slate-800 dark:hover:text-white transition-all select-none text-right"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Jumlah</span>
                  <ArrowUpDown size={14} />
                </div>
              </th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-white/5">
            {currentItems.length > 0 ? (
              currentItems.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-all group">
                  <td className="p-4 text-slate-700 dark:text-gray-200">{formatDate(tx.date)}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      tx.type === 'income' 
                        ? 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-500 dark:text-rose-400 border-rose-500/20'
                    }`}>
                      {tx.category}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600 dark:text-gray-300 max-w-[200px] truncate" title={tx.description || '-'}>
                    {tx.description || <span className="text-gray-500">-</span>}
                  </td>
                  <td className={`p-4 text-right font-bold ${
                    tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}>
                    {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount)}
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => onEdit(tx)}
                        title="Edit"
                        className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-primary-600/40 border border-white/5 hover:border-primary-500/30 transition-all cursor-pointer"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
                            onDelete(tx.id);
                          }
                        }}
                        title="Hapus"
                        className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-rose-400 hover:bg-rose-600/40 border border-white/5 hover:border-rose-500/30 transition-all cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="p-8 text-center text-gray-500">
                  Tidak ada transaksi ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="p-4 border-t border-white/10 flex items-center justify-between bg-white/2">
          <p className="text-xs text-gray-400">
            Menampilkan <span className="text-white font-semibold">{indexOfFirstItem + 1}</span> s/d{' '}
            <span className="text-white font-semibold">
              {Math.min(indexOfLastItem, sortedTransactions.length)}
            </span>{' '}
            dari <span className="text-white font-semibold">{sortedTransactions.length}</span> transaksi
          </p>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg bg-white/5 text-gray-400 border border-white/5 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-white/5 cursor-pointer disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-xs text-gray-400 px-2 select-none">
              Halaman <span className="text-white font-semibold">{currentPage}</span> dari{' '}
              <span className="text-white font-semibold">{totalPages}</span>
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg bg-white/5 text-gray-400 border border-white/5 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-white/5 cursor-pointer disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
