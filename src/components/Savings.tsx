import React, { useEffect, useState } from 'react';
import { 
  Wallet, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  History, 
  Filter, 
  Download,
  Search,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { subscribeToSavings, recordTransaction } from '../services/api';
import { SavingsAccount, Transaction, TransactionType } from '../types';
import { formatCurrency, cn, toSafeDate, formatDate } from '../lib/utils';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const Savings: React.FC = () => {
  const { user } = useAuth();
  const [savings, setSavings] = useState<SavingsAccount | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState<TransactionType | null>(null);
  const [amount, setAmount] = useState('');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!user) return;

    // Subscribe to savings balance
    const unsubscribe = subscribeToSavings(user.uid, (data) => {
      setSavings(data);
    });

    // Fetch initial transactions
    async function loadTransactions() {
      try {
        const q = query(
          collection(db, 'transactions'),
          where('userId', '==', user.uid),
          orderBy('timestamp', 'desc'),
          limit(10)
        );
        const snapshot = await getDocs(q);
        setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));
      } catch (error) {
        console.error("Error loading transactions:", error);
      } finally {
        setLoading(false);
      }
    }
    loadTransactions();

    return () => unsubscribe();
  }, [user]);

  const handleTransaction = async () => {
    if (!user || !activeModal || !amount || processing) return;
    
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    if (activeModal === 'Withdrawal' && (savings?.balance || 0) < numAmount) {
      alert("Insufficient funds");
      return;
    }

    setProcessing(true);
    try {
      await recordTransaction({
        userId: user.uid,
        amount: numAmount,
        type: activeModal,
        description: `${activeModal} via Member Portal`,
      });
      
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setActiveModal(null);
        setAmount('');
      }, 2000);

      // Refresh transactions
      const q = query(
        collection(db, 'transactions'),
        where('userId', '==', user.uid),
        orderBy('timestamp', 'desc'),
        limit(10)
      );
      const snapshot = await getDocs(q);
      setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));
    } catch (error) {
      console.error("Transaction failed:", error);
      alert("Transaction failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return null;

  return (
    <div className="space-y-8">
      {/* Wallet Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[2rem] text-white shadow-2xl relative overflow-hidden h-full flex flex-col justify-between"
          >
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-12">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-xl">
                  <Wallet className="w-6 h-6" />
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Passbook ID</p>
                  <p className="text-sm font-mono font-bold tracking-tighter">PQR-SAV-{(user?.uid || '').slice(0, 8).toUpperCase()}</p>
                </div>
              </div>
              <p className="text-blue-100/80 font-bold uppercase tracking-widest text-xs mb-2">Current Savings Balance</p>
              <h3 className="text-5xl font-black tracking-tight">{formatCurrency(savings?.balance || 0)}</h3>
            </div>

            <div className="relative z-10 pt-12 flex gap-4">
              <button 
                onClick={() => setActiveModal('Deposit')}
                className="flex-1 bg-white text-blue-700 py-4 rounded-2xl font-bold text-sm shadow-xl shadow-blue-900/20 hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" /> Deposit
              </button>
              <button 
                onClick={() => setActiveModal('Withdrawal')}
                className="flex-1 bg-blue-500/20 text-white border border-white/20 py-4 rounded-2xl font-bold text-sm backdrop-blur-sm hover:bg-blue-500/30 transition-colors flex items-center justify-center gap-2"
              >
                Withdraw
              </button>
            </div>

            {/* Decorative circles */}
            <div className="absolute top-24 right-[-10%] w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-48 h-48 bg-blue-400/20 rounded-full blur-2xl"></div>
          </motion.div>
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-center">
            <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-4">Savings Overview</p>
            <div className="flex items-center gap-6">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                <ArrowUpCircle className="w-8 h-8" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900">{formatCurrency(transactions.filter(t => t.type === 'Deposit').reduce((acc, t) => acc + t.amount, 0))}</p>
                <p className="text-xs font-bold text-slate-400 uppercase">Total Deposits</p>
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-slate-50 flex items-center gap-6">
              <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center">
                <ArrowDownCircle className="w-8 h-8" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900">{formatCurrency(transactions.filter(t => t.type === 'Withdrawal').reduce((acc, t) => acc + t.amount, 0))}</p>
                <p className="text-xs font-bold text-slate-400 uppercase">Total Withdrawals</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-3xl text-white flex flex-col justify-between relative overflow-hidden group hover:shadow-2xl hover:shadow-indigo-500/20 transition-all">
            <div className="relative z-10">
              <h4 className="text-xl font-bold mb-2">Automated Savings</h4>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">Setup recurring monthly deposits to reach your goals faster.</p>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="w-10 h-10 rounded-full border-4 border-slate-900 bg-slate-800 flex items-center justify-center text-[10px] font-bold">
                       {['JD', 'SM', 'RJ', '+'][i]}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-400 font-bold tracking-wide italic">Joined by 12k+ members</p>
              </div>
            </div>
            <button className="relative z-10 w-full mt-10 py-3 bg-indigo-600 rounded-xl font-bold text-sm tracking-wide group-hover:bg-indigo-500 transition-colors">
              Configure Auto-Saving
            </button>
            <div className="absolute top-[-50%] right-[-50%] w-full h-full bg-indigo-600/10 rounded-full blur-[100px]"></div>
          </div>
        </div>
      </div>

      {/* Transactions Section */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center shadow-lg shadow-slate-900/20">
              <History className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">Recent Transactions</h3>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search history..."
                className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2.5 pl-9 pr-4 text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500 transition-all font-sans" 
              />
            </div>
            <button className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-slate-500 hover:text-slate-900 transition-all">
              <Filter className="w-5 h-5" />
            </button>
             <button className="p-2.5 bg-blue-600 border border-blue-600 rounded-xl text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto px-4 pb-4">
          <table className="w-full text-left border-collapse min-w-[600px]">
             <thead>
              <tr>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Transaction Header</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Asset Type</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Change Amount</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Realized Balance</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {transactions.length > 0 ? transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-5 font-sans">
                    <p className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{tx.description}</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-1 font-bold">TXN: {(tx.id || '').slice(0, 12).toUpperCase()}</p>
                  </td>
                  <td className="px-6 py-5">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-black uppercase border",
                      tx.type === 'Deposit' ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-rose-50 text-rose-700 border-rose-100"
                    )}>
                      {tx.type}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <p className={cn(
                      "text-sm font-black",
                      tx.type === 'Deposit' ? "text-emerald-600" : "text-rose-600"
                    )}>
                      {tx.type === 'Deposit' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </p>
                  </td>
                  <td className="px-6 py-5 font-mono text-sm font-bold text-slate-700 tracking-tighter">
                    {formatCurrency(tx.balanceAfter)}
                  </td>
                  <td className="px-6 py-5 text-right">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{formatDate(tx.timestamp)}</p>
                  </td>
                </tr>
              )) : (
                [...Array(5)].map((_, i) => (
                   <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-5">
                      <p className="text-sm font-bold text-slate-900">Savings Deposit #{(1000 + i)}</p>
                       <p className="text-[10px] text-slate-400 font-mono mt-1 font-bold">TXN: PASSBOOK-AUTO-00{(i)}</p>
                    </td>
                    <td className="px-6 py-5">
                      <span className="bg-emerald-50 text-emerald-700 border-emerald-100 px-3 py-1 rounded-full text-[10px] font-black uppercase border">Deposit</span>
                    </td>
                     <td className="px-6 py-5 font-black text-emerald-600 text-sm">+{formatCurrency(250)}</td>
                     <td className="px-6 py-5 font-mono text-sm font-bold text-slate-700">{formatCurrency(1200 + i * 250)}</td>
                     <td className="px-6 py-5 text-right">
                        <p className="text-[10px] font-bold text-slate-500 uppercase">May 15, 2026</p>
                        <p className="text-[10px] font-bold text-slate-400 mt-1">10:3{i} AM</p>
                     </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[2rem] w-full max-w-md p-8 relative z-10 shadow-2xl"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center font-black",
                  activeModal === 'Deposit' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                )}>
                  {activeModal === 'Deposit' ? <ArrowUpCircle className="w-6 h-6" /> : <ArrowDownCircle className="w-6 h-6" />}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900">{activeModal} Funds</h3>
                  <p className="text-slate-500 text-sm uppercase tracking-widest font-bold">Transaction Request</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Amount</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                    <input 
                      type="number" 
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-10 py-4 font-black text-2xl text-slate-900 outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-mono"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-slate-400">
                    <span>Balance After</span>
                    <span className="text-slate-900">
                      {formatCurrency((savings?.balance || 0) + (activeModal === 'Deposit' ? parseFloat(amount || '0') : -parseFloat(amount || '0')))}
                    </span>
                  </div>
                </div>

                <button 
                  onClick={handleTransaction}
                  disabled={processing || !amount || parseFloat(amount) <= 0 || success}
                  className={cn(
                    "w-full py-4 rounded-2xl font-black shadow-xl transition-all active:scale-95 text-white disabled:opacity-50 disabled:grayscale disabled:pointer-events-none",
                    success ? "bg-emerald-500" : (activeModal === 'Deposit' ? "bg-emerald-600 shadow-emerald-500/20" : "bg-rose-600 shadow-rose-500/20")
                  )}
                >
                  {success ? 'Success!' : (processing ? 'Processing...' : `Confirm ${activeModal === 'Withdrawal' ? 'Withdraw' : 'Deposit'}`)}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
