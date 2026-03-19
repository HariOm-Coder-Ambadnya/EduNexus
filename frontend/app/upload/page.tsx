'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import Navbar from '@/components/layout/Navbar';
import PageWrapper from '@/components/layout/PageWrapper';
import BackgroundOrbs from '@/components/layout/BackgroundOrbs';
import ResourceGrid from '@/components/resources/ResourceGrid';
import Button from '@/components/ui/Button';
import { resourceApi } from '@/lib/api';
import type { Resource, ResourceType } from '@/types';
import { SUBJECTS_BY_SEMESTER } from '@/types';
import toast from 'react-hot-toast';

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function UploadPage() {
  const { user, loading } = useAuthStore();
  const router = useRouter();

  const [form, setForm] = useState({
    title: '',
    description: '',
    semester: 1,
    subject: '',
    type: 'NOTES' as ResourceType,
    fileUrl: '',
    externalLink: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [useLocalFile, setUseLocalFile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [myUploads, setMyUploads] = useState<Resource[]>([]);
  const [uploadsLoading, setUploadsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'upload' | 'my-uploads'>('upload');

  const subjects = SUBJECTS_BY_SEMESTER[form.semester] || [];

  useEffect(() => {
    if (!loading && !user) router.push('/auth/login');
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    resourceApi.getMyUploads()
      .then((res) => setMyUploads(res.data))
      .catch(() => { })
      .finally(() => setUploadsLoading(false));
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fileUrl.trim()) {
      toast.error('Please provide a link to your resource');
      return;
    }
    if (!form.subject) {
      toast.error('Please select a subject');
      return;
    }

    setSubmitting(true);
    try {
      let finalFileUrl = form.fileUrl;

      if (useLocalFile && file) {
        const uploadRes = await resourceApi.uploadFile(file);
        finalFileUrl = uploadRes.data.url;
      }

      if (!finalFileUrl.trim()) {
        toast.error('Please provide a file or link');
        setSubmitting(false);
        return;
      }

      await resourceApi.create({ ...form, fileUrl: finalFileUrl });
      toast.success(
        user?.role === 'ADMIN'
          ? 'Resource published!'
          : 'Submitted! Awaiting admin approval.'
      );
      setForm({ title: '', description: '', semester: 1, subject: '', type: 'NOTES', fileUrl: '', externalLink: '' });
      setFile(null);
      const res = await resourceApi.getMyUploads();
      setMyUploads(res.data);
      setActiveTab('my-uploads');
    } catch {
      toast.error('Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return null;

  return (
    <>
      <BackgroundOrbs />
      <Navbar />
      <PageWrapper>
        <div className="max-w-4xl mx-auto px-6 py-12">
          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
            <p className="text-xs font-mono text-white/25 uppercase tracking-widest mb-2">Contribute</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-white">Share Resource</h1>
            {user.role === 'STUDENT' && (
              <p className="text-sm text-white/30 mt-2">Your submission will be reviewed before publishing.</p>
            )}
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-4 mb-8 border-b border-white/[0.07]">
            {['upload', 'my-uploads'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as 'upload' | 'my-uploads')}
                className={`pb-3 text-sm font-medium capitalize transition-all duration-200 relative ${activeTab === tab ? 'text-white' : 'text-white/30 hover:text-white/60'
                  }`}
              >
                {tab.replace('-', ' ')}
                {activeTab === tab && (
                  <motion.div
                    layoutId="upload-tab"
                    className="absolute bottom-0 left-0 right-0 h-px bg-white"
                  />
                )}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'upload' && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="glass rounded-xl p-6 mb-8 border border-white/[0.07]">
                  <div className="flex gap-4 mb-6 p-1 bg-white/[0.03] rounded-lg w-fit">
                    <button
                      type="button"
                      onClick={() => setUseLocalFile(true)}
                      className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${useLocalFile ? 'bg-white text-black' : 'text-white/40 hover:text-white/60'
                        }`}
                    >
                      Local File
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseLocalFile(false)}
                      className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${!useLocalFile ? 'bg-white text-black' : 'text-white/40 hover:text-white/60'
                        }`}
                    >
                      Paste Link
                    </button>
                  </div>

                  {useLocalFile ? (
                    <div className="space-y-4">
                      <label className="block text-xs text-white/35 mb-1.5 font-mono uppercase tracking-widest">
                        Choose File
                      </label>
                      <div className="relative group">
                        <input
                          type="file"
                          onChange={(e) => setFile(e.target.files?.[0] || null)}
                          className="hidden"
                          id="file-upload"
                        />
                        <label
                          htmlFor="file-upload"
                          className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-xl p-8 cursor-pointer group-hover:border-white/20 transition-all bg-white/[0.02]"
                        >
                          <span className="text-3xl mb-2">📁</span>
                          <span className="text-sm text-white/60">
                            {file ? file.name : 'Click to select or drag and drop'}
                          </span>
                          <span className="text-[10px] text-white/25 mt-1">PDF, DOCX, ZIP (Max 50MB)</span>
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs text-white/35 mb-1.5 font-mono uppercase tracking-widest">
                        Resource Link *
                      </label>
                      <input
                        type="url"
                        value={form.fileUrl}
                        onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
                        placeholder="https://drive.google.com/..."
                        className="w-full px-4 py-3 input-field rounded-xl text-sm"
                      />
                    </div>
                  )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* External link input */}

                  {/* External link input */}
                  <div>
                    <label className="block text-xs text-white/35 mb-1.5 font-mono uppercase tracking-widest">
                      External Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={form.externalLink}
                      onChange={(e) => setForm({ ...form, externalLink: e.target.value })}
                      placeholder="https://quizziz.com/... or https://youtube.com/..."
                      className="w-full px-4 py-3 input-field rounded-xl text-sm"
                    />
                  </div>

                  {/* Form fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-xs text-white/35 mb-1.5 font-mono uppercase tracking-widest">Title *</label>
                      <input
                        type="text"
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        placeholder="e.g. Unit 4 Complete Notes — Operating Systems"
                        required
                        className="w-full px-4 py-3 input-field rounded-xl text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-white/35 mb-1.5 font-mono uppercase tracking-widest">Semester *</label>
                      <select
                        value={form.semester}
                        onChange={(e) => setForm({ ...form, semester: parseInt(e.target.value), subject: '' })}
                        className="w-full px-4 py-3 input-field rounded-xl text-sm appearance-none cursor-pointer"
                      >
                        {SEMESTERS.map((s) => (
                          <option key={s} value={s} className="bg-[#111]">Semester {s}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-white/35 mb-1.5 font-mono uppercase tracking-widest">Subject *</label>
                      <select
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        className="w-full px-4 py-3 input-field rounded-xl text-sm appearance-none cursor-pointer"
                        required
                      >
                        <option value="" className="bg-[#111]">Select subject</option>
                        {subjects.map((s) => (
                          <option key={s} value={s} className="bg-[#111]">{s}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-white/35 mb-1.5 font-mono uppercase tracking-widest">Resource Type *</label>
                      <select
                        value={form.type}
                        onChange={(e) => setForm({ ...form, type: e.target.value as ResourceType })}
                        className="w-full px-4 py-3 input-field rounded-xl text-sm appearance-none cursor-pointer"
                      >
                        <option value="NOTES" className="bg-[#111]">Notes</option>
                        <option value="PREVIOUS_YEAR_PAPER" className="bg-[#111]">Previous Year Paper</option>
                        <option value="REFERENCE_LINK" className="bg-[#111]">Reference Link</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs text-white/35 mb-1.5 font-mono uppercase tracking-widest">Description</label>
                      <textarea
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        placeholder="Brief description of what this resource covers..."
                        rows={3}
                        className="w-full px-4 py-3 input-field rounded-xl text-sm resize-none"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={submitting}
                    className="w-full py-4"
                  >
                    {user.role === 'ADMIN' ? 'Publish Resource' : 'Submit for Approval'}
                  </Button>
                </form>
              </motion.div>
            )}

            {activeTab === 'my-uploads' && (
              <motion.div
                key="my-uploads"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <ResourceGrid
                  resources={myUploads}
                  loading={uploadsLoading}
                  emptyMessage="You haven't submitted anything yet"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </PageWrapper>
    </>
  );
}
