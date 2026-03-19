'use client';
import { motion } from 'framer-motion';
import type { Resource } from '@/types';
import ResourceCard from './ResourceCard';
import { ResourceCardSkeleton } from '@/components/ui/Skeleton';

interface ResourceGridProps {
  resources: Resource[];
  loading: boolean;
  error?: string | null;
  isAdmin?: boolean;
  onApprove?: (id: number) => void;
  onReject?: (id: number) => void;
  onDelete?: (id: number) => void;
  emptyMessage?: string;
}

export default function ResourceGrid({
  resources,
  loading,
  error,
  isAdmin,
  onApprove,
  onReject,
  onDelete,
  emptyMessage = 'No resources found',
}: ResourceGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <ResourceCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-20"
      >
        <p className="text-white/30 text-sm">{error}</p>
      </motion.div>
    );
  }

  if (resources.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-24"
      >
        <div className="w-12 h-12 border border-white/10 flex items-center justify-center mx-auto mb-4">
          <div className="w-3 h-3 bg-white/20" />
        </div>
        <p className="font-display text-xl text-white/25">{emptyMessage}</p>
        <p className="text-sm text-white/15 mt-2">Resources will appear here once available</p>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {resources.map((resource, i) => (
        <ResourceCard
          key={resource.id}
          resource={resource}
          index={i}
          isAdmin={isAdmin}
          onApprove={onApprove}
          onReject={onReject}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
