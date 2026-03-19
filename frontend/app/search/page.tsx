'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import Navbar from '@/components/layout/Navbar';
import PageWrapper from '@/components/layout/PageWrapper';
import BackgroundOrbs from '@/components/layout/BackgroundOrbs';
import ResourceGrid from '@/components/resources/ResourceGrid';
import SearchBar from '@/components/ui/SearchBar';
import { resourceApi } from '@/lib/api';
import type { Resource } from '@/types';

export default function SearchPage() {
  const { user, loading } = useAuthStore();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Resource[]>([]);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push('/auth/login');
  }, [user, loading, router]);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }
    setSearching(true);
    setHasSearched(true);
    try {
      const res = await resourceApi.getAll({ search: q });
      setResults(res.data);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => doSearch(query), 400);
    return () => clearTimeout(timer);
  }, [query, doSearch]);

  if (loading || !user) return null;

  return (
    <>
      <BackgroundOrbs />
      <Navbar />
      <PageWrapper>
        <div className="max-w-5xl mx-auto px-6 py-12">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 text-center"
          >
            <p className="text-xs font-mono text-white/25 uppercase tracking-widest mb-3">Find anything</p>
            <h1 className="font-display text-5xl md:text-6xl font-bold text-white mb-8">Search</h1>
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search notes, papers, subjects..."
              className="max-w-2xl mx-auto"
              autoFocus
            />
          </motion.div>

          {/* Hints */}
          {!hasSearched && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-center py-12"
            >
              <p className="text-white/20 text-sm mb-6 font-mono">Try searching for</p>
              <div className="flex flex-wrap justify-center gap-2">
                {['Mathematics', 'Operating Systems', 'Data Structures', 'Networks', 'DBMS', 'Algorithms'].map(
                  (hint) => (
                    <button
                      key={hint}
                      onClick={() => setQuery(hint)}
                      className="px-3 py-1.5 glass glass-hover text-xs text-white/40 hover:text-white/70 rounded-lg transition-all font-mono"
                    >
                      {hint}
                    </button>
                  )
                )}
              </div>
            </motion.div>
          )}

          {/* Results */}
          <AnimatePresence mode="wait">
            {hasSearched && (
              <motion.div
                key={query}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                {!searching && (
                  <p className="text-xs font-mono text-white/25 mb-5">
                    {results.length} result{results.length !== 1 ? 's' : ''} for &quot;{query}&quot;
                  </p>
                )}
                <ResourceGrid
                  resources={results}
                  loading={searching}
                  emptyMessage={`No results for "${query}"`}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </PageWrapper>
    </>
  );
}
