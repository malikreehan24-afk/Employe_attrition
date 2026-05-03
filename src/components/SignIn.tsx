import { useState } from 'react';
import { signInWithPopup, signInAnonymously } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { motion } from 'motion/react';
import { LogIn, User as UserIcon, BarChart3, Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from './AuthContext';

export default function SignIn() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string, code?: string } | null>(null);
  const { setGuestMode } = useAuth();

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error(err);
      setError({ message: 'Google sign-in failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleGuestSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      // Attempt Firebase Anonymous Auth first
      await signInAnonymously(auth);
    } catch (err: any) {
      console.warn("Firebase Anonymous Auth restricted, falling back to Local Session", err.code);
      // If it's a known restricted operation error, just start local session automatically for better UX
      if (err.code === 'auth/operation-not-allowed' || err.code === 'auth/admin-restricted-operation' || err.code === 'auth/internal-error') {
        setGuestMode(true);
      } else {
        setError({ message: `Guest access failed: ${err.message}` });
      }
    } finally {
      setLoading(false);
    }
  };

  const startLocalSession = () => {
    setGuestMode(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F4] flex items-center justify-center p-6 font-sans">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white rounded-[2.5rem] p-10 shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-[#141414]/5 text-center relative overflow-hidden"
      >
        <div className="flex justify-center mb-10">
          <div className="w-16 h-16 bg-[#141414] rounded-2xl flex items-center justify-center rotate-3 shadow-2xl">
            <BarChart3 className="w-10 h-10 text-white" />
          </div>
        </div>

        <h1 className="text-4xl font-black tracking-tighter text-[#141414] mb-3 uppercase leading-tight">
          Employee Attrition
        </h1>
        <p className="text-[#141414]/50 font-medium mb-12 max-w-sm mx-auto leading-relaxed text-sm">
          Precision retention forecasting using standard HR analytics and machine learning.
        </p>

        {error && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="mb-8 p-5 bg-red-50 border border-red-100 rounded-2xl text-left"
          >
            <div className="flex items-start gap-3 mb-3">
              <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
              <p className="text-red-700 text-xs font-bold leading-tight">
                {error.message}
              </p>
            </div>
            {(error.code === 'auth/operation-not-allowed' || error.code === 'auth/admin-restricted-operation') && (
              <button 
                onClick={startLocalSession}
                className="w-full py-2 bg-red-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-700 transition-colors"
              >
                Start Local Session
              </button>
            )}
          </motion.div>
        )}

        <div className="space-y-4">
          <button 
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="group w-full flex items-center justify-center gap-3 bg-white border-2 border-[#141414]/10 py-4 rounded-2xl font-bold hover:bg-[#141414]/5 active:scale-[0.98] transition-all text-[#141414] disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <LogIn className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span>Continue with Google</span>
              </>
            )}
          </button>

          <button 
            onClick={handleGuestSignIn}
            disabled={loading}
            className="group w-full flex items-center justify-center gap-3 bg-[#141414] py-4 rounded-2xl font-bold hover:bg-[#252525] active:scale-[0.98] transition-all text-white disabled:opacity-50 shadow-xl shadow-black/10"
          >
             {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <UserIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span>Enter as Guest</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-12 pt-8 border-t border-[#141414]/5">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-30">
            Professional HR Intelligence &bull; CART v2.1
          </p>
        </div>
      </motion.div>
    </div>
  );
}
