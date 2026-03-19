'use client';
import { useState, useEffect, useCallback } from 'react';
import { resourceApi } from '@/lib/api';
import type { Resource } from '@/types';

interface UseResourcesOptions {
  semester?: number;
  subject?: string;
  search?: string;
  type?: string;
}

export function useResources(options: UseResourcesOptions = {}) {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResources = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, unknown> = {};
      if (options.semester) params.semester = options.semester;
      if (options.subject) params.subject = options.subject;
      if (options.search) params.search = options.search;
      if (options.type) params.type = options.type;

      const res = await resourceApi.getAll(params);
      setResources(res.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load resources');
    } finally {
      setLoading(false);
    }
  }, [options.semester, options.subject, options.search, options.type]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  return { resources, loading, error, refetch: fetchResources };
}
