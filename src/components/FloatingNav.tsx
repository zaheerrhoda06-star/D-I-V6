import { motion } from 'motion/react';
import { MessageSquare, List, FileText, BarChart3, Settings } from 'lucide-react';

interface FloatingNavProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

const navItems = [
  { id: 'dispatch', label: 'Dispatch', icon: MessageSquare },
  { id: 'jobList', label: 'Jobs', icon: List },
  { id: 'savedInvoices', label: 'Invoices', icon: FileText },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function FloatingNav({ currentView, onNavigate }: FloatingNavProps) {
  return (
    <motion.nav
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
    >
      <div className="flex items-center gap-1 bg-gray-900/80 backdrop-blur-xl border border-gray-700/50 rounded-2xl px-2 py-2 shadow-2xl shadow-black/40">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <motion.button
              key={item.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate(item.id)}
              className={`relative flex flex-col items-center gap-1 px-4 py-2.5 rounded-xl transition-colors ${
                isActive
                  ? 'text-emerald-400'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute inset-0 bg-emerald-600/20 rounded-xl"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <Icon
                size={22}
                strokeWidth={isActive ? 2.5 : 2}
                className="relative z-10"
              />
              <span className="text-[10px] font-semibold relative z-10">
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.nav>
  );
}
