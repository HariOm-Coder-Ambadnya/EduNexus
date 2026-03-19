'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import Navbar from '@/components/layout/Navbar';
import PageWrapper from '@/components/layout/PageWrapper';
import BackgroundOrbs from '@/components/layout/BackgroundOrbs';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { adminApi } from '@/lib/api';
import { formatDate, getInitials } from '@/lib/utils';
import type { Resource, User } from '@/types';
import toast from 'react-hot-toast';

type Section = 'overview' | 'pending' | 'resources' | 'users';

const RESOURCE_TYPE_LABEL: Record<string, string> = {
  NOTES: 'Notes',
  PREVIOUS_YEAR_PAPER: 'PYQ',
  REFERENCE_LINK: 'Ref',
};

function StatusDot({ status }: { status: string }) {
  const colors: Record<string, string> = {
    APPROVED: 'bg-emerald-400',
    PENDING: 'bg-amber-400',
    REJECTED: 'bg-red-400',
  };
  return <span className={`inline-block w-1.5 h-1.5 rounded-full ${colors[status] || 'bg-white/30'}`} />;
}

export default function AdminDashboardPage() {
  const { user, loading } = useAuthStore();
  const router = useRouter();

  const [section, setSection] = useState<Section>('overview');
  const [pending, setPending] = useState<Resource[]>([]);
  const [allResources, setAllResources] = useState<Resource[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const [resourceSearch, setResourceSearch] = useState('');
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    if (!loading && !user) { router.push('/auth/login'); return; }
    if (!loading && user?.role !== 'ADMIN') { router.push('/dashboard'); return; }
  }, [user, loading, router]);

  const fetchAll = useCallback(async () => {
    if (!user || user.role !== 'ADMIN') return;
    setDataLoading(true);
    try {
      const [pRes, aRes, uRes] = await Promise.all([
        adminApi.getPending(),
        adminApi.getAll(),
        adminApi.getUsers(),
      ]);
      setPending(pRes.data);
      setAllResources(aRes.data);
      setUsers(uRes.data);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setDataLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleApprove = async (id: number) => {
    setActionLoading(id);
    try {
      await adminApi.approve(id);
      toast.success('Resource approved ✓');
      fetchAll();
    } catch { toast.error('Failed to approve'); }
    finally { setActionLoading(null); }
  };

  const handleReject = async (id: number) => {
    setActionLoading(id);
    try {
      await adminApi.reject(id);
      toast.success('Resource rejected');
      fetchAll();
    } catch { toast.error('Failed to reject'); }
    finally { setActionLoading(null); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Permanently delete this resource?')) return;
    setActionLoading(id);
    try {
      await adminApi.delete(id);
      toast.success('Deleted');
      fetchAll();
    } catch { toast.error('Failed to delete'); }
    finally { setActionLoading(null); }
  };

  const handleRoleChange = async (userId: number, currentRole: string) => {
    const newRole = currentRole === 'ADMIN' ? 'STUDENT' : 'ADMIN';
    if (!confirm(`Change role to ${newRole}?`)) return;
    try {
      const res = await adminApi.updateRole(userId, newRole);
      setUsers((prev) => prev.map((u) => (u.id === userId ? res.data : u)));
      toast.success(`Role updated to ${newRole}`);
    } catch { toast.error('Failed to update role'); }
  };

  if (loading || !user || user.role !== 'ADMIN') return null;

  const approved = allResources.filter((r) => r.status === 'APPROVED');
  const rejected = allResources.filter((r) => r.status === 'REJECTED');
  const filteredResources = allResources.filter((r) =>
    r.title.toLowerCase().includes(resourceSearch.toLowerCase()) ||
    r.subject.toLowerCase().includes(resourceSearch.toLowerCase())
  );
  const filteredUsers = users.filter((u) =>
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    (u.displayName || '').toLowerCase().includes(userSearch.toLowerCase())
  );

  const navItems: { id: Section; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'pending', label: 'Pending', count: pending.length },
    { id: 'resources', label: 'Resources', count: allResources.length },
    { id: 'users', label: 'Users', count: users.length },
  ];

  return (
    <>
      <BackgroundOrbs />
      <Navbar />
      <PageWrapper>
        <div className="max-w-7xl mx-auto px-6 py-12">

          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-white/25 uppercase tracking-widest mb-2">
                  Admin Panel
                </p>
                <h1 className="font-display text-4xl md:text-5xl font-bold text-white">Control Center</h1>
              </div>
              <button
                onClick={fetchAll}
                className="glass glass-hover px-4 py-2 rounded-lg text-xs font-mono text-white/40 hover:text-white/70 transition-all"
              >
                ↺ Refresh
              </button>
            </div>
          </motion.div>

          {/* Stat Cards */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8"
          >
            {[
              { label: 'Pending', value: pending.length, accent: pending.length > 0 ? 'text-amber-300' : 'text-white/70', onClick: () => setSection('pending') },
              { label: 'Approved', value: approved.length, accent: 'text-emerald-300', onClick: () => setSection('resources') },
              { label: 'Total Resources', value: allResources.length, accent: 'text-white', onClick: () => setSection('resources') },
              { label: 'Users', value: users.length, accent: 'text-white/70', onClick: () => setSection('users') },
            ].map((stat, i) => (
              <motion.button
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.06 }}
                onClick={stat.onClick}
                className="glass glass-hover rounded-xl p-5 text-left cursor-pointer"
              >
                <p className="text-xs font-mono text-white/30 uppercase tracking-widest mb-2">{stat.label}</p>
                <p className={`font-display text-3xl font-bold ${stat.accent}`}>
                  {dataLoading ? '—' : stat.value}
                </p>
              </motion.button>
            ))}
          </motion.div>

          {/* Section Nav */}
          <div className="flex gap-1 mb-8 p-1 glass rounded-xl w-fit">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${section === item.id
                    ? 'bg-white text-black'
                    : 'text-white/40 hover:text-white/70'
                  }`}
              >
                {item.label}
                {item.count !== undefined && item.count > 0 && (
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${section === item.id ? 'bg-black/10 text-black/60' : 'bg-white/10 text-white/40'
                    }`}>
                    {item.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Section Content */}
          <AnimatePresence mode="wait">

            {/* OVERVIEW */}
            {section === 'overview' && (
              <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Recent Pending */}
                  <div className="glass rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xs font-mono text-white/30 uppercase tracking-widest">Needs Review</h2>
                      <button onClick={() => setSection('pending')} className="text-xs text-white/30 hover:text-white/60 font-mono transition-colors">
                        View all →
                      </button>
                    </div>
                    {dataLoading ? (
                      <div className="space-y-2">
                        {[1, 2, 3].map(i => <div key={i} className="h-12 skeleton rounded-lg" />)}
                      </div>
                    ) : pending.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10">
                        <span className="text-3xl mb-2">✓</span>
                        <p className="text-white/25 text-sm">All clear! No pending items.</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {pending.slice(0, 5).map((r) => (
                          <div key={r.id} className="flex items-center gap-3 p-3 rounded-lg bg-white/[0.03] hover:bg-white/[0.05] transition-colors">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-white/70 truncate">{r.title}</p>
                              <p className="text-xs text-white/30 font-mono">{r.subject} · Sem {r.semester}</p>
                            </div>
                            <div className="flex gap-1 flex-shrink-0">
                              <button
                                onClick={() => handleApprove(r.id)}
                                disabled={actionLoading === r.id}
                                className="px-2 py-1 text-[11px] font-mono bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded transition-colors"
                              >
                                ✓
                              </button>
                              <button
                                onClick={() => handleReject(r.id)}
                                disabled={actionLoading === r.id}
                                className="px-2 py-1 text-[11px] font-mono bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded transition-colors"
                              >
                                ✕
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Recent Users */}
                  <div className="glass rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xs font-mono text-white/30 uppercase tracking-widest">Recent Users</h2>
                      <button onClick={() => setSection('users')} className="text-xs text-white/30 hover:text-white/60 font-mono transition-colors">
                        View all →
                      </button>
                    </div>
                    {dataLoading ? (
                      <div className="space-y-2">
                        {[1, 2, 3].map(i => <div key={i} className="h-12 skeleton rounded-lg" />)}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {users.slice(0, 5).map((u) => (
                          <div key={u.id} className="flex items-center gap-3 p-3 rounded-lg bg-white/[0.03]">
                            <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-xs font-semibold font-mono text-white/50 bg-white/[0.04] flex-shrink-0">
                              {getInitials(u.displayName, u.email)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-white/70 truncate">{u.displayName || u.email}</p>
                              <p className="text-xs text-white/30 font-mono truncate">{u.email}</p>
                            </div>
                            <Badge variant={u.role === 'ADMIN' ? 'approved' : 'default'}>{u.role}</Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quick Stats */}
                  <div className="glass rounded-2xl p-6 md:col-span-2">
                    <h2 className="text-xs font-mono text-white/30 uppercase tracking-widest mb-4">Resource Breakdown</h2>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { label: 'Notes', count: allResources.filter(r => r.type === 'NOTES').length, color: 'bg-blue-400' },
                        { label: 'PYQ Papers', count: allResources.filter(r => r.type === 'PREVIOUS_YEAR_PAPER').length, color: 'bg-purple-400' },
                        { label: 'References', count: allResources.filter(r => r.type === 'REFERENCE_LINK').length, color: 'bg-amber-400' },
                      ].map((item) => (
                        <div key={item.label} className="bg-white/[0.03] rounded-xl p-4">
                          <div className={`w-2 h-2 rounded-full ${item.color} mb-3`} />
                          <p className="font-display text-2xl font-bold text-white">{dataLoading ? '—' : item.count}</p>
                          <p className="text-xs text-white/30 font-mono mt-1">{item.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* PENDING */}
            {section === 'pending' && (
              <motion.div key="pending" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="space-y-3">
                  {dataLoading ? (
                    Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-20 skeleton rounded-xl" />)
                  ) : pending.length === 0 ? (
                    <div className="glass rounded-2xl flex flex-col items-center justify-center py-24">
                      <span className="text-4xl mb-3">🎉</span>
                      <p className="text-white/40 text-sm">No pending resources — all caught up!</p>
                    </div>
                  ) : pending.map((r, i) => (
                    <motion.div
                      key={r.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="glass rounded-xl px-5 py-4 flex items-center gap-4"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm text-white/80 font-medium truncate">{r.title}</p>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 border border-white/10 text-white/30 rounded flex-shrink-0">
                            {RESOURCE_TYPE_LABEL[r.type]}
                          </span>
                        </div>
                        <p className="text-xs text-white/30 font-mono">{r.subject} · Sem {r.semester} · {r.uploadedByEmail}</p>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <a
                          href={r.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 text-xs font-mono glass glass-hover rounded-lg text-white/50 hover:text-white transition-colors"
                        >
                          Preview ↗
                        </a>
                        <button
                          onClick={() => handleApprove(r.id)}
                          disabled={actionLoading === r.id}
                          className="px-3 py-1.5 text-xs font-mono bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-lg transition-colors disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(r.id)}
                          disabled={actionLoading === r.id}
                          className="px-3 py-1.5 text-xs font-mono bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ALL RESOURCES */}
            {section === 'resources' && (
              <motion.div key="resources" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="mb-4">
                  <input
                    type="text"
                    value={resourceSearch}
                    onChange={(e) => setResourceSearch(e.target.value)}
                    placeholder="Search by title or subject..."
                    className="w-full max-w-md px-4 py-2.5 input-field rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-2">
                  {dataLoading ? (
                    Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 skeleton rounded-xl" />)
                  ) : filteredResources.length === 0 ? (
                    <div className="text-center py-16 text-white/25 text-sm">No resources found</div>
                  ) : filteredResources.map((r, i) => (
                    <motion.div
                      key={r.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className="glass glass-hover rounded-xl px-5 py-3.5 flex items-center gap-4"
                    >
                      <StatusDot status={r.status} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white/75 truncate">{r.title}</p>
                        <p className="text-xs text-white/30 font-mono">{r.subject} · Sem {r.semester}</p>
                      </div>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 border border-white/10 text-white/30 rounded flex-shrink-0 hidden md:block">
                        {RESOURCE_TYPE_LABEL[r.type]}
                      </span>
                      <span className="text-xs text-white/20 font-mono flex-shrink-0 hidden md:block">
                        {formatDate(r.createdAt)}
                      </span>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <a
                          href={r.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 text-[11px] font-mono glass glass-hover rounded-lg text-white/40 hover:text-white transition-colors"
                        >
                          ↗
                        </a>
                        {r.status === 'PENDING' && (
                          <button
                            onClick={() => handleApprove(r.id)}
                            disabled={actionLoading === r.id}
                            className="px-2.5 py-1 text-[11px] font-mono bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-lg transition-colors"
                          >✓</button>
                        )}
                        <button
                          onClick={() => handleDelete(r.id)}
                          disabled={actionLoading === r.id}
                          className="px-2.5 py-1 text-[11px] font-mono bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors disabled:opacity-50"
                        >🗑</button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* USERS */}
            {section === 'users' && (
              <motion.div key="users" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="mb-4">
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search users by name or email..."
                    className="w-full max-w-md px-4 py-2.5 input-field rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-2">
                  {dataLoading ? (
                    Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 skeleton rounded-xl" />)
                  ) : filteredUsers.length === 0 ? (
                    <div className="text-center py-16 text-white/25 text-sm">No users found</div>
                  ) : filteredUsers.map((u, i) => (
                    <motion.div
                      key={u.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="glass glass-hover rounded-xl px-5 py-4 flex items-center gap-4"
                    >
                      <div className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center text-xs font-semibold font-mono text-white/50 bg-white/[0.04] flex-shrink-0">
                        {getInitials(u.displayName, u.email)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white/80 truncate">{u.displayName || u.email}</p>
                        {u.displayName && (
                          <p className="text-xs text-white/30 font-mono truncate">{u.email}</p>
                        )}
                      </div>
                      <Badge variant={u.role === 'ADMIN' ? 'approved' : 'default'}>{u.role}</Badge>
                      <span className="text-xs text-white/20 font-mono hidden md:block whitespace-nowrap">
                        {formatDate(u.createdAt)}
                      </span>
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
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </PageWrapper>
    </>
  );
}
