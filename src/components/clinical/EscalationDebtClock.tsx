import React from 'react';
import { EscalationDebt } from '../../types';
import { Timer, AlertOctagon, Zap } from 'lucide-react';
import { getDebtSeverityBadge, cn } from '../../lib/utils';

export interface EscalationDebtClockProps {
  debt: EscalationDebt;
  onMitigateClick?: () => void;
}

export const EscalationDebtClock: React.FC<EscalationDebtClockProps> = ({
  debt,
  onMitigateClick
}) => {
  const badge = getDebtSeverityBadge(debt.severity);

  return (
    <div className={cn(
      'p-3.5 rounded-lg border transition-all',
      debt.severity === 'CRITICAL'
        ? 'bg-rose-950/25 border-rose-500/50'
        : debt.severity === 'SEVERE'
        ? 'bg-orange-950/20 border-orange-500/40'
        : debt.severity === 'MODERATE'
        ? 'bg-amber-950/20 border-amber-500/40'
        : 'bg-slate-900/80 border-slate-800'
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Timer className={cn('w-4 h-4', debt.totalMinutesOverdue > 0 ? 'text-rose-400' : 'text-slate-400')} />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Escalation Debt Clock
          </span>
        </div>
        <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded uppercase font-mono tracking-wide', badge.bg, badge.text)}>
          {badge.label}
        </span>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-2 my-2 text-center">
        <div className="p-2 rounded bg-slate-950/60 border border-slate-800/80">
          <div className="text-[10px] text-slate-400 uppercase font-mono">Overdue Lag</div>
          <div className="text-base font-bold font-mono text-rose-400 tabular-nums">
            +{debt.totalMinutesOverdue}m
          </div>
        </div>
        <div className="p-2 rounded bg-slate-950/60 border border-slate-800/80">
          <div className="text-[10px] text-slate-400 uppercase font-mono">Debt Index</div>
          <div className="text-base font-bold font-mono text-amber-400 tabular-nums">
            {debt.debtScore}/100
          </div>
        </div>
        <div className="p-2 rounded bg-slate-950/60 border border-slate-800/80">
          <div className="text-[10px] text-slate-400 uppercase font-mono">Risk Multiplier</div>
          <div className="text-base font-bold font-mono text-teal-400 tabular-nums flex items-center justify-center gap-0.5">
            <Zap className="w-3.5 h-3.5 text-teal-400" />
            {debt.compoundingMultiplier}x
          </div>
        </div>
      </div>

      {/* Mitigating Action Banner */}
      <div className="text-[11px] bg-slate-950/80 p-2 rounded border border-slate-800/80 text-slate-300 mt-2 flex items-start justify-between gap-2">
        <div className="flex items-start gap-1.5">
          <AlertOctagon className="w-3.5 h-3.5 text-rose-400 flex-shrink-0 mt-0.5" />
          <span className="leading-snug">{debt.mitigatingActionPending}</span>
        </div>
        {onMitigateClick && debt.totalMinutesOverdue > 0 && (
          <button
            onClick={onMitigateClick}
            className="flex-shrink-0 text-[10px] font-medium text-teal-400 hover:text-teal-300 underline"
          >
            Resolve
          </button>
        )}
      </div>

      {/* Architectural Signature Tagline */}
      <div className="text-[10px] text-slate-500 italic text-right mt-1.5 font-sans">
        “When deterioration outpaces response.”
      </div>
    </div>
  );
};
