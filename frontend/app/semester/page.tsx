'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import Navbar from '@/components/layout/Navbar';
import PageWrapper from '@/components/layout/PageWrapper';
import BackgroundOrbs from '@/components/layout/BackgroundOrbs';
import ResourceGrid from '@/components/resources/ResourceGrid';
import { useResources } from '@/hooks/useResources';
import { SUBJECTS_BY_SEMESTER } from '@/types';

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
const TYPE_FILTERS = [
  { key: '', label: 'All Types' },
  { key: 'NOTES', label: 'Notes' },
  { key: 'PREVIOUS_YEAR_PAPER', label: 'PYQ' },
  { key: 'REFERENCE_LINK', label: 'References' },
];

export default function SemesterPage() {
  const { user, loading } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedSem, setSelectedSem] = useState<number>(
    parseInt(searchParams.get('sem') || '1')
  );
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('');

  const subjects = SUBJECTS_BY_SEMESTER[selectedSem] || [];

  const { resources, loading: resourceLoading, error } = useResources({
    semester: selectedSem,
    subject: selectedSubject || undefined,
    type: selectedType || undefined,
  });

  useEffect(() => {
    if (!loading && !user) router.push('/auth/login');
  }, [user, loading, router]);

  useEffect(() => {
    setSelectedSubject('');
  }, [selectedSem]);

  if (loading || !user) return null;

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
            className="mb-10"
          >
            <p className="text-xs font-mono text-white/25 uppercase tracking-widest mb-2">Browse by</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-white">Semesters</h1>
          </motion.div>

          {/* Semester tabs */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mb-6"
          >
            <div className="flex flex-wrap gap-2">
              {SEMESTERS.map((sem) => (
                <button
                  key={sem}
                  onClick={() => setSelectedSem(sem)}
                  className={`relative px-5 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                    selectedSem === sem
                      ? 'bg-white text-black'
                      : 'glass glass-hover text-white/50 hover:text-white'
                  }`}
                >
                  Semester {sem}
                  {selectedSem === sem && (
                    <motion.span
                      layoutId="sem-tab"
                      className="absolute inset-0 rounded-lg bg-white"
                      style={{ zIndex: -1 }}
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                    />
                  )}
                </button>
              ))}
            </div>
          </motion.div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar: Subjects */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:w-56 flex-shrink-0"
            >
              <p className="text-xs font-mono text-white/25 uppercase tracking-widest mb-3">Subjects</p>
              <div className="space-y-1">
                <button
                  onClick={() => setSelectedSubject('')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                    !selectedSubject
                      ? 'bg-white/[0.08] text-white font-medium'
                      : 'text-white/40 hover:text-white/80 hover:bg-white/[0.04]'
                  }`}
                >
                  All Subjects
                </button>
                {subjects.map((sub) => (
                  <button
                    key={sub}
                    onClick={() => setSelectedSubject(sub)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                      selectedSubject === sub
                        ? 'bg-white/[0.08] text-white font-medium'
                        : 'text-white/40 hover:text-white/80 hover:bg-white/[0.04]'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>

              {/* Type filter */}
              <p className="text-xs font-mono text-white/25 uppercase tracking-widest mb-3 mt-6">Type</p>
              <div className="space-y-1">
                {TYPE_FILTERS.map((tf) => (
                  <button
                    key={tf.key}
                    onClick={() => setSelectedType(tf.key)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                      selectedType === tf.key
                        ? 'bg-white/[0.08] text-white font-medium'
                        : 'text-white/40 hover:text-white/80 hover:bg-white/[0.04]'
                    }`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Main content */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-display text-xl font-semibold text-white">
                    Semester {selectedSem}
                    {selectedSubject && ` — ${selectedSubject}`}
                  </h2>
                  {!resourceLoading && (
                    <p className="text-xs text-white/25 mt-1 font-mono">
                      {resources.length} resource{resources.length !== 1 ? 's' : ''} found
                    </p>
                  )}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${selectedSem}-${selectedSubject}-${selectedType}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ResourceGrid
                    resources={resources}
                    loading={resourceLoading}
                    error={error}
                    emptyMessage={`No resources for Semester ${selectedSem} yet`}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </PageWrapper>
    </>
  );
}
