import React, { HTMLAttributes } from 'react';
import { cn } from './Button';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'purple';
}

export function Badge({ className, variant = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold border transition-colors',
        variant === 'success' && 'bg-emerald-50 text-emerald-700 border-emerald-200',
        variant === 'warning' && 'bg-amber-50 text-amber-700 border-amber-200',
        variant === 'error'   && 'bg-red-50 text-red-700 border-red-200',
        variant === 'info'    && 'bg-blue-50 text-blue-700 border-blue-200',
        variant === 'neutral' && 'bg-slate-100 text-slate-600 border-slate-200',
        variant === 'purple'  && 'bg-violet-50 text-violet-700 border-violet-200',
        className
      )}
      {...props}
    />
  );
}
