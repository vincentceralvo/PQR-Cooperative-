import React, { useEffect, useState } from 'react';
import { 
  Users, 
  TrendingUp, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight, 
  CreditCard,
  Clock,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
  FileText
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { getDashboardStats, getPersonalStats } from '../services/api';
import { formatCurrency, cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

const MOCK_CHART_DATA = [
  { name: 'Jan', savings: 4000, loans: 2400 },
  { name: 'Feb', savings: 3000, loans: 1398 },
  { name: 'Mar', savings: 2000, loans: 9800 },
  { name: 'Apr', savings: 2780, loans: 3908 },
  { name: 'May', savings: 1890, loans: 4800 },
  { name: 'Jun', savings: 2390, loans: 3800 },
];

export const Dashboard: React.FC<{ onPageChange?: (page: any) => void }> = ({ onPageChange }) => {
  const { profile } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [reviewItem, setReviewItem] = useState<any>(null);

  useEffect(() => {
    async function loadStats() {
      if (!profile) return;
      
      let data;
      if (profile.role === 'Member') {
        data = await getPersonalStats(profile.uid);
      } else {
        data = await getDashboardStats();
      }
      
      setStats(data);
      setLoading(false);
    }
    loadStats();
  }, [profile]);

  if (loading) return null;

  const cards = [
    { 
      label: 'Total Members', 
      value: stats?.totalMembers || 0, 
      icon: Users, 
      color: 'text-blue-600 bg-blue-50',
      trend: '+12%',
      trendStatus: 'Positive',
      page: 'members'
    },
    { 
      label: 'Member Savings', 
      value: formatCurrency(stats?.totalSavings || 0), 
      icon: Wallet, 
      color: 'text-emerald-600 bg-emerald-50',
      trend: 'Stable',
      trendStatus: 'Stable',
      page: 'savings'
    },
    { 
      label: 'Active Loans', 
      value: stats?.totalActiveLoans || 0, 
      icon: TrendingUp, 
      color: 'text-rose-600 bg-rose-50',
      trend: 'High Demand',
      trendStatus: 'Urgent',
      page: 'loans'
    },
    { 
      label: 'Loan Portfolio', 
      value: formatCurrency(stats?.totalLoanValue || 0), 
      icon: CreditCard, 
      color: 'text-indigo-600 bg-indigo-50',
      trend: '+4.2%',
      trendStatus: 'Positive',
      page: 'loans'
    },
  ];

  const personalCards = [
    { 
      label: 'Your Savings', 
      value: formatCurrency(stats?.personalSavings || 0), 
      icon: Wallet, 
      color: 'text-emerald-600 bg-emerald-50',
      trend: 'Safe & Secure',
      trendStatus: 'Positive',
      page: 'savings'
    },
    { 
      label: 'Your Active Loans', 
      value: stats?.activeLoansCount || 0, 
      icon: TrendingUp, 
      color: 'text-rose-600 bg-rose-50',
      trend: 'Next Due: TBA',
      trendStatus: 'Stable',
      page: 'loans'
    },
    { 
      label: 'Current Loan Balance', 
      value: formatCurrency(stats?.totalBalanceDue || 0), 
      icon: CreditCard, 
      color: 'text-indigo-600 bg-indigo-50',
      trend: 'In Good Standing',
      trendStatus: 'Positive',
      page: 'loans'
    },
    { 
      label: 'Recent Dividends', 
      value: formatCurrency(0), 
      icon: TrendingUp, 
      color: 'text-blue-600 bg-blue-50',
      trend: 'Pending Year-End',
      trendStatus: 'Stable'
    },
  ];

  const displayedCards = profile?.role === 'Member' ? personalCards : cards;

  return (
    <div className="space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {displayedCards.map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => card.page && onPageChange?.(card.page)}
            className={cn(
              "bg-white p-6 rounded-2xl shadow-sm border border-slate-100 group transition-all cursor-default",
              card.page && "hover:shadow-md hover:border-blue-100 cursor-pointer"
            )}
          >
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">{card.label}</p>
            <div className="flex items-end justify-between">
              <h4 className="text-3xl font-black text-slate-900 tracking-tighter">{card.value}</h4>
              <span className={cn(
                "text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-wider",
                card.trendStatus === 'Positive' ? "text-emerald-600 bg-emerald-50" : 
                card.trendStatus === 'Urgent' ? "text-rose-600 bg-rose-50" : 
                "text-blue-600 bg-blue-50"
              )}>
                {card.trend}
              </span>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
               <card.icon className={cn("w-5 h-5", card.color.split(' ')[0])} />
               <span className="text-[8px] font-bold text-slate-300 uppercase tracking-widest group-hover:text-slate-400 transition-colors">Last Updated: Just now</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts & Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Financial Trends</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Growth vs Obligations</p>
            </div>
             <div className="flex gap-4">
              <span className="flex items-center gap-2 text-[10px] text-slate-500 font-black uppercase tracking-wider font-mono">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm"></span> Savings
              </span>
              <span className="flex items-center gap-2 text-[10px] text-slate-500 font-black uppercase tracking-wider font-mono">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm"></span> Loans
              </span>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_CHART_DATA}>
                <defs>
                  <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorLoans" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 800 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 800 }} tickFormatter={(val) => `$${val/1000}k`} />
                <Tooltip 
                  formatter={(value: number) => [formatCurrency(value), '']}
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontWeight: 800, fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="savings" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorSavings)" />
                <Area type="monotone" dataKey="loans" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorLoans)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col">
          <div className="p-8 border-b border-slate-50">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Pending Approvals</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Review Queue</p>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[400px]">
            {[
              { label: 'Alice Mitchell', amount: 'Reg: 2 hours ago', icon: 'AM', color: 'bg-blue-100 text-blue-600' },
              { label: 'Robert Kurosawa', amount: 'Loan App #L-9012', icon: 'RK', color: 'bg-indigo-100 text-indigo-600' },
              { label: 'Sandra Chen', amount: 'Reg: 5 hours ago', icon: 'SC', color: 'bg-amber-100 text-amber-600' },
              { label: 'Michael Park', amount: 'Deposit Review', icon: 'MP', color: 'bg-emerald-100 text-emerald-600' },
            ].map((activity, i) => (
              <div key={i} className="p-5 flex items-center justify-between border-b border-slate-50 hover:bg-slate-50/80 transition-colors group">
                <div className="flex items-center gap-4">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm shadow-sm ${activity.color}`}>
                    {activity.icon}
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">{activity.label}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1 italic">{activity.amount}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setReviewItem(activity)}
                  className="px-3.5 py-1.5 bg-emerald-500 text-white text-[9px] font-black rounded-lg uppercase tracking-[0.1em] hover:bg-emerald-600 shadow-md shadow-emerald-500/20 active:scale-95 transition-all"
                >
                  Review
                </button>
              </div>
            ))}
          </div>
          <div className="p-6 bg-slate-50/50 text-center border-t border-slate-50">
            <button 
              onClick={() => onPageChange?.('members')}
              className="text-[11px] font-black text-blue-600 uppercase tracking-widest hover:underline"
            >
              View All Applications (12)
            </button>
          </div>
        </div>
      </div>

      {/* Quick Action Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Register Member', sub: 'Add new cooperative member', icon: Users, color: 'emerald', bg: 'bg-emerald-50', text: 'text-emerald-600', page: 'members' },
          { label: 'Process Loan', sub: 'Approve pending requests', icon: ClipboardList, color: 'blue', bg: 'bg-blue-50', text: 'text-blue-600', page: 'loans' },
          { label: 'Cash Deposit', sub: 'Quick savings entry', icon: Wallet, color: 'indigo', bg: 'bg-indigo-50', text: 'text-indigo-600', page: 'savings' },
          { label: 'System Report', sub: 'Generate daily analytics', icon: FileText, color: 'slate', bg: 'bg-slate-900', text: 'text-white', page: 'reports' },
        ].map((action, i) => (
          <button 
            key={i} 
            onClick={() => onPageChange?.(action.page)}
            className={cn(
              "flex items-center gap-4 p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:border-blue-300 transition-all group text-left",
              action.bg === 'bg-slate-900' && "bg-slate-900 border-slate-800 hover:bg-slate-800"
            )}
          >
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center transition-all group-hover:scale-110",
              action.bg === 'bg-slate-900' ? "bg-white/10 text-white" : `${action.bg} ${action.text} group-hover:bg-blue-600 group-hover:text-white`
            )}>
              <action.icon className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className={cn("text-sm font-black tracking-tight leading-none", action.bg === 'bg-slate-900' ? "text-white" : "text-slate-900")}>
                {action.label}
              </p>
              <p className={cn("text-[9px] font-bold uppercase tracking-wider mt-1 opacity-60", action.bg === 'bg-slate-900' ? "text-blue-200" : "text-slate-400")}>
                {action.sub}
              </p>
            </div>
          </button>
        ))}
      </div>
      <AnimatePresence>
        {reviewItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setReviewItem(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[2rem] w-full max-w-sm p-10 relative z-10 shadow-2xl text-center"
            >
              <div className={cn("w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6", reviewItem.color)}>
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">{reviewItem.label}</h3>
              <p className="text-slate-500 text-sm mb-10 leading-relaxed italic">
                {reviewItem.amount}
              </p>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setReviewItem(null)}
                  className="w-full bg-slate-100 text-slate-600 py-4 rounded-xl font-black active:scale-95 transition-all uppercase tracking-widest text-xs"
                >
                  Decline
                </button>
                <button 
                  onClick={() => setReviewItem(null)}
                  className="w-full bg-emerald-600 text-white py-4 rounded-xl font-black shadow-xl shadow-emerald-500/20 active:scale-95 transition-all uppercase tracking-widest text-xs"
                >
                  Approve
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
