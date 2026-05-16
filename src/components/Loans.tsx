import React, { useState } from 'react';
import { 
  BadgePercent, 
  Calculator, 
  ClipboardList, 
  DollarSign, 
  Calendar,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatCurrency, cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { applyForLoan } from '../services/api';

export const Loans: React.FC = () => {
  const { user, profile, isAdmin } = useAuth();
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isApplicationOpen, setIsApplicationOpen] = useState(false);

  // New State for Modals
  const [activeModal, setActiveModal] = useState<'calculator' | 'apply' | null>(null);
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculator State
  const [calcAmount, setCalcAmount] = useState('10000');
  const [calcTerm, setCalcTerm] = useState('12');
  const rate = 0.05; // 5% annual interest

  // Application State
  const [applyAmount, setApplyAmount] = useState('');
  const [applyTerm, setApplyTerm] = useState('12');
  const [applyPurpose, setApplyPurpose] = useState('');

  // Legacy Calculator State (retained for existing UI if needed, but will likely be phased out)
  const [loanAmount, setLoanAmount] = useState(5000);
  const [loanTerm, setLoanTerm] = useState(12);
  const [loanRate, setLoanRate] = useState(5);

  const calculateMonthly = (principal: number, months: number) => {
    const monthlyRate = rate / 12;
    if (monthlyRate === 0) return principal / months;
    return (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
  };

  const handleApply = async () => {
    if (!user || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await applyForLoan({
        userId: user.uid,
        principal: parseFloat(applyAmount),
        termMonths: parseInt(applyTerm),
        interestRate: rate * 100, // 5%
        purpose: applyPurpose,
      });
      setStep(3);
      setTimeout(() => {
        setActiveModal(null);
        setStep(1);
        setApplyAmount('');
        setApplyPurpose('');
      }, 3000);
    } catch (error) {
      console.error("Loan application failed:", error);
      alert("Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const monthlyRate = (loanRate / 100) / 12;
  const monthlyPayment = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, loanTerm)) / (Math.pow(1 + monthlyRate, loanTerm) - 1);
  const totalInterest = (monthlyPayment * loanTerm) - loanAmount;

  return (
    <div className="space-y-8">
      {/* Top Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <button 
          onClick={() => { setActiveModal('apply'); setStep(1); }}
          className="bg-blue-600 p-8 rounded-3xl text-left text-white shadow-xl shadow-blue-200 transition-transform hover:scale-[1.02] flex items-center justify-between"
        >
          <div>
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
              <ClipboardList className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">Apply for Loan</h3>
            <p className="text-blue-100 text-sm mt-1">Get immediate processing and fast approvals.</p>
          </div>
          <Plus className="w-8 h-8 opacity-40" />
        </button>

        <button 
          onClick={() => setActiveModal('calculator')}
          className="bg-white p-8 rounded-3xl text-left border border-slate-100 shadow-sm transition-transform hover:scale-[1.02] flex items-center justify-between group"
        >
          <div>
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <Calculator className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Loan Calculator</h3>
            <p className="text-slate-500 text-sm mt-1">Calculate installments and interest rates instantly.</p>
          </div>
        </button>

        <div className="bg-emerald-600 p-8 rounded-3xl text-left text-white shadow-xl shadow-emerald-200 hidden lg:block">
           <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
            <BadgePercent className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold">Coop Rates</h3>
          <p className="text-emerald-100 text-sm mt-1">Our interest rates are currently as low as 3.5% APR.</p>
        </div>
      </div>

      {/* Calculator Section */}
      <AnimatePresence>
        {isCalculatorOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-900 rounded-3xl p-8 text-white overflow-hidden"
          >
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-bold flex items-center gap-3">
                <Calculator className="text-blue-400 w-8 h-8" />
                Repayment Calculator
              </h3>
              <button onClick={() => setIsCalculatorOpen(false)} className="text-slate-400 hover:text-white p-2">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="space-y-8">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-slate-400 font-bold uppercase tracking-widest text-xs">Loan Amount</label>
                    <span className="text-blue-400 font-mono text-xl font-bold">{formatCurrency(loanAmount)}</span>
                  </div>
                  <input 
                    type="range" min="1000" max="100000" step="1000"
                    value={loanAmount} onChange={(e) => setLoanAmount(Number(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-slate-400 font-bold uppercase tracking-widest text-xs">Term (Months)</label>
                      <span className="text-blue-400 font-mono text-xl font-bold">{loanTerm}</span>
                    </div>
                    <input 
                      type="range" min="6" max="60" step="6"
                      value={loanTerm} onChange={(e) => setLoanTerm(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-slate-400 font-bold uppercase tracking-widest text-xs">Interest Rate</label>
                      <span className="text-blue-400 font-mono text-xl font-bold">{loanRate}%</span>
                    </div>
                    <input 
                      type="range" min="1" max="20" step="0.5"
                      value={loanRate} onChange={(e) => setLoanRate(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>
                </div>
              </div>
              <div className="bg-slate-800/50 p-8 rounded-2xl flex flex-col justify-center space-y-6">
                <div>
                  <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-1">Estimated Monthly Payment</p>
                  <h4 className="text-5xl font-black text-white">{formatCurrency(monthlyPayment)}</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-800 rounded-xl">
                    <p className="text-slate-500 text-[10px] font-bold uppercase mb-1">Total Interest</p>
                    <p className="text-lg font-bold text-rose-400">{formatCurrency(totalInterest)}</p>
                  </div>
                  <div className="p-4 bg-slate-800 rounded-xl">
                    <p className="text-slate-500 text-[10px] font-bold uppercase mb-1">Total Payable</p>
                    <p className="text-lg font-bold text-emerald-400">{formatCurrency(loanAmount + totalInterest)}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Loans Table */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
          <h3 className="text-xl font-black text-slate-900 tracking-tight">Loan Portfolio</h3>
          <button className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] hover:bg-blue-50 px-4 py-2 rounded-lg transition-colors">Export Ledger</button>
        </div>
        <div className="overflow-x-auto px-4 pb-4">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Loan Identifier</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Principal Amount</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Maturity Date</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Outstanding Debt</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Approval State</th>
                <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {[
                { id: '#LN-9872', amount: 15000, due: 'Oct 24, 2026', balance: 8400, status: 'Approved' },
                { id: '#LN-9844', amount: 5000, due: 'Nov 12, 2026', balance: 5000, status: 'Pending' },
                { id: '#LN-9730', amount: 2500, due: 'Dec 05, 2026', balance: 0, status: 'Paid' },
              ].map((loan, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-6"><p className="text-sm font-black text-slate-900 font-mono tracking-tighter">{loan.id}</p></td>
                  <td className="px-6 py-6"><p className="text-sm text-slate-600 font-black">{formatCurrency(loan.amount)}</p></td>
                  <td className="px-6 py-6 text-xs font-bold text-slate-500 uppercase tracking-tight">{loan.due}</td>
                  <td className="px-6 py-6">
                    <div className="w-full bg-slate-100 rounded-full h-1.5 mb-2 max-w-[140px]">
                      <div 
                        className="bg-blue-600 h-1.5 rounded-full shadow-sm" 
                        style={{ width: `${(1 - loan.balance/loan.amount) * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-xs font-black text-slate-900 tracking-tighter">{formatCurrency(loan.balance)}</p>
                  </td>
                  <td className="px-6 py-6">
                    <span className={cn(
                      "inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border",
                      loan.status === 'Approved' ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                      loan.status === 'Pending' ? "bg-amber-50 text-amber-700 border-amber-100" :
                      "bg-blue-50 text-blue-700 border-blue-100"
                    )}>
                      {loan.status}
                    </span>
                  </td>
                   <td className="px-6 py-6 text-right">
                    <button className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 active:scale-95">Statement</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {activeModal === 'calculator' && (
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
              className="bg-white rounded-[2.5rem] w-full max-w-md p-10 relative z-10 shadow-2xl"
            >
              <h3 className="text-2xl font-black text-slate-900 mb-2">Loan Calculator</h3>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-8">Estimate Monthly Payments</p>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Principal Amount ($)</label>
                  <input 
                    type="range" min="1000" max="50000" step="500"
                    value={calcAmount}
                    onChange={(e) => setCalcAmount(e.target.value)}
                    className="w-full accent-blue-600 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer mb-2"
                  />
                  <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <span className="text-2xl font-black text-slate-900">${parseInt(calcAmount).toLocaleString()}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Input Amount</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Term (Months)</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['6', '12', '24'].map(t => (
                      <button 
                        key={t}
                        onClick={() => setCalcTerm(t)}
                        className={cn(
                          "py-3 rounded-xl font-bold text-sm border transition-all",
                          calcTerm === t ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20" : "bg-white border-slate-100 text-slate-400 hover:border-slate-300"
                        )}
                      >
                        {t} Months
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-6 bg-slate-900 rounded-3xl text-center shadow-xl shadow-slate-900/20">
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-2">Estimated Monthly Payment</p>
                  <p className="text-4xl font-black text-white">{formatCurrency(calculateMonthly(parseInt(calcAmount), parseInt(calcTerm)))}</p>
                  <p className="text-blue-400 text-[10px] font-bold mt-4 uppercase tracking-widest">Rate: {rate * 100}% p.a (Fixed)</p>
                </div>

                <button 
                  onClick={() => { setActiveModal('apply'); setApplyAmount(calcAmount); setApplyTerm(calcTerm); }}
                  className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black shadow-xl shadow-blue-600/20 active:scale-95 transition-all text-sm uppercase tracking-widest"
                >
                  Proceed to Application
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {activeModal === 'apply' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isSubmitting && setActiveModal(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[2.5rem] w-full max-w-md p-10 relative z-10 shadow-2xl"
            >
              {step === 1 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                      <ClipboardList className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 mb-2">Apply for a Loan</h3>
                    <p className="text-slate-400 text-sm">Please provide your funding details.</p>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Loan Amount ($)</label>
                      <input 
                        type="number" 
                        value={applyAmount}
                        onChange={(e) => setApplyAmount(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-4 font-black text-xl text-slate-900 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                        placeholder="e.g. 5000"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Repayment Term</label>
                      <select 
                        value={applyTerm}
                        onChange={(e) => setApplyTerm(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-4 font-bold text-slate-700 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all appearance-none"
                      >
                        <option value="6">6 Months</option>
                        <option value="12">12 Months</option>
                        <option value="24">24 Months</option>
                        <option value="36">36 Months</option>
                      </select>
                    </div>
                    <button 
                      onClick={() => setStep(2)}
                      disabled={!applyAmount || parseFloat(applyAmount) <= 0}
                      className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black shadow-xl active:scale-95 transition-all disabled:opacity-50"
                    >
                      Continue
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                  <div className="flex items-center gap-4">
                    <button onClick={() => setStep(1)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                      <ChevronRight className="w-5 h-5 rotate-180" />
                    </button>
                    <h3 className="text-xl font-black text-slate-900">Purpose of Loan</h3>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <textarea 
                        value={applyPurpose}
                        onChange={(e) => setApplyPurpose(e.target.value)}
                        rows={4}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-4 font-bold text-slate-700 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all resize-none"
                        placeholder="Describe why you need this loan (e.g. Business expansion, Education)..."
                      />
                    </div>
                    
                    <div className="p-5 bg-blue-50 rounded-2xl border border-blue-100">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Monthly Payment</span>
                        <span className="text-sm font-black text-blue-600">{formatCurrency(calculateMonthly(parseFloat(applyAmount), parseInt(applyTerm)))}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Interest Rate</span>
                        <span className="text-sm font-black text-slate-900">{rate * 100}% p.a</span>
                      </div>
                    </div>

                    <button 
                      onClick={handleApply}
                      disabled={isSubmitting || !applyPurpose}
                      className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black shadow-xl shadow-blue-500/20 active:scale-95 transition-all text-sm uppercase tracking-widest"
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-10">
                  <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 mb-2">Application Received</h3>
                  <p className="text-slate-500 text-sm italic">"Reviewing your request with precision."</p>
                  <p className="text-slate-400 text-xs mt-8">Your dashboard will update once a decision is made.</p>
                </motion.div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
