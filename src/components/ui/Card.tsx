import React from 'react';
import { cn } from '../../lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'subtle' | 'interactive' | 'alert-red' | 'alert-amber';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    const variantStyles = {
      default: 'bg-white border-slate-200 text-slate-900 shadow-sm',
      subtle: 'bg-slate-50/80 border-slate-200 text-slate-800',
      interactive: 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-md transition-all cursor-pointer shadow-sm',
      'alert-red': 'bg-rose-50/50 border-rose-200 text-slate-900 shadow-sm',
      'alert-amber': 'bg-amber-50/50 border-amber-200 text-slate-900 shadow-sm'
    };

    return (
      <div
        ref={ref}
        className={cn('rounded-xl border p-4 transition-colors', variantStyles[variant], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => (
  <div className={cn('flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100', className)} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ className, children, ...props }) => (
  <h3 className={cn('text-sm font-bold tracking-tight text-slate-900 uppercase flex items-center gap-2', className)} {...props}>
    {children}
  </h3>
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({ className, children, ...props }) => (
  <p className={cn('text-xs text-slate-500 leading-relaxed', className)} {...props}>
    {children}
  </p>
);
