import React from 'react';
import { 
  FileText, 
  Download, 
  Settings as SettingsIcon, 
  User, 
  Bell, 
  Shield, 
  HelpCircle,
  ChevronRight,
  Database,
  Cloud,
  Smartphone,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const Reports: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="bg-slate-900 rounded-[2.5rem] p-12 text-white relative overflow-hidden">
        <div className="relative z-10 max-w-lg">
          <h3 className="text-4xl font-black tracking-tight mb-6 mt-4 leading-tight">Generate Financial Intelligence.</h3>
          <p className="text-slate-400 text-lg leading-relaxed mb-8">Access detailed monthly, quarterly and yearly cooperative growth reports with professional-grade analytics.</p>
          <div className="flex flex-wrap gap-4">
            <button className="bg-blue-600 px-8 py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 flex items-center justify-center gap-2">
              <Download className="w-5 h-5" /> Download Annual Report
            </button>
            <button className="bg-slate-800 px-8 py-4 rounded-2xl font-bold hover:bg-slate-700 transition-all border border-slate-700">
              View Audit Logs
            </button>
          </div>
        </div>
        <div className="absolute right-[-10%] bottom-[-20%] w-[50%] h-[120%] bg-blue-600/10 rounded-full blur-[120px]"></div>
        <FileText className="absolute top-1/2 right-12 -translate-y-1/2 w-48 h-48 text-white/5" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
        {[
          { title: 'Tax Compliance 2026', type: 'SEC/IRS Form 1040', date: 'Exp: Dec 2026', icon: Shield, color: 'text-indigo-500', bg: 'bg-indigo-50' },
          { title: 'Member Savings Audit', type: 'Internal Ledger V2', date: 'Last Sync: 10m ago', icon: Database, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { title: 'Loan Disbursement Analytics', type: 'Risk & Liquidity Report', date: 'Monthly View', icon: Cloud, color: 'text-blue-500', bg: 'bg-blue-50' },
        ].map((item, i) => (
          <div key={i} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm group hover:shadow-xl hover:border-blue-100 transition-all cursor-pointer">
            <div className={`${item.bg} ${item.color} w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-sm`}>
              <item.icon className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors mb-1">{item.title}</h4>
            <p className="text-slate-500 font-medium text-sm mb-6">{item.type}</p>
            <div className="flex items-center justify-between pt-6 border-t border-slate-50">
              <span className="text-xs font-black uppercase text-slate-400 tracking-wider font-mono">{item.date}</span>
              <Download className="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SettingsView: React.FC = () => {
    const { profile } = useAuth();
    const [isEditingProfile, setIsEditingProfile] = React.useState(false);
    const [activeModal, setActiveModal] = React.useState<string | null>(null);
    const [newName, setNewName] = React.useState(profile?.displayName || '');

    const handleSaveProfile = () => {
        // In a real app we'd update the DB. For now we just close the UI
        setIsEditingProfile(false);
    };
    
    return (
        <div className="max-w-4xl space-y-8">
            <div className="flex items-center gap-6 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden">
                <div className="relative z-10 w-24 h-24 rounded-3xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-3xl shadow-inner uppercase overflow-hidden">
                    <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center">
                        {profile?.displayName?.[0] || 'U'}
                    </div>
                </div>
                <div className="relative z-10 flex-1">
                    <h3 className="text-2xl font-black text-slate-900">{profile?.displayName}</h3>
                    <p className="text-slate-500 font-medium">{profile?.email}</p>
                    <div className="mt-3 flex items-center gap-2">
                        <span className="px-3 py-1 bg-blue-50 text-blue-700 text-[10px] font-black uppercase rounded-full border border-blue-100 italic tracking-widest">{profile?.role} Account</span>
                        <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase rounded-full border border-emerald-100 tracking-widest">Verified User</span>
                    </div>
                </div>
                <button 
                  onClick={() => setIsEditingProfile(true)}
                  className="relative z-10 bg-slate-900 text-white px-6 py-3 rounded-xl font-bold text-sm tracking-wide self-start shadow-xl shadow-slate-900/20 active:scale-95 transition-all"
                >
                  Edit Profile
                </button>
                <div className="absolute top-[-50%] right-[-10%] w-64 h-64 bg-slate-50 rounded-full blur-3xl z-0"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <h4 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] mb-2 px-2">Account Control</h4>
                    {[
                        { id: 'pi', icon: User, label: 'Personal Information', sub: 'Manage your bio and identity' },
                        { id: 'sec', icon: Lock, label: 'Password & Security', sub: 'Encryption and biometric settings' },
                        { id: 'notif', icon: Bell, label: 'Notification Settings', sub: 'Control app alerts and reminders' },
                    ].map((item) => (
                        <button 
                          key={item.id} 
                          onClick={() => setActiveModal(item.label)}
                          className="w-full flex items-center justify-between p-6 bg-white rounded-3xl border border-slate-50 hover:bg-slate-50 transition-all text-left font-sans group"
                        >
                            <div className="flex items-center gap-5">
                                <div className="p-3 bg-slate-50 text-slate-400 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                                    <item.icon className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900 leading-tight">{item.label}</p>
                                    <p className="text-xs text-slate-500 mt-1 font-medium italic">{item.sub}</p>
                                </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-900 group-hover:translate-x-1 transition-all" />
                        </button>
                    ))}
                </div>

                <div className="space-y-4">
                    <h4 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] mb-2 px-2">Application Preferences</h4>
                    {[
                        { id: 'mobile', icon: Smartphone, label: 'Mobile Device Access', sub: 'Approved devices for mobile app' },
                        { id: 'cloud', icon: Cloud, label: 'Cloud Synchronisation', sub: 'Real-time database preferences' },
                        { id: 'support', icon: HelpCircle, label: 'Support & Knowledge', sub: 'FAQ and professional assistance' },
                    ].map((item) => (
                         <button 
                           key={item.id} 
                           onClick={() => setActiveModal(item.label)}
                           className="w-full flex items-center justify-between p-6 bg-white rounded-3xl border border-slate-50 hover:bg-slate-50 transition-all text-left font-sans group"
                         >
                            <div className="flex items-center gap-5">
                                <div className="p-3 bg-slate-50 text-slate-400 rounded-xl group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-sm">
                                    <item.icon className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900 leading-tight">{item.label}</p>
                                    <p className="text-xs text-slate-500 mt-1 font-medium italic">{item.sub}</p>
                                </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-900 group-hover:translate-x-1 transition-all" />
                        </button>
                    ))}
                    <div className="pt-4 px-2">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-loose">
                            System Version: 2.14.0-Stable <br />
                            Environment: PRODUCTION <br />
                            Last Security Audit: May 12, 2026
                        </p>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <AnimatePresence>
                {isEditingProfile && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsEditingProfile(false)}
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white rounded-[2rem] w-full max-w-md p-8 relative z-10 shadow-2xl overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-6">
                                <button onClick={() => setIsEditingProfile(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                                    <Lock className="w-5 h-5 rotate-45" />
                                </button>
                            </div>
                            <h3 className="text-xl font-black text-slate-900 mb-2">Edit Profile</h3>
                            <p className="text-slate-500 text-sm mb-8">Update your public identity details.</p>
                            
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Full Name</label>
                                    <input 
                                        type="text" 
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                                        placeholder="Enter your name"
                                    />
                                </div>
                                <div className="pt-4">
                                    <button 
                                        onClick={handleSaveProfile}
                                        className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black shadow-xl shadow-slate-900/20 hover:scale-[1.02] active:scale-95 transition-all"
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}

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
                            className="bg-white rounded-[2rem] w-full max-w-sm p-10 relative z-10 shadow-2xl text-center"
                        >
                            <div className="w-20 h-20 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-6">
                                <SettingsIcon className="w-10 h-10" />
                            </div>
                            <h3 className="text-xl font-black text-slate-900 mb-2">{activeModal}</h3>
                            <p className="text-slate-500 text-sm mb-10 leading-relaxed italic">
                                This feature is currently in "Read-Only" mode for the demo environment. 
                                Security changes require a verified secondary device.
                            </p>
                            <button 
                                onClick={() => setActiveModal(null)}
                                className="w-full bg-slate-900 text-white py-4 rounded-xl font-black shadow-xl shadow-slate-900/20 active:scale-95 transition-all uppercase tracking-widest text-xs"
                            >
                                Got it
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
