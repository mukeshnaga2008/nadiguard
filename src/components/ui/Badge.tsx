import React from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'outline' | 'teal' | 'amber' | 'rose' | 'slate' | 'blue';
  size?: 'xs' | 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  size = 'sm',
  children,
  ...props
}) => {
  const sizeStyles = {
    xs: 'text-[10px] px-1.5 py-0.5 rounded font-medium tracking-wide',
    sm: 'text-[11px] px-2 py-0.5 rounded-md font-medium tracking-wide',
    md: 'text-xs px-2.5 py-1 rounded-md font-medium tracking-wide'
  };

  const variantStyles = {
    default: 'bg-slate-800 text-slate-300 border border-slate-700/80',
    outline: 'border border-slate-700 text-slate-400 bg-transparent',
    teal: 'bg-teal-500/15 text-teal-300 border border-teal-500/30',
    amber: 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
    rose: 'bg-rose-500/15 text-rose-300 border border-rose-500/30',
    slate: 'bg-slate-900 text-slate-400 border border-slate-800',
    blue: 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 uppercase select-none transition-colors',
        sizeStyles[size],
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
