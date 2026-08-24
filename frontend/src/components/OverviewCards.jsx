import React from 'react';
import { DollarSign, TrendingUp, TrendingDown, Percent } from 'lucide-react';

export default function OverviewCards({ totalIncome, totalExpense }) {
  const balance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

  // Format currency helper (IDR format or generic USD, let's use IDR since the user is Indonesian)
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      {/* Total Balance Card */}
      <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/10 rounded-full blur-2xl group-hover:bg-primary-500/20 transition-all"></div>
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">Saldo Total</p>
            <h3 className={`text-2xl font-bold mt-1 tracking-tight ${balance >= 0 ? 'text-slate-800 dark:text-white' : 'text-rose-650 dark:text-rose-400'}`}>
              {formatCurrency(balance)}
            </h3>
          </div>
          <div className="bg-primary-500/10 text-primary-500 dark:text-primary-400 p-3 rounded-xl border border-primary-500/20">
            <DollarSign size={20} />
          </div>
        </div>
        <div className="text-xs text-slate-500 dark:text-gray-400 flex items-center gap-1">
          <span>Tersedia untuk dibelanjakan</span>
        </div>
      </div>

      {/* Total Income Card */}
      <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all"></div>
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">Total Pemasukan</p>
            <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tracking-tight">
              {formatCurrency(totalIncome)}
            </h3>
          </div>
          <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 p-3 rounded-xl border border-emerald-500/20">
            <TrendingUp size={20} />
          </div>
        </div>
        <div className="text-xs text-emerald-600 dark:text-emerald-550 flex items-center gap-1">
          <span>+ Uang masuk terdaftar</span>
        </div>
      </div>

      {/* Total Expense Card */}
      <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-2xl group-hover:bg-rose-500/20 transition-all"></div>
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">Total Pengeluaran</p>
            <h3 className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1 tracking-tight">
              {formatCurrency(totalExpense)}
            </h3>
          </div>
          <div className="bg-rose-500/10 text-rose-600 dark:text-rose-400 p-3 rounded-xl border border-rose-500/20">
            <TrendingDown size={20} />
          </div>
        </div>
        <div className="text-xs text-rose-650 dark:text-rose-400 flex items-center gap-1">
          <span>- Uang keluar terdaftar</span>
        </div>
      </div>

      {/* Savings Rate Card */}
      <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all"></div>
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">Rasio Tabungan</p>
            <h3 className={`text-2xl font-bold mt-1 tracking-tight ${savingsRate >= 0 ? 'text-amber-600 dark:text-amber-400' : 'text-rose-650 dark:text-rose-400'}`}>
              {savingsRate.toFixed(1)}%
            </h3>
          </div>
          <div className="bg-amber-500/10 text-amber-600 dark:text-amber-400 p-3 rounded-xl border border-amber-500/20">
            <Percent size={20} />
          </div>
        </div>
        <div className="text-xs text-slate-500 dark:text-gray-400">
          {savingsRate > 20 ? (
            <span className="text-emerald-600 dark:text-emerald-450 font-semibold">Sangat sehat (&gt;20%)</span>
          ) : savingsRate > 0 ? (
            <span className="text-amber-600 dark:text-amber-400 font-semibold">Cukup sehat</span>
          ) : (
            <span className="text-rose-650 dark:text-rose-400 font-semibold">Defisit anggaran</span>
          )}
        </div>
      </div>
    </div>
  );
}
