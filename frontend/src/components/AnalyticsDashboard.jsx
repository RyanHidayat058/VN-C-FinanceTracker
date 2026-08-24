import React from 'react';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

export default function AnalyticsDashboard({ transactions }) {
  // --- 1. PROCESS DATA FOR TREND CHART (LINE CHART) ---
  // Group transactions by date
  const dailyData = {};
  transactions.forEach((tx) => {
    const date = tx.date;
    if (!dailyData[date]) {
      dailyData[date] = { income: 0, expense: 0 };
    }
    if (tx.type === 'income') {
      dailyData[date].income += parseFloat(tx.amount);
    } else {
      dailyData[date].expense += parseFloat(tx.amount);
    }
  });

  // Sort dates
  const sortedDates = Object.keys(dailyData).sort((a, b) => new Date(a) - new Date(b));

  const lineChartData = {
    labels: sortedDates.map(date => {
      const options = { month: 'short', day: 'numeric' };
      return new Date(date).toLocaleDateString('id-ID', options);
    }),
    datasets: [
      {
        label: 'Pemasukan',
        data: sortedDates.map(date => dailyData[date].income),
        borderColor: '#10b981', // emerald-500
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.3,
        fill: true,
        pointBackgroundColor: '#10b981',
        pointHoverRadius: 7
      },
      {
        label: 'Pengeluaran',
        data: sortedDates.map(date => dailyData[date].expense),
        borderColor: '#f43f5e', // rose-500
        backgroundColor: 'rgba(244, 63, 94, 0.1)',
        tension: 0.3,
        fill: true,
        pointBackgroundColor: '#f43f5e',
        pointHoverRadius: 7
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#e5e7eb',
          font: { family: 'Plus Jakarta Sans', size: 12 }
        }
      },
      tooltip: {
        backgroundColor: '#1f2937',
        titleFont: { family: 'Plus Jakarta Sans', weight: 'bold' },
        bodyFont: { family: 'Plus Jakarta Sans' },
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#9ca3af', font: { family: 'Plus Jakarta Sans', size: 10 } }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { 
          color: '#9ca3af', 
          font: { family: 'Plus Jakarta Sans', size: 10 },
          callback: (value) => {
            if (value >= 1000000) return 'Rp ' + (value / 1000000).toFixed(1) + 'M';
            if (value >= 1000) return 'Rp ' + (value / 1000).toFixed(0) + 'k';
            return 'Rp ' + value;
          }
        }
      }
    }
  };

  // --- 2. PROCESS DATA FOR CATEGORY CHART (DOUGHNUT) ---
  // Sum expenses by category
  const expenseByCategory = {};
  transactions
    .filter(tx => tx.type === 'expense')
    .forEach(tx => {
      const cat = tx.category;
      expenseByCategory[cat] = (expenseByCategory[cat] || 0) + parseFloat(tx.amount);
    });

  const doughnutLabels = Object.keys(expenseByCategory);
  const doughnutValues = Object.values(expenseByCategory);

  const doughnutColors = [
    '#6366f1', // indigo
    '#ec4899', // pink
    '#f59e0b', // amber
    '#3b82f6', // blue
    '#a855f7', // purple
    '#06b6d4', // cyan
    '#f97316', // orange
    '#10b981'  // emerald
  ];

  const doughnutData = {
    labels: doughnutLabels,
    datasets: [
      {
        data: doughnutValues,
        backgroundColor: doughnutColors.slice(0, doughnutLabels.length),
        borderColor: 'rgba(17, 24, 39, 0.8)',
        borderWidth: 2,
        hoverOffset: 4
      }
    ]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#e5e7eb',
          font: { family: 'Plus Jakarta Sans', size: 11 },
          boxWidth: 12
        }
      },
      tooltip: {
        backgroundColor: '#1f2937',
        bodyFont: { family: 'Plus Jakarta Sans' },
        callbacks: {
          label: function (context) {
            const val = context.raw || 0;
            const formatted = new Intl.NumberFormat('id-ID', {
              style: 'currency',
              currency: 'IDR',
              minimumFractionDigits: 0
            }).format(val);
            return ` ${context.label}: ${formatted}`;
          }
        }
      }
    },
    cutout: '70%'
  };

  const totalExpense = doughnutValues.reduce((sum, v) => sum + v, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* Trend Area Chart (Spans 2 columns) */}
      <div className="glass-panel p-6 rounded-2xl lg:col-span-2 shadow-xl border border-white/10 flex flex-col">
        <div className="mb-4">
          <h3 className="font-serif text-lg font-bold text-white">Tren Keuangan</h3>
          <p className="text-xs text-gray-400">Pemasukan vs Pengeluaran dari waktu ke waktu</p>
        </div>
        <div className="h-64 relative w-full flex-grow">
          {sortedDates.length > 0 ? (
            <Line data={lineChartData} options={lineChartOptions} />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-sm">
              Data tidak cukup untuk menampilkan tren
            </div>
          )}
        </div>
      </div>

      {/* Expense Category Doughnut Chart (Spans 1 column) */}
      <div className="glass-panel p-6 rounded-2xl shadow-xl border border-white/10 flex flex-col">
        <div className="mb-4">
          <h3 className="font-serif text-lg font-bold text-white">Distribusi Pengeluaran</h3>
          <p className="text-xs text-gray-400">Alokasi anggaran berdasarkan kategori</p>
        </div>
        <div className="h-64 relative w-full flex-grow flex items-center justify-center">
          {doughnutLabels.length > 0 ? (
            <div className="w-full h-full relative">
              <Doughnut data={doughnutData} options={doughnutOptions} />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pr-[30%]">
                <span className="text-xs text-gray-400">Total Pengeluaran</span>
                <span className="text-sm font-bold text-white truncate max-w-[120px]">
                  {new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0
                  }).format(totalExpense)}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-gray-500 text-sm">
              Belum ada data pengeluaran terdaftar
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
