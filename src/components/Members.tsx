import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  Plus, 
  MoreVertical, 
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Clock,
  Ban
} from 'lucide-react';
import { getMembers } from '../services/api';
import { UserProfile } from '../types';
import { formatCurrency, cn, toSafeDate, formatDate } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const Members: React.FC = () => {
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('All');

  useEffect(() => {
    async function loadMembers() {
      const data = await getMembers();
      setMembers(data || []);
      setLoading(false);
    }
    loadMembers();
  }, []);

  const filteredMembers = members.filter(m => {
    const matchesSearch = (m.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          m.email.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesFilter = filterStatus === 'All' || m.accountStatus === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Pending': return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'Suspended': return 'bg-rose-50 text-rose-700 border-rose-100';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Active': return ShieldCheck;
      case 'Pending': return Clock;
      case 'Suspended': return Ban;
      default: return ShieldCheck;
    }
  };

  if (loading) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search verified cooperative members..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-slate-900 font-medium focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none shadow-sm transition-all text-sm"
          />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl shadow-inner-sm">
            {['All', 'Active', 'Pending'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={cn(
                  "px-6 py-2.5 text-[11px] font-black uppercase tracking-widest rounded-xl transition-all",
                  filterStatus === status 
                    ? "bg-white text-blue-600 shadow-md ring-1 ring-slate-200" 
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                {status}
              </button>
            ))}
          </div>
          <button className="bg-blue-600 text-white px-6 py-4 rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-500/20 active:scale-95 transition-all flex items-center gap-3 font-black text-xs uppercase tracking-widest">
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Add Member</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Member Profile</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Affiliation Date</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Asset Balance</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Membership Status</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <AnimatePresence>
                {filteredMembers.map((member, i) => (
                  <motion.tr
                    key={member.uid}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="hover:bg-slate-50/50 transition-colors group cursor-pointer"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center font-black text-sm shadow-inner group-hover:scale-110 transition-transform">
                          {member.displayName?.[0] || 'U'}
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition-colors">{member.displayName}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mt-0.5">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-xs font-bold text-slate-600 tracking-tight">{formatDate(member.createdAt)}</p>
                      <p className="text-[9px] text-slate-400 mt-1 uppercase font-black tracking-widest">Enrollment: OK</p>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-base font-black text-slate-900 tracking-tighter">{formatCurrency(0)}</p>
                      <p className="text-[9px] text-emerald-500 uppercase font-black tracking-tighter mt-1 italic">Growth: +0%</p>
                    </td>
                    <td className="px-8 py-6">
                      <span className={cn(
                        "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border",
                        getStatusColor(member.accountStatus)
                      )}>
                        {(() => {
                          const Icon = getStatusIcon(member.accountStatus);
                          return <Icon className="w-3.5 h-3.5 shadow-sm" />;
                        })()}
                        {member.accountStatus}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                          <ExternalLink className="w-5 h-5" />
                        </button>
                        <button className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        
        {filteredMembers.length === 0 && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-slate-300" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">No members found</h4>
            <p className="text-slate-500 max-w-sm mx-auto mt-1">
              Try adjusting your search or filters to find what you're looking for.
            </p>
          </div>
        )}
      </div>

      {/* Pagination Placeholder */}
      <div className="flex items-center justify-between text-sm text-slate-500 px-2 font-medium">
        <p>Showing {filteredMembers.length} of {members.length} members</p>
        <div className="flex items-center gap-2">
          <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-50">Previous</button>
          <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-50">Next</button>
        </div>
      </div>
    </div>
  );
};
