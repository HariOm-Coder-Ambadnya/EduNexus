import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'pending' | 'approved' | 'rejected' | 'notes' | 'pyq' | 'ref';
  className?: string;
}

export default function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    default: 'border-white/15 text-white/50',
    pending: 'border-white/20 text-white/60 bg-white/[0.04]',
    approved: 'border-white/20 text-white/80 bg-white/[0.06]',
    rejected: 'border-white/10 text-white/30',
    notes: 'border-white/15 text-white/60',
    pyq: 'border-white/15 text-white/60',
    ref: 'border-white/15 text-white/60',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest border rounded-sm',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
