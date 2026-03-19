'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
} from '@/lib/firebase';
import { useAuthStore } from '@/store/authStore';
import Button from '@/components/ui/Button';
import BackgroundOrbs from '@/components/layout/BackgroundOrbs';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (user) router.push('/dashboard');
  }, [user, router]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success('Welcome back');
      router.push('/dashboard');
    } catch {
      toast.error('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      toast.success('Signed in with Google');
      router.push('/dashboard');
    } catch {
      toast.error('Google sign-in failed');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative px-4">
      <BackgroundOrbs />

      {/* Logo top-left */}
      <Link href="/" className="absolute top-6 left-8 flex items-center gap-3 z-10">
        <div className="w-7 h-7 border border-white/20 flex items-center justify-center">
          <div className="w-2.5 h-2.5 bg-white" />
        </div>
        <span className="font-display font-semibold text-sm text-white/50">Monochrome</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-sm"
      >
        {/* Card */}
        <div className="glass-strong rounded-2xl p-8">
          <div className="mb-8">
            <h1 className="font-display text-2xl font-bold text-white mb-2">Welcome back</h1>
            <p className="text-sm text-white/35">Sign in to access your resources</p>
          </div>

          {/* Google */}
          <Button
            variant="outline"
            className="w-full mb-6 py-3"
            onClick={handleGoogle}
            loading={googleLoading}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="rgba(255,255,255,0.6)" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="rgba(255,255,255,0.6)" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="rgba(255,255,255,0.6)" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="rgba(255,255,255,0.6)" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </Button>

          <div className="flex items-center gap-3 mb-6">
            <div className="divider flex-1" />
            <span className="text-xs text-white/20 font-mono">or</span>
            <div className="divider flex-1" />
          </div>

          {/* Email form */}
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-white/35 mb-1.5 font-mono uppercase tracking-widest">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                required
                className="w-full px-4 py-3 input-field rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-white/35 mb-1.5 font-mono uppercase tracking-widest">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 input-field rounded-xl text-sm"
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              className="w-full py-3"
              loading={loading}
            >
              Sign in
            </Button>
          </form>

          <p className="text-center text-xs text-white/30 mt-6">
            No account?{' '}
            <Link href="/auth/register" className="text-white/60 hover:text-white underline underline-offset-2 transition-colors">
              Register
            </Link>
          </p>

          <div className="mt-10 pt-8 border-t border-white/[0.05]">
            <p className="text-[10px] font-mono text-white/20 uppercase tracking-[0.2em] text-center mb-6">
              Demo Access
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => { setEmail('student@monochrome.com'); setPassword('password123'); }}
                className="group flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-white/[0.03] transition-all border border-transparent hover:border-white/[0.05]"
              >
                <div className="p-2 rounded-lg bg-white/[0.03] group-hover:bg-white/[0.07] transition-colors">
                  <svg className="w-4 h-4 text-white/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                  </svg>
                </div>
                <span className="text-[10px] font-mono text-white/30 group-hover:text-white/60 transition-colors uppercase tracking-widest">Student</span>
              </button>

              <button
                type="button"
                onClick={() => { setEmail('admin@monochrome.com'); setPassword('password123'); }}
                className="group flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-white/[0.03] transition-all border border-transparent hover:border-white/[0.05]"
              >
                <div className="p-2 rounded-lg bg-white/[0.03] group-hover:bg-white/[0.07] transition-colors">
                  <svg className="w-4 h-4 text-white/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
                <span className="text-[10px] font-mono text-white/30 group-hover:text-white/60 transition-colors uppercase tracking-widest">Admin</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
