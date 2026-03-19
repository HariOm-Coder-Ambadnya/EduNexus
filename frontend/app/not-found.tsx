'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import BackgroundOrbs from '@/components/layout/BackgroundOrbs';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative text-center px-6">
      <BackgroundOrbs />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10"
      >
        <p className="font-mono text-[120px] font-bold text-white/[0.04] leading-none mb-4">404</p>
        <h1 className="font-display text-3xl font-bold text-white/60 mb-3">Page not found</h1>
        <p className="text-white/25 text-sm mb-8">The resource you're looking for doesn't exist.</p>
        <Link
          href="/"
          className="px-6 py-3 bg-white text-black text-sm font-medium rounded-xl hover:bg-white/90 transition-all active:scale-95"
        >
          ← Go home
        </Link>
      </motion.div>
    </div>
  );
}
