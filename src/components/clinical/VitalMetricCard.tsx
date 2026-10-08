import React from 'react';
import { cn } from '../../lib/utils';
import { Activity, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

export interface VitalMetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  normalRange: string;
  delta?: { value: string | number; direction: 'up' | 'down' | 'neutral'; isWorse?: boolean };
  status: 'normal' | 'caution' | 'critical' | 'uncertain';
  icon?: React.ReactNode;
  subtitle?: string;
}

export const VitalMetricCard: React.FC<VitalMetricCardProps> = ({
  label,
  value,
  unit,
  normalRange,
  delta,
  status,
  icon,
  subtitle
}) => {
  const statusBorder = {
    normal: 'border-slate-800 hover:border-teal-500/40 bg-slate-900/80',
    caution: 'border-amber-500/40 bg-amber-950/20 hover:border-amber-500/60',
    critical: 'border-rose-500/50 bg-rose-950/30 hover:border-rose-500/70',
    uncertain: 'border-slate-800 bg-slate-950/40'
  };

  const statusText = {
    normal: 'text-teal-400',
    caution: 'text-amber-400',
    critical: 'text-rose-400',
    uncertain: 'text-slate-400'
  };

  return (
    <div className={cn('p-3.5 rounded-lg border transition-all', statusBorder[status])}>
      {/* Top Header */}
      <div className="flex items-center justify-between text-slate-400 mb-1.5">
        <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider">
          {icon || <Activity className="w-3.5 h-3.5 text-slate-500" />}
          <span>{label}</span>
        </div>
        <span className="text-[10px] text-slate-500 font-mono">{normalRange}</span>
      </div>

      {/* Primary Value */}
      <div className="flex items-baseline justify-between mt-1">
        <div className="flex items-baseline gap-1">
          <span className={cn('text-2xl font-bold font-mono tracking-tight tabular-nums', statusText[status])}>
            {value}
          </span>
          {unit && <span className="text-xs text-slate-400 font-mono">{unit}</span>}
        </div>

        {/* Delta Indicator */}
        {delta && (
          <div
            className={cn(
              'flex items-center text-[11px] font-mono font-medium',
              delta.isWorse ? 'text-rose-400' : 'text-teal-400'
            )}
          >
            {delta.direction === 'up' && <ArrowUpRight className="w-3.5 h-3.5" />}
            {delta.direction === 'down' && <ArrowDownRight className="w-3.5 h-3.5" />}
            {delta.direction === 'neutral' && <Minus className="w-3.5 h-3.5" />}
            <span>{delta.value}</span>
          </div>
        )}
      </div>

      {/* Subtitle / Clinical Note */}
      {subtitle && (
        <div className="mt-1 text-[10px] text-slate-400 line-clamp-1 border-t border-slate-800/60 pt-1">
          {subtitle}
        </div>
      )}
    </div>
  );
};
