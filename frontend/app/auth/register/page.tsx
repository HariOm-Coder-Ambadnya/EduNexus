'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  auth,
  googleProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
} from '@/lib/firebase';
import { useAuthStore } from '@/store/authStore';
import Button from '@/components/ui/Button';
import BackgroundOrbs from '@/components/layout/BackgroundOrbs';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (user) router.push('/dashboard');
  }, [user, router]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      toast.success('Account created!');
      router.push('/dashboard');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      toast.error(msg.includes('email-already-in-use') ? 'Email already in use' : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      toast.success('Account created!');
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
        <div className="glass-strong rounded-2xl p-8">
          <div className="mb-8">
            <h1 className="font-display text-2xl font-bold text-white mb-2">Create account</h1>
            <p className="text-sm text-white/35">Join Monochrome Scholar</p>
          </div>

          <Button
            variant="outline"
            className="w-full mb-6 py-3"
            onClick={handleGoogle}
            loading={googleLoading}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="rgba(255,255,255,0.6)" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="rgba(255,255,255,0.6)" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="rgba(255,255,255,0.6)" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="rgba(255,255,255,0.6)" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </Button>

          <div className="flex items-center gap-3 mb-6">
            <div className="divider flex-1" />
            <span className="text-xs text-white/20 font-mono">or</span>
            <div className="divider flex-1" />
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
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
                placeholder="Min. 6 characters"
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
              Create account
            </Button>
          </form>

          <p className="text-center text-xs text-white/30 mt-6">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-white/60 hover:text-white underline underline-offset-2 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
