'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import { resourceApi } from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import PageWrapper from '@/components/layout/PageWrapper';
import BackgroundOrbs from '@/components/layout/BackgroundOrbs';
import ResourceGrid from '@/components/resources/ResourceGrid';
import { StatCardSkeleton } from '@/components/ui/Skeleton';
import type { Resource } from '@/types';
import { SUBJECTS_BY_SEMESTER } from '@/types';

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

interface Stats {
  total: number;
  notes: number;
  pyq: number;
  refs: number;
}

export default function DashboardPage() {
  const { user, loading } = useAuthStore();
  const router = useRouter();
  const [recentResources, setRecentResources] = useState<Resource[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [resourceLoading, setResourceLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push('/auth/login');
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      try {
        const res = await resourceApi.getAll({});
        const all: Resource[] = res.data;
        setRecentResources(all.slice(0, 6));
        setStats({
          total: all.length,
          notes: all.filter((r) => r.type === 'NOTES').length,
          pyq: all.filter((r) => r.type === 'PREVIOUS_YEAR_PAPER').length,
          refs: all.filter((r) => r.type === 'REFERENCE_LINK').length,
        });
      } catch {
        // silently handle
      } finally {
        setResourceLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (loading || !user) return null;

  const statCards = [
    { label: 'Total Resources', value: stats?.total ?? 0, suffix: '' },
    { label: 'Notes', value: stats?.notes ?? 0, suffix: '' },
    { label: 'Previous Papers', value: stats?.pyq ?? 0, suffix: '' },
    { label: 'References', value: stats?.refs ?? 0, suffix: '' },
  ];

  return (
    <>
      <BackgroundOrbs />
      <Navbar />
      <PageWrapper>
        <div className="max-w-7xl mx-auto px-6 py-12">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <p className="text-xs font-mono text-white/25 uppercase tracking-widest mb-3">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-3">
              {user.displayName ? `Hello, ${user.displayName.split(' ')[0]}` : 'Dashboard'}
            </h1>
            <p className="text-white/35 text-base">
              Access your semester resources, search materials, or upload new content.
            </p>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-12">
            {resourceLoading
              ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
              : statCards.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.06, duration: 0.5 }}
                    className="glass rounded-xl p-5"
                  >
                    <p className="text-xs font-mono text-white/30 uppercase tracking-widest mb-2">
                      {stat.label}
                    </p>
                    <p className="font-display text-3xl font-bold text-white">
                      {stat.value}
                    </p>
                  </motion.div>
                ))}
          </div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-12"
          >
            <h2 className="text-xs font-mono text-white/25 uppercase tracking-widest mb-4">
              Quick Access
            </h2>
            <div className="flex flex-wrap gap-2">
              {[
                { href: '/search', label: '⌕ Search Resources' },
                { href: '/upload', label: '↑ Upload Material' },
                { href: '/semester', label: '◫ Browse Semesters' },
                ...(user.role === 'ADMIN' ? [{ href: '/admin/dashboard', label: '⊞ Admin Panel' }] : []),
              ].map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="px-4 py-2 glass glass-hover rounded-lg text-sm text-white/60 hover:text-white font-medium transition-all"
                >
                  {action.label}
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Semester Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="mb-12"
          >
            <h2 className="text-xs font-mono text-white/25 uppercase tracking-widest mb-4">
              Semesters
            </h2>
            <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
              {SEMESTERS.map((sem, i) => (
                <motion.div
                  key={sem}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + i * 0.04 }}
                >
                  <Link
                    href={`/semester?sem=${sem}`}
                    className="flex flex-col items-center justify-center aspect-square glass glass-hover rounded-xl group cursor-pointer"
                  >
                    <span className="font-display text-2xl font-bold text-white/70 group-hover:text-white transition-colors">
                      {sem}
                    </span>
                    <span className="text-[9px] font-mono text-white/20 uppercase tracking-widest group-hover:text-white/40 transition-colors">
                      Sem
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Recent Resources */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-mono text-white/25 uppercase tracking-widest">
                Recent Resources
              </h2>
              <Link
                href="/search"
                className="text-xs text-white/30 hover:text-white/60 transition-colors font-mono"
              >
                View all →
              </Link>
            </div>
            <ResourceGrid
              resources={recentResources}
              loading={resourceLoading}
              emptyMessage="No resources yet"
            />
          </motion.div>
        </div>
      </PageWrapper>
    </>
  );
}
