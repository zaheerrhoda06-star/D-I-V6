import React, { useState } from 'react';
import { Job } from '../types';
import { motion } from 'motion/react';
import { Trash2, ChevronDown, ChevronRight, FileText, CheckCircle, RefreshCw } from 'lucide-react';

interface JobListProps {
  jobs: Job[];
  onGenerateInvoice: (job: Job) => void;
  onViewDetails: (job: Job) => void;
  onEditJob: (job: Job) => void;
  onDeleteJob: (jobId: string) => void;
  onRefresh?: () => void;
}

interface MonthGroup {
  label: string;
  jobs: Job[];
}

const JobList: React.FC<JobListProps> = ({ jobs, onGenerateInvoice, onViewDetails, onEditJob, onDeleteJob, onRefresh }) => {
  const groupJobsByMonth = (jobsList: Job[]): [string, MonthGroup][] => {
    const groups: { [key: string]: MonthGroup } = {};
    
    jobsList.forEach(job => {
      const date = new Date(job.date + 'T00:00:00');
      const monthYear = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!groups[monthKey]) {
        groups[monthKey] = {
          label: monthYear,
          jobs: []
        };
      }
      groups[monthKey].jobs.push(job);
    });

    return Object.entries(groups).sort((a, b) => {
      const [yearA, monthA] = a[0].split('-').map(Number);
      const [yearB, monthB] = b[0].split('-').map(Number);
      return yearB - yearA || monthB - monthA;
    });
  };

  const STORAGE_KEY = 'jobListExpandedMonths';

  const getStoredKeys = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? new Set(JSON.parse(stored)) : null;
    } catch {
      return null;
    }
  };

  const [expandedMonths, setExpandedMonths] = useState<Set<string>>(() => {
    const stored = getStoredKeys();
    if (stored) return stored;

    const keys: string[] = [];
    jobs.forEach(job => {
      const date = new Date(job.date + 'T00:00:00');
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!keys.includes(monthKey)) keys.push(monthKey);
    });
    return new Set(keys);
  });

  const saveExpandedMonths = (keys: Set<string>) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...keys]));
    } catch {
      // ignore
    }
  };

  const toggleMonth = (monthKey: string) => {
    const newExpanded = new Set(expandedMonths);
    if (newExpanded.has(monthKey)) {
      newExpanded.delete(monthKey);
    } else {
      newExpanded.add(monthKey);
    }
    setExpandedMonths(newExpanded);
    saveExpandedMonths(newExpanded);
  };

  const isMonthExpanded = (monthKey: string) => {
    return expandedMonths.has(monthKey);
  };

  const groupedJobs = groupJobsByMonth(jobs);

  const getInvoiceStatusBadge = (job: Job) => {
    if (job.invoiceStatus === 'downloaded' || job.invoiceStatus === 'sent') {
      return (
        <span className="inline-flex items-center gap-1 text-emerald-300 text-xs font-mono bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
          <CheckCircle size={12} />
          {job.invoiceStatus === 'downloaded' ? 'Downloaded' : 'Sent'}
        </span>
      );
    }
    if (job.invoiceGenerated && job.invoiceNumber) {
      return (
        <span className="inline-flex items-center gap-1 text-purple-300 text-xs font-mono bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/20">
          <FileText size={12} />
          Ready
        </span>
      );
    }
    return null;
  };

  if (jobs.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-4"
      >
        <p className="text-center text-gray-400 py-12">No jobs dispatched yet. Go to 'Dispatch Job' to add one.</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-emerald-300">Jobs</h2>
        {onRefresh && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRefresh}
            className="flex items-center gap-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 text-sm py-2 px-4 rounded-xl transition-colors"
          >
            <RefreshCw size={16} />
            Refresh
          </motion.button>
        )}
      </div>
      {groupedJobs.map(([monthKey, group]) => {
        const isExpanded = isMonthExpanded(monthKey);
        
        const monthTotal = group.jobs
          .filter(job => job.price)
          .reduce((sum, job) => sum + (job.price || 0), 0);
        
        return (
          <div key={monthKey} className="bg-gray-800/60 rounded-2xl border border-gray-700/50 overflow-hidden backdrop-blur-sm">
            <button
              onClick={() => toggleMonth(monthKey)}
              className="w-full p-5 flex items-center justify-between hover:bg-gray-700/30 transition-colors"
            >
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: isExpanded ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown size={20} className="text-gray-400" />
                </motion.div>
                <h2 className="text-xl font-bold text-emerald-300">{group.label}</h2>
                <span className="text-gray-500 text-sm">({group.jobs.length} jobs)</span>
              </div>
              {monthTotal > 0 && (
                <div className="text-right">
                  <span className="text-emerald-300 font-bold text-lg">R{monthTotal.toFixed(2)}</span>
                </div>
              )}
            </button>
            
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-4 space-y-3"
              >
                {group.jobs.map((job) => (
                  <div key={job.id} className="bg-gray-700/40 p-5 rounded-2xl border border-gray-700/40 hover:border-gray-600/60 transition-all">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-lg font-bold text-emerald-300">Job OB: {job.obNumber}</h3>
                        {job.invoiceNumber && <p className="text-purple-300 text-xs font-mono mt-1">{job.invoiceNumber}</p>}
                      </div>
                      {getInvoiceStatusBadge(job)}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4 text-sm">
                      <p className="text-gray-300">Customer: <span className="text-white font-medium">{job.customerName}</span></p>
                      <p className="text-gray-300">Pickup: <span className="text-white font-medium">{job.pickupLocation}</span></p>
                      <p className="text-gray-400">Date: {job.date} | Time: {job.timeReceived}</p>
                      {job.price && <p className="text-gray-300">Price: <span className="text-emerald-300 font-medium">R{job.price.toFixed(2)}</span></p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onViewDetails(job)}
                        className="bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 text-sm py-2 px-4 rounded-xl transition-all"
                      >
                        View Details
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onEditJob(job)}
                        className="bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/40 text-amber-300 text-sm py-2 px-4 rounded-xl transition-all"
                      >
                        Edit
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onGenerateInvoice(job)}
                        className={`${
                          job.invoiceStatus === 'downloaded' || job.invoiceStatus === 'sent'
                            ? 'bg-gray-700/40 border border-gray-600/40 text-gray-400 cursor-not-allowed'
                            : 'bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300'
                        } text-sm py-2 px-4 rounded-xl transition-all`}
                        disabled={job.invoiceStatus === 'downloaded' || job.invoiceStatus === 'sent'}
                      >
                        {job.invoiceStatus === 'downloaded' || job.invoiceStatus === 'sent' 
                          ? 'Invoice Generated' 
                          : 'Generate Invoice'
                        }
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onDeleteJob(job.id)}
                        className="bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300 text-sm py-2 px-4 rounded-xl transition-all"
                      >
                        <Trash2 size={16} />
                      </motion.button>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        );
      })}
    </motion.div>
  );
};

export default JobList;
