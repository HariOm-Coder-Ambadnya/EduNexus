'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import Navbar from '@/components/layout/Navbar';
import PageWrapper from '@/components/layout/PageWrapper';
import BackgroundOrbs from '@/components/layout/BackgroundOrbs';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { adminApi } from '@/lib/api';
import { formatDate, getInitials } from '@/lib/utils';
import type { User } from '@/types';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const { user, loading } = useAuthStore();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!loading && !user) { router.push('/auth/login'); return; }
    if (!loading && user?.role !== 'ADMIN') { router.push('/dashboard'); return; }
  }, [user, loading, router]);

  useEffect(() => {
    if (user?.role !== 'ADMIN') return;
    adminApi.getUsers()
      .then((res) => setUsers(res.data))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setUsersLoading(false));
  }, [user]);

  const handleRoleChange = async (userId: number, currentRole: string) => {
    const newRole = currentRole === 'ADMIN' ? 'STUDENT' : 'ADMIN';
    if (!confirm(`Change role to ${newRole}?`)) return;
    try {
      const res = await adminApi.updateRole(userId, newRole);
      setUsers((prev) => prev.map((u) => (u.id === userId ? res.data : u)));
      toast.success(`Role updated to ${newRole}`);
    } catch {
      toast.error('Failed to update role');
    }
  };

  const filtered = users.filter(
    (u) =>
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.displayName || '').toLowerCase().includes(search.toLowerCase())
  );

  if (loading || !user || user.role !== 'ADMIN') return null;

  return (
    <>
      <BackgroundOrbs />
      <Navbar />
      <PageWrapper>
        <div className="max-w-5xl mx-auto px-6 py-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
            <p className="text-xs font-mono text-white/25 uppercase tracking-widest mb-2">Admin</p>
            <h1 className="font-display text-4xl font-bold text-white">User Management</h1>
          </motion.div>

          {/* Search */}
          <div className="mb-6">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name or email..."
              className="w-full max-w-md px-4 py-3 input-field rounded-xl text-sm"
            />
          </div>

          {usersLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="glass rounded-xl p-4 h-16 skeleton" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((u, i) => (
                <motion.div
                  key={u.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="glass glass-hover rounded-xl px-5 py-4 flex items-center gap-4"
                >
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center text-xs font-semibold font-mono text-white/50 bg-white/[0.04] flex-shrink-0">
                    {getInitials(u.displayName, u.email)}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white/80 truncate">
                      {u.displayName || u.email}
                    </p>
                    {u.displayName && (
                      <p className="text-xs text-white/30 font-mono truncate">{u.email}</p>
                    )}
                  </div>

                  {/* Role badge */}
                  <Badge variant={u.role === 'ADMIN' ? 'approved' : 'default'}>
                    {u.role}
                  </Badge>

                  {/* Date */}
                  <span className="text-xs text-white/20 font-mono hidden md:block whitespace-nowrap">
                    {formatDate(u.createdAt)}
                  </span>

                  {/* Role toggle */}
                  {u.email !== user.email && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRoleChange(u.id, u.role)}
                      className="text-xs flex-shrink-0"
                    >
                      {u.role === 'ADMIN' ? '→ Student' : '→ Admin'}
                    </Button>
                  )}
                </motion.div>
              ))}

              {filtered.length === 0 && (
                <div className="text-center py-16">
                  <p className="text-white/25 text-sm">No users match your search</p>
                </div>
              )}
            </div>
          )}
        </div>
      </PageWrapper>
    </>
  );
}
