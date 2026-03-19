import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center font-medium transition-all duration-200 focus-visible:outline-none disabled:opacity-40 disabled:cursor-not-allowed select-none';

    const variants = {
      primary: 'bg-white text-black hover:bg-white/90 active:scale-[0.98]',
      ghost: 'text-white/60 hover:text-white hover:bg-white/[0.06] active:bg-white/[0.1]',
      danger: 'bg-white/[0.06] text-white/70 hover:bg-red-500/20 hover:text-red-300 border border-white/10',
      outline: 'border border-white/15 text-white/70 hover:border-white/30 hover:text-white hover:bg-white/[0.04]',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-xs rounded-md gap-1.5',
      md: 'px-4 py-2 text-sm rounded-lg gap-2',
      lg: 'px-6 py-3 text-sm rounded-lg gap-2',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {loading ? (
          <>
            <span className="w-3.5 h-3.5 border border-current border-t-transparent rounded-full animate-spin" />
            <span>Loading...</span>
          </>
        ) : children}
      </button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
