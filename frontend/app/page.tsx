'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import BackgroundOrbs from '@/components/layout/BackgroundOrbs';

export default function HomePage() {
  const { user, loading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) return null;
  if (user) return null;

  return (
    <div className="relative min-h-screen flex flex-col">
      <BackgroundOrbs />

      {/* Subtle grid */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-[0.025]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
          backgroundSize: '80px 80px',
        }}
      />

      {/* Minimal nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border border-white/20 flex items-center justify-center">
            <div className="w-3 h-3 bg-white" />
          </div>
          <span className="font-display font-semibold text-sm tracking-wide text-white/70">
            Monochrome Scholar
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/auth/login"
            className="text-sm text-white/40 hover:text-white/80 transition-colors font-medium"
          >
            Sign in
          </Link>
          <Link
            href="/auth/register"
            className="px-4 py-2 bg-white text-black text-sm font-medium rounded-lg hover:bg-white/90 transition-all active:scale-95"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6"
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 border border-white/10 rounded-full text-[11px] font-mono tracking-widest text-white/35 uppercase">
            <span className="w-1 h-1 rounded-full bg-white/40 animate-pulse" />
            Academic Resource Platform
          </span>
        </motion.div>

        {/* Main headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="font-display font-bold text-[clamp(2.5rem,8vw,7rem)] leading-[0.9] tracking-tight text-white mb-6"
        >
          Knowledge,
          <br />
          <span className="text-white/30">Organized.</span>
        </motion.h1>

        {/* Subline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xl text-base text-white/40 leading-relaxed mb-10"
        >
          A curated repository of notes, previous year papers, and reference materials,
          structured semester-wise for every engineering student.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row items-center gap-3"
        >
          <Link
            href="/auth/register"
            className="px-8 py-3.5 bg-white text-black text-sm font-semibold rounded-xl hover:bg-white/90 transition-all active:scale-95 min-w-[160px]"
          >
            Start Exploring →
          </Link>
          <Link
            href="/auth/login"
            className="px-8 py-3.5 border border-white/15 text-white/60 text-sm font-medium rounded-xl hover:border-white/30 hover:text-white/90 transition-all min-w-[160px]"
          >
            Sign In
          </Link>
        </motion.div>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="flex flex-wrap justify-center gap-3 mt-16"
        >
          {['8 Semesters', 'Notes', 'PYQ Papers', 'References', 'Search', 'Upload'].map((feat, i) => (
            <span
              key={feat}
              className="px-3 py-1 border border-white/[0.07] text-white/25 text-xs font-mono tracking-wide"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              {feat}
            </span>
          ))}
        </motion.div>
      </main>

      {/* Bottom tagline */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="relative z-10 text-center pb-8"
      >
        <p className="text-[11px] font-mono text-white/15 tracking-widest uppercase">
          Monochrome Scholar — 2024
        </p>
      </motion.footer>
    </div>
  );
}
