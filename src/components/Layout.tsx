import React from 'react';
import { 
  BarChart3, 
  Users, 
  Wallet, 
  BadgePercent, 
  FileText, 
  Settings as SettingsIcon, 
  LogOut,
  Bell,
  Menu,
  X,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onPageChange: (page: any) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentPage, onPageChange }) => {
  const { profile } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = React.useState(false);
  const [isProfileOpen, setIsProfileOpen] = React.useState(false);

  const notifications = [
    { id: 1, title: 'New Member Registered', time: '10 mins ago', type: 'info', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 2, title: 'Loan Approval Pending', time: '2 hours ago', type: 'warning', icon: BadgePercent, color: 'text-amber-600', bg: 'bg-amber-50' },
    { id: 3, title: 'Monthly Report Generated', time: '5 hours ago', type: 'success', icon: FileText, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'members', label: 'Members', icon: Users, roles: ['Manager', 'Clerical Staff'] },
    { id: 'savings', label: 'Savings', icon: Wallet },
    { id: 'loans', label: 'Loans', icon: BadgePercent },
    { id: 'reports', label: 'Reports', icon: FileText, roles: ['Manager', 'Treasurer'] },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const filteredNavItems = navItems.filter(item => 
    !item.roles || (profile && item.roles.includes(profile.role))
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col bg-blue-900 text-white shadow-xl">
        <div className="p-6 flex items-center gap-3 border-b border-blue-800/50">
          <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-xl text-white shadow-lg shadow-emerald-500/20">P</div>
          <div className="leading-tight">
            <p className="font-bold text-lg leading-none tracking-tight">PQR Coop</p>
            <span className="text-[10px] text-blue-300 uppercase tracking-widest font-semibold">Management System</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2">
          {filteredNavItems.map((item) => (
            <button
              id={`nav-${item.id}`}
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group",
                currentPage === item.id 
                  ? "bg-blue-800 text-white shadow-inner border-l-4 border-emerald-400 pl-3" 
                  : "text-blue-100 hover:bg-blue-800/60 hover:text-white"
              )}
            >
              <item.icon className={cn(
                "w-5 h-5",
                currentPage === item.id ? "text-emerald-400" : "text-blue-300 group-hover:text-white"
              )} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4">
          <div className="bg-blue-800/40 rounded-2xl p-4 border border-blue-700/30">
            <p className="text-[10px] text-blue-300 uppercase font-black tracking-widest mb-2 opacity-60">Logged in as</p>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                {profile?.displayName?.[0]}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{profile?.displayName}</p>
                <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">{profile?.role}</p>
              </div>
            </div>
            <button 
              onClick={() => auth.signOut()}
              className="w-full mt-4 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold text-blue-200 hover:text-white hover:bg-blue-700/50 transition-all border border-blue-700/30"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar & Header */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        <header className="lg:h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-20 shadow-sm">
          <div className="flex items-center gap-4 lg:hidden">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-bold text-slate-800">PQR Cooperative</h1>
          </div>
          
          <div className="hidden lg:block">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Cooperative Overview</h1>
          </div>

          <div className="flex items-center gap-4 lg:gap-6">
            <div className="relative">
              <button 
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className={cn(
                  "p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl relative transition-all group",
                  isNotificationsOpen && "text-blue-600 bg-blue-50"
                )}
              >
                <Bell className="w-6 h-6" />
                <span className="absolute top-2.5 right-2.5 w-4 h-4 bg-red-500 border-2 border-white rounded-full text-[9px] flex items-center justify-center text-white font-black group-hover:scale-110 transition-transform">3</span>
              </button>

              <AnimatePresence>
                {isNotificationsOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setIsNotificationsOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 z-40 overflow-hidden"
                    >
                      <div className="p-4 border-b border-slate-50 flex items-center justify-between">
                        <h3 className="font-bold text-slate-900">Notifications</h3>
                        <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">3 New</span>
                      </div>
                      <div className="max-h-[400px] overflow-y-auto">
                        {notifications.map((n) => (
                          <div key={n.id} className="p-4 hover:bg-slate-50 transition-colors cursor-pointer border-b border-slate-50 last:border-0 group">
                            <div className="flex gap-4">
                              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", n.bg)}>
                                <n.icon className={cn("w-5 h-5", n.color)} />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{n.title}</p>
                                <p className="text-xs text-slate-400 mt-0.5">{n.time}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      <button 
                        onClick={() => { onPageChange('reports'); setIsNotificationsOpen(false); }}
                        className="w-full py-3 text-xs font-bold text-slate-400 hover:text-blue-600 hover:bg-slate-50 transition-all uppercase tracking-widest border-t border-slate-50"
                      >
                        View all updates
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
            
            <div className="flex items-center gap-3 lg:border-l lg:pl-6 border-slate-200 relative">
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className={cn(
                  "flex items-center gap-3 p-1 rounded-xl transition-all",
                  isProfileOpen ? "bg-slate-100" : "hover:bg-slate-50"
                )}
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-bold border border-slate-200 shadow-sm overflow-hidden">
                  <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center">
                    {profile?.displayName?.[0] || 'U'}
                  </div>
                </div>
                <ChevronRight className={cn(
                  "hidden lg:block w-4 h-4 text-slate-300 transition-transform duration-200",
                  isProfileOpen && "rotate-90"
                )} />
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setIsProfileOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 top-full mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 z-40 overflow-hidden"
                    >
                      <div className="p-5 bg-slate-50/50 border-b border-slate-100">
                        <p className="text-sm font-black text-slate-900 truncate">{profile?.displayName}</p>
                        <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest mt-0.5">{profile?.role}</p>
                      </div>
                      <div className="p-2">
                        <button 
                          onClick={() => { onPageChange('settings'); setIsProfileOpen(false); }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-all"
                        >
                          <SettingsIcon className="w-4 h-4" />
                          Account Settings
                        </button>
                        <button 
                          onClick={() => auth.signOut()}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-all"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {isSidebarOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSidebarOpen(false)}
                className="fixed inset-0 bg-black/40 z-30 lg:hidden"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 left-0 w-72 bg-white z-40 lg:hidden shadow-2xl flex flex-col"
              >
                <div className="p-6 flex items-center justify-between border-b border-slate-100">
                   <div className="flex items-center gap-3 font-bold text-slate-800">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-lg">P</div>
                    PQR Coop
                  </div>
                  <button onClick={() => setIsSidebarOpen(false)} className="p-2 text-slate-400">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <nav className="flex-1 p-4 space-y-1">
                  {filteredNavItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => { onPageChange(item.id); setIsSidebarOpen(false); }}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-4 rounded-xl text-md font-medium transition-all",
                        currentPage === item.id 
                          ? "bg-blue-600 text-white shadow-lg" 
                          : "text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </button>
                  ))}
                </nav>
                <div className="p-6 border-t border-slate-100">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg">
                      {profile?.displayName?.[0] || 'U'}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">{profile?.displayName}</p>
                      <p className="text-sm text-slate-500">{profile?.role}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => auth.signOut()}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-red-100 text-red-600 font-semibold"
                  >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                  </button>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8 relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-6xl mx-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 capitalize leading-tight">{currentPage}</h2>
                  <p className="text-slate-500 text-sm mt-1">
                    Welcome back, {profile?.displayName?.split(' ')[0]}. Here's what's happening.
                  </p>
                </div>
                <div className="hidden lg:flex items-center gap-3">
                  {/* Global actions moved to header */}
                </div>
              </div>
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
