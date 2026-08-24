import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, RefreshCw, AlertCircle } from 'lucide-react';
import Navbar from './components/Navbar';
import OverviewCards from './components/OverviewCards';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import DateFilter from './components/DateFilter';
import TransactionTable from './components/TransactionTable';
import TransactionForm from './components/TransactionForm';
import AuthScreens from './components/AuthScreens';
import WishlistNotes from './components/WishlistNotes';
import ProfileSettings from './components/ProfileSettings';

const API_BASE_URL = 'http://localhost:8181/api';

export default function App() {
  // Auth State
  const [token, setToken] = useState(() => localStorage.getItem('access_token'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  // Tab State: 'dashboard', 'wishlist', 'profile'
  const [activeTab, setActiveTab] = useState('dashboard');

  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'light' ? false : true; // Default to dark mode
  });

  // Dashboard Data State
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Filters State
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  // Modal State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  // Financial aggregates
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);

  // Axios Authorization Header Interceptor
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Sync Dark Mode class
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(prev => !prev);

  // Verify auth on mount
  useEffect(() => {
    const verifyAuth = async () => {
      if (!token) return;
      try {
        const response = await axios.get(`${API_BASE_URL}/user`);
        setUser(response.data);
        localStorage.setItem('user', JSON.stringify(response.data));
      } catch (err) {
        console.error('Invalid token, logging out:', err);
        handleLogout();
      }
    };
    verifyAuth();
  }, [token]);

  // Fetch transactions from API
  const fetchTransactions = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;

      const response = await axios.get(`${API_BASE_URL}/transactions`, { params });
      const data = response.data;
      setTransactions(data);

      // Calculate totals
      let incomeSum = 0;
      let expenseSum = 0;
      data.forEach(tx => {
        const amt = parseFloat(tx.amount);
        if (tx.type === 'income') {
          incomeSum += amt;
        } else {
          expenseSum += amt;
        }
      });
      setTotalIncome(incomeSum);
      setTotalExpense(expenseSum);
    } catch (err) {
      console.error('Error fetching transactions:', err);
      setError('Gagal memuat data transaksi. Pastikan server backend Laravel Anda berjalan.');
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch transactions when dates change or user logs in
  useEffect(() => {
    if (token && activeTab === 'dashboard') {
      fetchTransactions();
    }
  }, [startDate, endDate, token, activeTab]);

  // Handle Quick Filter click
  useEffect(() => {
    const today = new Date();
    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    switch (activeFilter) {
      case 'today':
        const todayStr = formatDate(today);
        setStartDate(todayStr);
        setEndDate(todayStr);
        break;
      case 'week':
        const lastWeek = new Date();
        lastWeek.setDate(today.getDate() - 7);
        setStartDate(formatDate(lastWeek));
        setEndDate(formatDate(today));
        break;
      case 'month':
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        setStartDate(formatDate(firstDay));
        setEndDate(formatDate(today));
        break;
      case 'all':
      default:
        setStartDate('');
        setEndDate('');
        break;
    }
  }, [activeFilter]);

  // Auth Handlers
  const handleAuthSuccess = (accessToken, userProfile) => {
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('user', JSON.stringify(userProfile));
    setToken(accessToken);
    setUser(userProfile);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setTransactions([]);
    setTotalIncome(0);
    setTotalExpense(0);
  };

  const handleUserUpdate = (updatedProfile) => {
    setUser(updatedProfile);
    localStorage.setItem('user', JSON.stringify(updatedProfile));
  };

  // Create or Update Transaction
  const handleFormSubmit = async (formData) => {
    try {
      if (editingTransaction) {
        await axios.put(`${API_BASE_URL}/transactions/${editingTransaction.id}`, formData);
      } else {
        await axios.post(`${API_BASE_URL}/transactions`, formData);
      }
      setIsFormOpen(false);
      setEditingTransaction(null);
      fetchTransactions();
    } catch (err) {
      console.error('Error saving transaction:', err);
      alert('Gagal menyimpan transaksi. Harap periksa kembali isian Anda.');
    }
  };

  // Delete Transaction
  const handleDeleteTransaction = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/transactions/${id}`);
      fetchTransactions();
    } catch (err) {
      console.error('Error deleting transaction:', err);
      alert('Gagal menghapus transaksi.');
    }
  };

  // Open form for adding
  const handleAddClick = () => {
    setEditingTransaction(null);
    setIsFormOpen(true);
  };

  // Open form for editing
  const handleEditClick = (transaction) => {
    setEditingTransaction(transaction);
    setIsFormOpen(true);
  };

  // Reset all filters
  const handleResetFilters = () => {
    setActiveFilter('all');
    setStartDate('');
    setEndDate('');
  };

  // Export to CSV trigger
  const handleExportCSV = () => {
    // Append token query param for browser download auth authorization
    let url = `${API_BASE_URL}/transactions/export?token=${token}`;
    if (startDate) url += `&start_date=${startDate}`;
    if (endDate) url += `&end_date=${endDate}`;
    window.location.href = url;
  };

  // Render Login page if not authenticated
  if (!token) {
    return <AuthScreens onAuthSuccess={handleAuthSuccess} />;
  }

  const userBalance = totalIncome - totalExpense;

  return (
    <div className="min-h-screen pb-16 bg-[#f8fafc] text-[#334155] dark:bg-[#0b0f19] dark:text-gray-200 transition-colors duration-300">
      {/* Navbar */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* --- VIEW: DASHBOARD --- */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Top Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
              <div>
                <h2 className="font-serif text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight leading-tight m-0">
                  Analisis Keuangan
                </h2>
                <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
                  Pantau pemasukan, pengeluaran, dan alokasi dana secara real-time
                </p>
              </div>
              
              <button
                onClick={handleAddClick}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm cursor-pointer shadow-lg shadow-primary-500/25 transition-all duration-200 hover:-translate-y-0.5"
              >
                <Plus size={18} />
                <span>Catat Transaksi</span>
              </button>
            </div>

            {/* Error Notification */}
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 flex items-start gap-3 animate-fade-in">
                <AlertCircle className="shrink-0 mt-0.5" size={18} />
                <div>
                  <h4 className="font-bold text-sm">Terjadi Kesalahan</h4>
                  <p className="text-xs mt-0.5">{error}</p>
                </div>
                <button
                  onClick={fetchTransactions}
                  className="ml-auto text-xs font-semibold bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 px-3 py-1.5 rounded-lg cursor-pointer transition-all flex items-center gap-1"
                >
                  <RefreshCw size={12} />
                  Coba Lagi
                </button>
              </div>
            )}

            {/* Financial Stat Cards */}
            <OverviewCards totalIncome={totalIncome} totalExpense={totalExpense} />

            {/* Main Analytics Section (Charts) */}
            <AnalyticsDashboard transactions={transactions} />

            {/* Filters Toolbar */}
            <DateFilter
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
              activeFilter={activeFilter}
              setActiveFilter={setActiveFilter}
              onResetFilters={handleResetFilters}
              onExportCSV={handleExportCSV}
            />

            {/* Transactions Table/Ledger */}
            {loading ? (
              <div className="glass-panel p-16 rounded-2xl text-center flex flex-col items-center justify-center gap-3">
                <RefreshCw className="animate-spin text-primary-500" size={32} />
                <p className="text-slate-500 dark:text-gray-400 text-sm">Sedang memuat...</p>
              </div>
            ) : (
              <TransactionTable
                transactions={transactions}
                onEdit={handleEditClick}
                onDelete={handleDeleteTransaction}
              />
            )}
          </div>
        )}

        {/* --- VIEW: WISHLIST & NOTES --- */}
        {activeTab === 'wishlist' && (
          <WishlistNotes balance={userBalance} />
        )}

        {/* --- VIEW: PROFILE SETTINGS --- */}
        {activeTab === 'profile' && (
          <ProfileSettings 
            user={user} 
            token={token} 
            onUserUpdate={handleUserUpdate} 
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Transaction Entry/Edit Dialog Form */}
      <TransactionForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        editingTransaction={editingTransaction}
      />
    </div>
  );
}
