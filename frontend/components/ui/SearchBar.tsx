'use client';
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
}

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search resources...',
  className,
  autoFocus,
}: SearchBarProps) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      className={cn(
        'relative group transition-all duration-300',
        className
      )}
    >
      {/* Search icon */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
        <svg
          width="15"
          height="15"
          viewBox="0 0 15 15"
          className={`transition-all duration-200 ${focused ? 'text-white/60' : 'text-white/25'}`}
          fill="none"
        >
          <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2" />
          <line x1="10" y1="10" x2="14" y2="14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </div>

      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={cn(
          'w-full pl-10 pr-10 py-3 input-field rounded-xl text-sm font-body',
          'transition-all duration-300',
          focused
            ? 'bg-white/[0.07] border-white/20 shadow-[0_0_0_1px_rgba(255,255,255,0.06)]'
            : 'bg-white/[0.04] border-white/08'
        )}
      />

      {/* Clear button */}
      <AnimatePresence>
        {value && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => { onChange(''); inputRef.current?.focus(); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-white/30 hover:text-white/60 transition-colors"
          >
            ✕
          </motion.button>
        )}
      </AnimatePresence>

      {/* Focus glow */}
      {focused && (
        <div className="absolute inset-0 rounded-xl pointer-events-none border border-white/[0.12]" />
      )}
    </div>
  );
}
