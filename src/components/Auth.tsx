import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider 
} from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Shield, Mail, Lock, User, ArrowRight } from 'lucide-react';
import { UserRole } from '../types';

export const Login: React.FC = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<UserRole>('Member');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user profile exists
      const docRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        const userData = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || user.email?.split('@')[0] || 'Unknown User',
          role: 'Member',
          accountStatus: 'Active',
          createdAt: new Date().toISOString()
        };
        
        await setDoc(docRef, userData);

        // Init savings
        await setDoc(doc(db, 'savings', user.uid), {
          userId: user.uid,
          balance: 0,
          lastTransactionAt: new Date().toISOString()
        }, { merge: true });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegistering) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Create user profile in Firestore
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          uid: userCredential.user.uid,
          email,
          displayName,
          role,
          accountStatus: 'Pending',
          createdAt: new Date().toISOString()
        });
        
        // Also init savings
        await setDoc(doc(db, 'savings', userCredential.user.uid), {
          userId: userCredential.user.uid,
          balance: 0,
          lastTransactionAt: new Date().toISOString()
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('Email/Password login is not enabled in Firebase. Please use Google Sign-In or enable it in the console.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row font-sans">
      {/* Left Panel: Branding & Art */}
      <div className="hidden lg:flex lg:w-1/2 bg-blue-900 p-12 flex-col justify-between text-white relative overflow-hidden">
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-emerald-500/20 tracking-tighter">P</div>
          <h1 className="text-2xl font-black tracking-tight uppercase">PQR Cooperative</h1>
        </div>
        
        <div className="relative z-10">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl font-black leading-[0.95] mb-8 tracking-tighter"
          >
            Digital Assets, <br />
            <span className="text-emerald-400 italic">Collective</span><br />
            Growth.
          </motion.h2>
          <p className="text-xl text-blue-200/80 max-w-md font-medium leading-relaxed">
            The next generation of cooperative management. Secure, transparent, and built for your community's financial future.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-8 border-t border-blue-800 pt-10">
          <div>
            <p className="text-3xl font-black tracking-tighter">100%</p>
            <p className="text-blue-300 text-[10px] font-black uppercase tracking-widest mt-1">Secure Data</p>
          </div>
          <div>
            <p className="text-3xl font-black tracking-tighter">Real-time</p>
            <p className="text-blue-300 text-[10px] font-black uppercase tracking-widest mt-1">Tracking</p>
          </div>
          <div>
            <p className="text-3xl font-black tracking-tighter">24/7</p>
            <p className="text-blue-300 text-[10px] font-black uppercase tracking-widest mt-1">Global Access</p>
          </div>
        </div>

        {/* Abstract Background Shapes */}
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-emerald-500 rounded-full blur-[160px] opacity-10"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[80%] h-[80%] bg-blue-500 rounded-full blur-[180px] opacity-10"></div>
      </div>

      {/* Right Panel: Auth Form */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 lg:px-32 bg-slate-50/30">
        <div className="max-w-md w-full mx-auto">
          <div className="mb-12 text-center lg:text-left">
             <div className="inline-block lg:hidden w-12 h-12 bg-blue-900 text-emerald-400 rounded-2xl mb-6 flex items-center justify-center font-black text-2xl">P</div>
            <h3 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">
              {isRegistering ? 'Join Us' : 'Welcome'}
            </h3>
            <p className="text-slate-500 font-medium">
              {isRegistering 
                ? 'Join the coop and start growing your assets today.' 
                : 'Sign in to access your financial dashboard.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {isRegistering && (
                <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-slate-900 font-medium focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none shadow-sm"
                    placeholder="Full legal name"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Identifier</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-slate-900 font-medium focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none shadow-sm"
                  placeholder="name@organization.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Access Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-slate-900 font-medium focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none shadow-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {isRegistering && (
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Proposed System Role</label>
                <select 
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full bg-white border border-slate-200 rounded-2xl py-4 px-5 text-slate-900 font-bold focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all shadow-sm appearance-none cursor-pointer"
                >
                  <option value="Member">General Member</option>
                  <option value="Clerical Staff">Staff (Pending Admin Review)</option>
                </select>
              </div>
            )}

            {error && (
              <motion.p 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-rose-600 text-[11px] font-black uppercase tracking-wider bg-rose-50 p-4 rounded-2xl border border-rose-100 italic"
              >
                Error: {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-900 text-emerald-400 rounded-2xl py-5 font-black text-xs uppercase tracking-[0.3em] hover:bg-slate-900 transition-all flex items-center justify-center gap-3 group shadow-2xl shadow-blue-900/20 disabled:opacity-50 active:scale-[0.98]"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  {isRegistering ? 'Establish Profile' : 'Authenticate Access'}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8">
            <div className="relative mb-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-[10px] font-black uppercase tracking-widest">
                <span className="bg-slate-50 px-4 text-slate-400">Or Continue With</span>
              </div>
            </div>

            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full bg-white border border-slate-200 text-slate-900 rounded-2xl py-4 font-bold text-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-3 shadow-sm active:scale-[0.98] disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Google Account
            </button>
          </div>

          <p className="mt-12 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
            {isRegistering ? 'Already authenticated?' : "New to the cooperative?"}{' '}
            <button
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-blue-600 hover:text-blue-800 transition-colors ml-1 font-black underline decoration-2 underline-offset-4"
            >
              {isRegistering ? 'Access Account' : 'Request Membership'}
            </button>
          </p>

          <div className="mt-12 flex items-center justify-center gap-6 text-slate-400">
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest">
              <Shield className="w-4 h-4 text-emerald-500" />
              Biometric Support
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest">
              <Lock className="w-4 h-4 text-blue-500" />
              AES-256 Encrypted
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
