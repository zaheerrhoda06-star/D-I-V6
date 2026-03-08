import { useState, useMemo } from 'react';
import { Job } from '../types';
import { motion } from 'motion/react';

interface ReportsProps {
  jobs: Job[];
}

export default function Reports({ jobs }: ReportsProps) {
  const [timeframe, setTimeframe] = useState<'6months' | '12months' | 'all'>('12months');

  const monthlyStats = useMemo(() => {
    const now = new Date();
    const months: { [key: string]: { jobs: number; revenue: number } } = {};

    let numMonths = 12;
    if (timeframe === '6months') numMonths = 6;
    if (timeframe === 'all') numMonths = 24;

    for (let i = 0; i < numMonths; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months[key] = { jobs: 0, revenue: 0 };
    }

    jobs.forEach(job => {
      const jobDate = new Date(job.date + 'T00:00:00');
      const monthKey = `${jobDate.getFullYear()}-${String(jobDate.getMonth() + 1).padStart(2, '0')}`;
      if (months[monthKey]) {
        months[monthKey].jobs += 1;
        months[monthKey].revenue += job.price || 0;
      } else if (timeframe === 'all') {
        if (!months[monthKey]) months[monthKey] = { jobs: 0, revenue: 0 };
        months[monthKey].jobs += 1;
        months[monthKey].revenue += job.price || 0;
      }
    });

    return Object.entries(months)
      .map(([month, data]) => ({ month, jobs: data.jobs, revenue: data.revenue }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }, [jobs, timeframe]);

  const totalJobs = monthlyStats.reduce((sum, m) => sum + m.jobs, 0);
  const totalRevenue = monthlyStats.reduce((sum, m) => sum + m.revenue, 0);
  const avgRevenuePerJob = totalJobs > 0 ? totalRevenue / totalJobs : 0;

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const maxRevenue = Math.max(...monthlyStats.map(m => m.revenue), 1);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="space-y-8">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h2 className="text-3xl font-bold text-emerald-400">Monthly Reports</h2>
        <select value={timeframe} onChange={(e) => setTimeframe(e.target.value as any)} className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500">
          <option value="6months">Last 6 Months</option>
          <option value="12months">Last 12 Months</option>
          <option value="all">All Time</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-700/50 p-6 rounded-xl border border-gray-600">
          <p className="text-gray-400 text-sm mb-1">Total Jobs</p>
          <p className="text-3xl font-bold text-white">{totalJobs}</p>
        </div>
        <div className="bg-gray-700/50 p-6 rounded-xl border border-gray-600">
          <p className="text-gray-400 text-sm mb-1">Total Revenue</p>
          <p className="text-3xl font-bold text-emerald-400">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="bg-gray-700/50 p-6 rounded-xl border border-gray-600">
          <p className="text-gray-400 text-sm mb-1">Avg. Revenue/Job</p>
          <p className="text-3xl font-bold text-blue-400">{formatCurrency(avgRevenuePerJob)}</p>
        </div>
      </div>

      <div className="bg-gray-700/30 p-6 rounded-xl border border-gray-600">
        <h3 className="text-xl font-semibold text-white mb-4">Monthly Revenue Graph</h3>
        <div className="space-y-4">
          {monthlyStats.map((stat) => (
            <div key={stat.month} className="flex items-center gap-4">
              <div className="w-32 text-sm text-gray-300 text-right">{formatMonth(stat.month)}</div>
              <div className="flex-1 bg-gray-700/50 rounded-full h-8 relative overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-1000 ease-out" style={{ width: `${(stat.revenue / maxRevenue) * 100}%` }} />
                <div className="absolute inset-0 flex items-center justify-end pr-3">
                  <span className="text-xs font-semibold text-white">{formatCurrency(stat.revenue)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gray-700/30 rounded-xl border border-gray-600 overflow-hidden">
        <div className="p-4 border-b border-gray-600">
          <h3 className="text-xl font-semibold text-white">Monthly Breakdown</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Month</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase">Jobs</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase">Revenue</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase">Avg. per Job</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-600">
              {monthlyStats.map((stat, idx) => (
                <motion.tr key={stat.month} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: idx * 0.05 }} className="hover:bg-gray-700/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{formatMonth(stat.month)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 text-right">{stat.jobs}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-400 text-right font-semibold">{formatCurrency(stat.revenue)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-400 text-right">{stat.jobs > 0 ? formatCurrency(stat.revenue / stat.jobs) : formatCurrency(0)}</td>
                </motion.tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-800 border-t border-gray-600">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-white">Total</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-emerald-400 text-right">{totalJobs}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-emerald-400 text-right">{formatCurrency(totalRevenue)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 text-right">{formatCurrency(avgRevenuePerJob)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
