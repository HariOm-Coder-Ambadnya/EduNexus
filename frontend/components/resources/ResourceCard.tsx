'use client';
import { motion } from 'framer-motion';
import { formatDate, getResourceTypeIcon } from '@/lib/utils';
import type { Resource } from '@/types';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { useState } from 'react';
import { resourceApi } from '@/lib/api';
import toast from 'react-hot-toast';

interface ResourceCardProps {
  resource: Resource;
  index?: number;
  onDelete?: (id: number) => void;
  onApprove?: (id: number) => void;
  onReject?: (id: number) => void;
  isAdmin?: boolean;
}

export default function ResourceCard({
  resource,
  index = 0,
  onDelete,
  onApprove,
  onReject,
  isAdmin,
}: ResourceCardProps) {
  const { user: currentUser } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [newLink, setNewLink] = useState(resource.fileUrl);
  const [isUpdating, setIsUpdating] = useState(false);

  const isOwner = currentUser?.uid === resource.uploadedByUid;
  const typeVariant = resource.type === 'NOTES' ? 'notes' : resource.type === 'PREVIOUS_YEAR_PAPER' ? 'pyq' : 'ref';
  const typeLabel = resource.type === 'NOTES' ? 'Notes' : resource.type === 'PREVIOUS_YEAR_PAPER' ? 'PYQ' : 'Reference';
  const icon = getResourceTypeIcon(resource.type);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="glass glass-hover rounded-xl p-5 group flex flex-col gap-3"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge variant={typeVariant}>{icon} {typeLabel}</Badge>
          {resource.status === 'PENDING' && <Badge variant="pending">Pending</Badge>}
          {resource.status === 'REJECTED' && <Badge variant="rejected">Rejected</Badge>}
        </div>
        <span className="text-[10px] font-mono text-white/25 whitespace-nowrap">
          Sem {resource.semester}
        </span>
      </div>

      {/* Title */}
      <h3 className="text-sm font-semibold text-white/90 leading-snug group-hover:text-white transition-colors line-clamp-2">
        {resource.title}
      </h3>

      {/* Subject */}
      <p className="text-xs font-mono text-white/35 truncate">{resource.subject}</p>

      {/* Description */}
      {resource.description && (
        <p className="text-xs text-white/45 leading-relaxed line-clamp-2">
          {resource.description}
        </p>
      )}

      {/* Divider */}
      <div className="divider" />

      {/* Footer */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {!isEditing ? (
              <a
                href={resource.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-black rounded-md hover:bg-white/90 transition-all duration-200 active:scale-95"
              >
                {resource.type === 'REFERENCE_LINK' ? '→ Open' : '↓ Download'}
              </a>
            ) : (
              <div className="flex flex-1 items-center gap-2 min-w-[200px]">
                <input
                  type="url"
                  value={newLink}
                  onChange={(e) => setNewLink(e.target.value)}
                  className="flex-1 bg-white/10 border border-white/10 rounded-md px-2 py-1.5 text-xs text-white focus:outline-none focus:border-white/30"
                  placeholder="Paste new link..."
                />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={async () => {
                    setIsUpdating(true);
                    try {
                      await resourceApi.update(resource.id, {
                        ...resource,
                        fileUrl: newLink,
                      });
                      toast.success('Link updated! Awaiting re-approval.');
                      setIsEditing(false);
                      // In a real app, we'd want to refresh the parent list here
                      window.location.reload();
                    } catch (err) {
                      toast.error('Update failed');
                    } finally {
                      setIsUpdating(false);
                    }
                  }}
                  loading={isUpdating}
                  className="px-2"
                >
                  Save
                </Button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="text-[10px] text-white/40 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            )}

            {!isEditing && resource.externalLink && (
              <a
                href={resource.externalLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-white/10 text-white/50 rounded-md hover:border-white/25 hover:text-white/80 transition-all duration-200"
              >
                ↗ Link
              </a>
            )}
          </div>

          <span className="text-[10px] text-white/20 font-mono hidden sm:block">
            {formatDate(resource.createdAt)}
          </span>
        </div>

        {isOwner && !isAdmin && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="text-[10px] font-mono text-white/30 hover:text-white flex items-center gap-1 self-start transition-colors"
          >
            <span>✎ Edit Link</span>
          </button>
        )}
      </div>

      {/* Admin Actions */}
      {isAdmin && (
        <div className="flex items-center gap-2 pt-1 border-t border-white/[0.05]">
          {resource.status === 'PENDING' && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onApprove?.(resource.id)}
                className="text-white/60 hover:text-white text-xs"
              >
                ✓ Approve
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onReject?.(resource.id)}
                className="text-white/40 hover:text-red-300 text-xs"
              >
                ✕ Reject
              </Button>
            </>
          )}
          {onDelete && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => onDelete?.(resource.id)}
              className="ml-auto text-xs"
            >
              Delete
            </Button>
          )}
        </div>
      )}
    </motion.div>
  );
}
