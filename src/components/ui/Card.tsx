import React from 'react';
import { cn } from '../../lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'subtle' | 'interactive' | 'alert-red' | 'alert-amber';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    const variantStyles = {
      default: 'bg-slate-900/90 border-slate-800/80 text-slate-100 shadow-sm backdrop-blur-sm',
      subtle: 'bg-slate-950/60 border-slate-800/50 text-slate-200',
      interactive: 'bg-slate-900/80 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900 transition-all cursor-pointer shadow-sm',
      'alert-red': 'bg-rose-950/30 border-rose-500/40 text-slate-100 shadow-sm',
      'alert-amber': 'bg-amber-950/30 border-amber-500/40 text-slate-100 shadow-sm'
    };

    return (
      <div
        ref={ref}
        className={cn('rounded-lg border p-4 transition-colors', variantStyles[variant], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => (
  <div className={cn('flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800/60', className)} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ className, children, ...props }) => (
  <h3 className={cn('text-sm font-semibold tracking-wide text-slate-200 uppercase flex items-center gap-2', className)} {...props}>
    {children}
  </h3>
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({ className, children, ...props }) => (
  <p className={cn('text-xs text-slate-400 leading-relaxed', className)} {...props}>
    {children}
  </p>
);
