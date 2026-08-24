import React from 'react';
import { Wallet, Sun, Moon, LayoutDashboard, Gift, User, LogOut } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, user, onLogout, isDarkMode, toggleTheme }) {
  
  const getAvatarChar = () => {
    return user?.name ? user.name.slice(0, 2).toUpperCase() : 'RY';
  };

  return (
    <nav className="glass-panel sticky top-0 z-50 px-6 py-3.5 flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200/50 dark:border-white/10 mb-8 rounded-b-2xl gap-4">
      {/* Brand logo */}
      <div className="flex items-center gap-3">
        <div className="bg-primary-600 p-2.5 rounded-xl shadow-lg shadow-primary-500/25 text-white flex items-center justify-center">
          <Wallet size={20} />
        </div>
        <div className="flex items-center gap-3">
          <div>
            <h1 className="font-serif text-xl font-bold tracking-tight text-slate-800 dark:text-white m-0 leading-none">
              VN&C
            </h1>
            <div className="h-[3px] w-8 bg-rose-500 rounded-full mt-1.5"></div>
          </div>
          
          <div className="h-6 w-px bg-slate-300 dark:bg-white/20 hidden sm:block"></div>
          
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 dark:text-gray-500 select-none hidden sm:inline-block">
            Lacak Cerdas, Kelola Bijak
          </span>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-white/5 p-1 rounded-xl border border-slate-200 dark:border-white/5">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
            activeTab === 'dashboard'
              ? 'bg-white dark:bg-white/10 text-primary-500 dark:text-white shadow-sm'
              : 'text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white'
          }`}
        >
          <LayoutDashboard size={14} />
          <span>Dashboard</span>
        </button>
        
        <button
          onClick={() => setActiveTab('wishlist')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
            activeTab === 'wishlist'
              ? 'bg-white dark:bg-white/10 text-primary-500 dark:text-white shadow-sm'
              : 'text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white'
          }`}
        >
          <Gift size={14} />
          <span>Wishlist & Catatan</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
            activeTab === 'profile'
              ? 'bg-white dark:bg-white/10 text-primary-500 dark:text-white shadow-sm'
              : 'text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white'
          }`}
        >
          <User size={14} />
          <span>Profil</span>
        </button>
      </div>

      {/* Theme toggle & User card */}
      <div className="flex items-center justify-between md:justify-start gap-4">
        {/* Light/Dark mode toggle */}
        <button
          onClick={toggleTheme}
          title={isDarkMode ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
          className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 border border-slate-200 dark:border-white/5 text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white transition-all cursor-pointer"
        >
          {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <div className="h-6 w-px bg-slate-200 dark:bg-white/10 hidden md:block"></div>

        {/* User Card */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-[10px] text-slate-500 dark:text-gray-400">Signed in as</p>
            <p className="text-xs font-bold text-slate-800 dark:text-white leading-tight">{user?.name || 'Ryan'}</p>
          </div>
          
          {/* Avatar Image */}
          <div className="w-9 h-9 rounded-full overflow-hidden border border-primary-500 bg-primary-500/10 flex items-center justify-center font-bold text-sm text-primary-500 dark:text-primary-300">
            {user?.avatar ? (
              <img src={user.avatar.startsWith('http') ? user.avatar : `http://localhost:8181${user.avatar}`} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <span>{getAvatarChar()}</span>
            )}
          </div>

          {/* Logout button */}
          <button
            onClick={onLogout}
            title="Keluar"
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-400 hover:text-rose-500 transition-all cursor-pointer"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </nav>
  );
}
