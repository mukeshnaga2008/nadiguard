import React from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost' | 'clinical';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading = false, children, disabled, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:pointer-events-none disabled:opacity-50 select-none';
    
    const sizeStyles = {
      xs: 'text-[11px] px-2 py-1 rounded gap-1',
      sm: 'text-xs px-2.5 py-1.5 rounded-md gap-1.5',
      md: 'text-xs px-3.5 py-2 rounded-md gap-2',
      lg: 'text-sm px-4 py-2.5 rounded-lg gap-2'
    };

    const variantStyles = {
      primary: 'bg-teal-600 text-white hover:bg-teal-500 shadow-sm active:bg-teal-700',
      secondary: 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700/80 active:bg-slate-800',
      danger: 'bg-rose-600 text-white hover:bg-rose-500 shadow-sm active:bg-rose-700',
      outline: 'border border-slate-700 text-slate-300 hover:bg-slate-800/60 hover:text-white',
      ghost: 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40',
      clinical: 'bg-slate-900 border border-teal-500/40 text-teal-300 hover:bg-teal-950/40 hover:border-teal-400'
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)}
        {...props}
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-2 h-3.5 w-3.5 text-current" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span>Loading...</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
