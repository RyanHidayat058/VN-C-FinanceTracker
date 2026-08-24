import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Edit2, CheckCircle2, Circle, FileText, Gift, Award, DollarSign, Calendar, Save } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8181/api';

export default function WishlistNotes({ balance }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form states
  const [isWishlistForm, setIsWishlistForm] = useState(true); // Toggle form between Wishlist & Note
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState(null);

  // Fetch wishlists & notes
  const fetchItems = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/wishlists`);
      setItems(response.data);
    } catch (err) {
      console.error(err);
      setError('Gagal memuat catatan & wishlist.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload = {
      name,
      price: isWishlistForm && price ? parseFloat(price) : null,
      notes: notes.trim() || null
    };

    try {
      if (editingId) {
        // Find existing to preserve completion status
        const existing = items.find(item => item.id === editingId);
        await axios.put(`${API_BASE_URL}/wishlists/${editingId}`, {
          ...payload,
          is_completed: existing ? existing.is_completed : false
        });
      } else {
        await axios.post(`${API_BASE_URL}/wishlists`, payload);
      }
      
      // Reset form
      setName('');
      setPrice('');
      setNotes('');
      setEditingId(null);
      fetchItems();
    } catch (err) {
      console.error(err);
      alert('Gagal menyimpan data.');
    }
  };

  const handleToggleComplete = async (item) => {
    try {
      await axios.put(`${API_BASE_URL}/wishlists/${item.id}`, {
        name: item.name,
        price: item.price ? parseFloat(item.price) : null,
        notes: item.notes,
        is_completed: !item.is_completed
      });
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus catatan/wishlist ini?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/wishlists/${id}`);
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setName(item.name);
    setPrice(item.price ? item.price.toString() : '');
    setNotes(item.notes || '');
    setIsWishlistForm(item.price !== null);
    // Scroll form into view
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  // Group items
  const wishlistItems = items.filter(item => item.price !== null);
  const personalNotes = items.filter(item => item.price === null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
      
      {/* Form Panel (1 column) */}
      <div className="lg:col-span-1">
        <div className="glass-panel p-6 rounded-2xl sticky top-24 border border-slate-200/50 dark:border-white/10 shadow-xl">
          <h3 className="font-serif text-lg font-bold text-slate-800 dark:text-white mb-4">
            {editingId ? 'Edit Catatan / Impian' : 'Tambah Baru'}
          </h3>

          {/* Form Toggle Tabs */}
          <div className="grid grid-cols-2 gap-2 mb-5 bg-slate-100 dark:bg-white/5 p-1.5 rounded-xl border border-slate-200 dark:border-white/5">
            <button
              type="button"
              onClick={() => { setIsWishlistForm(true); setPrice(''); }}
              className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                isWishlistForm 
                  ? 'bg-white dark:bg-white/10 text-primary-500 dark:text-white shadow-sm' 
                  : 'text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              <Gift size={14} />
              <span>Wishlist / Impian</span>
            </button>
            <button
              type="button"
              onClick={() => { setIsWishlistForm(false); setPrice(''); }}
              className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                !isWishlistForm 
                  ? 'bg-white dark:bg-white/10 text-primary-500 dark:text-white shadow-sm' 
                  : 'text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              <FileText size={14} />
              <span>Catatan Pribadi</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                {isWishlistForm ? 'Nama Barang / Impian' : 'Judul Catatan'}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isWishlistForm ? 'e.g. Sepeda Motor, Laptop Baru' : 'e.g. Pengingat Tagihan, Rencana Belanja'}
                className="glass-input w-full px-4 py-2.5 rounded-xl text-sm text-slate-800 dark:text-white"
                required
              />
            </div>

            {isWishlistForm && (
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-2">Target Harga (Rupiah)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500 font-semibold text-sm">Rp</span>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0"
                    className="glass-input w-full pl-12 pr-4 py-2.5 rounded-xl text-sm text-slate-800 dark:text-white font-medium"
                    required={isWishlistForm}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-2">Catatan Detail</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tulis rincian atau link di sini..."
                rows="4"
                className="glass-input w-full px-4 py-2.5 rounded-xl text-sm text-slate-800 dark:text-white resize-none"
              />
            </div>

            <div className="flex gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setName('');
                    setPrice('');
                    setNotes('');
                  }}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-white/10 text-slate-600 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer transition-all"
                >
                  Batal
                </button>
              )}
              <button
                type="submit"
                className="flex-grow py-2.5 rounded-xl text-sm font-semibold bg-primary-600 hover:bg-primary-500 text-white flex items-center justify-center gap-1.5 shadow-lg shadow-primary-500/20 cursor-pointer transition-all"
              >
                {editingId ? <Save size={16} /> : <Plus size={16} />}
                <span>{editingId ? 'Simpan' : 'Tambah'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Content Lists (2 columns) */}
      <div className="lg:col-span-2 space-y-8">
        
        {/* Wishlists Section */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-serif text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Gift size={20} className="text-primary-500" />
              <span>Wishlist & Rencana Impian</span>
            </h3>
            <span className="text-xs font-bold bg-primary-500/10 text-primary-600 dark:text-primary-400 px-2.5 py-1 rounded-full border border-primary-500/20">
              {wishlistItems.length} Barang
            </span>
          </div>

          {loading ? (
            <div className="glass-panel p-8 rounded-2xl text-center text-gray-500 text-xs">Memuat data...</div>
          ) : wishlistItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {wishlistItems.map((item) => {
                const isAffordable = balance >= parseFloat(item.price);
                const percent = Math.min(Math.max((balance / parseFloat(item.price)) * 100, 0), 100);

                return (
                  <div 
                    key={item.id} 
                    className={`glass-panel p-5 rounded-2xl border transition-all duration-300 relative overflow-hidden group hover:scale-[1.02] ${
                      item.is_completed 
                        ? 'border-emerald-500/25 bg-emerald-500/[0.02] opacity-75' 
                        : 'border-slate-200/50 dark:border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2 relative z-10">
                      <div className="flex items-start gap-2.5">
                        <button
                          onClick={() => handleToggleComplete(item)}
                          className="mt-0.5 text-slate-400 hover:text-primary-500 transition-all cursor-pointer shrink-0"
                          title={item.is_completed ? 'Tandai Belum Terbeli' : 'Tandai Sudah Terbeli'}
                        >
                          {item.is_completed ? (
                            <CheckCircle2 size={18} className="text-emerald-500" />
                          ) : (
                            <Circle size={18} />
                          )}
                        </button>
                        <div>
                          <h4 className={`text-sm font-bold text-slate-800 dark:text-white ${item.is_completed ? 'line-through text-slate-400 dark:text-gray-500' : ''}`}>
                            {item.name}
                          </h4>
                          <p className="text-xs font-extrabold text-primary-500 dark:text-primary-400 mt-1">
                            {formatCurrency(item.price)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer transition-all"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-400 hover:text-rose-400 cursor-pointer transition-all"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                    {item.notes && (
                      <p className="text-xs text-slate-500 dark:text-gray-400 mb-4 pl-7 relative z-10 italic">
                        "{item.notes}"
                      </p>
                    )}

                    {/* Progress Bar (if not completed yet) */}
                    {!item.is_completed && (
                      <div className="mt-3 pl-7 relative z-10">
                        <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                          <span>Kemajuan Tabungan:</span>
                          <span className={isAffordable ? 'text-emerald-500 font-bold' : 'text-amber-500 font-bold'}>
                            {isAffordable ? 'Terjangkau!' : `${percent.toFixed(0)}%`}
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/5 overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${isAffordable ? 'bg-emerald-500' : 'bg-primary-500'}`}
                            style={{ width: `${percent}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="glass-panel p-8 rounded-2xl text-center text-slate-500 dark:text-gray-500 text-xs">
              Belum ada impian/wishlist terdaftar.
            </div>
          )}
        </div>

        {/* Notes Section */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-serif text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <FileText size={20} className="text-amber-500" />
              <span>Catatan Pribadi & Catatan Pengeluaran</span>
            </h3>
            <span className="text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2.5 py-1 rounded-full border border-amber-500/20">
              {personalNotes.length} Catatan
            </span>
          </div>

          {loading ? (
            <div className="glass-panel p-8 rounded-2xl text-center text-gray-500 text-xs">Memuat data...</div>
          ) : personalNotes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {personalNotes.map((note) => (
                <div 
                  key={note.id} 
                  className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-white/10 hover:scale-[1.02] transition-all duration-300 relative group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        {note.name}
                      </h4>
                      <div className="flex items-center gap-1.5 shrink-0 opacity-100 md:opacity-40 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEdit(note)}
                          className="p-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer transition-all"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={() => handleDelete(note.id)}
                          className="p-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-400 hover:text-rose-400 cursor-pointer transition-all"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                    {note.notes && (
                      <p className="text-xs text-slate-600 dark:text-gray-300 whitespace-pre-wrap pl-3 border-l-2 border-slate-200 dark:border-white/10">
                        {note.notes}
                      </p>
                    )}
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-gray-500 mt-4 pl-3">
                    <div className="flex items-center gap-1">
                      <Calendar size={10} />
                      <span>{new Date(note.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-panel p-8 rounded-2xl text-center text-slate-500 dark:text-gray-500 text-xs">
              Belum ada catatan pribadi terdaftar.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
