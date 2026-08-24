import React, { useState, useEffect } from 'react';
import { X, Plus, Save } from 'lucide-react';

const CATEGORIES = {
  income: ['Gaji', 'Investasi', 'Sampingan', 'Hadiah', 'Lain-lain'],
  expense: ['Makanan & Minuman', 'Transportasi', 'Belanja', 'Tagihan & Utilitas', 'Hiburan', 'Kesehatan', 'Pendidikan', 'Lain-lain']
};

export default function TransactionForm({ isOpen, onClose, onSubmit, editingTransaction }) {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'expense',
    category: '',
    amount: '',
    description: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingTransaction) {
      setFormData({
        date: editingTransaction.date,
        type: editingTransaction.type,
        category: editingTransaction.category,
        amount: editingTransaction.amount,
        description: editingTransaction.description || ''
      });
    } else {
      setFormData({
        date: new Date().toISOString().split('T')[0],
        type: 'expense',
        category: '',
        amount: '',
        description: ''
      });
    }
    setErrors({});
  }, [editingTransaction, isOpen]);

  // Set default category when type changes
  const handleTypeChange = (type) => {
    setFormData(prev => ({
      ...prev,
      type,
      category: CATEGORIES[type][0] // auto-select first category of that type
    }));
  };

  if (!isOpen) return null;

  const validate = () => {
    const newErrors = {};
    if (!formData.date) newErrors.date = 'Tanggal wajib diisi';
    if (!formData.amount || isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Jumlah harus berupa angka positif';
    }
    if (!formData.category) newErrors.category = 'Kategori wajib diisi';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...formData,
      amount: parseFloat(formData.amount)
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="glass-panel w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-white/10 animate-fade-in">
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-white/10 bg-white/5">
          <h3 className="text-lg font-bold text-white font-serif flex items-center gap-2">
            {editingTransaction ? 'Edit Transaksi' : 'Catat Transaksi Baru'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Type Selection (Tabs) */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Tipe Transaksi</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  formData.type === 'expense'
                    ? 'bg-rose-600 text-white shadow-lg shadow-rose-500/20'
                    : 'bg-white/5 text-gray-400 hover:text-white border border-white/5'
                }`}
              >
                Pengeluaran (Uang Keluar)
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  formData.type === 'income'
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                    : 'bg-white/5 text-gray-400 hover:text-white border border-white/5'
                }`}
              >
                Pemasukan (Uang Masuk)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Date */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Tanggal</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="glass-input w-full px-4 py-2.5 rounded-xl text-sm"
              />
              {errors.date && <p className="text-xs text-rose-400 mt-1">{errors.date}</p>}
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Kategori</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="glass-input w-full px-4 py-2.5 rounded-xl text-sm appearance-none"
              >
                <option value="" disabled className="bg-gray-900">Pilih Kategori</option>
                {CATEGORIES[formData.type].map((cat) => (
                  <option key={cat} value={cat} className="bg-gray-900 text-white">
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && <p className="text-xs text-rose-400 mt-1">{errors.category}</p>}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Jumlah (Rupiah)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-sm">Rp</span>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="0"
                className="glass-input w-full pl-12 pr-4 py-2.5 rounded-xl text-sm font-medium"
              />
            </div>
            {errors.amount && <p className="text-xs text-rose-400 mt-1">{errors.amount}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Deskripsi / Catatan (Opsional)</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Tambahkan catatan detail..."
              rows="3"
              className="glass-input w-full px-4 py-2.5 rounded-xl text-sm resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold border border-white/10 hover:bg-white/5 text-gray-300 hover:text-white cursor-pointer transition-all"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-primary-600 hover:bg-primary-500 text-white flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-primary-500/20 transition-all"
            >
              {editingTransaction ? <Save size={16} /> : <Plus size={16} />}
              <span>{editingTransaction ? 'Simpan Perubahan' : 'Catat Transaksi'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
