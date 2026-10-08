import React from 'react';
import { DataConfidence } from '../../types';
import { ShieldCheck, ShieldAlert, AlertCircle, Clock } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface DataConfidenceBarProps {
  confidence: DataConfidence;
}

export const DataConfidenceBar: React.FC<DataConfidenceBarProps> = ({ confidence }) => {
  const isUncertain = confidence.verificationStatus === 'UNCERTAIN';

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return 'text-teal-400 bg-teal-500/10 border-teal-500/30';
      case 'STALE':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'INCONSISTENT':
        return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
      case 'MISSING':
      default:
        return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
    }
  };

  return (
    <div className={cn(
      'p-4 rounded-xl border transition-all space-y-3',
      isUncertain
        ? 'bg-purple-950/20 border-purple-500/40'
        : 'bg-slate-900/80 border-slate-800'
    )}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isUncertain ? (
            <ShieldAlert className="w-4 h-4 text-purple-400" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-teal-400" />
          )}
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Data Confidence Engine
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-slate-200 tabular-nums">
            {confidence.overallScore}%
          </span>
          <span
            className={cn(
              'text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border',
              isUncertain
                ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                : confidence.verificationStatus === 'LOW'
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                : confidence.verificationStatus === 'MEDIUM'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-teal-500/20 text-teal-300 border-teal-500/40'
            )}
          >
            {confidence.verificationStatus}
          </span>
        </div>
      </div>

      {/* Progress Bar (ASCII Representation + CSS Bar) */}
      <div className="space-y-1">
        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300',
              isUncertain
                ? 'bg-purple-500'
                : confidence.overallScore >= 80
                ? 'bg-teal-500'
                : 'bg-amber-500'
            )}
            style={{ width: `${confidence.overallScore}%` }}
          />
        </div>
        <div className="text-[10px] font-mono text-slate-500 text-right">
          Uncertainty Margin: ±{(confidence.uncertaintyBandWidth * 100).toFixed(0)}%
        </div>
      </div>

      {/* "WHY?" Variable Breakdown Grid */}
      <div className="space-y-2 pt-1 border-t border-slate-800/80">
        <div className="text-[11px] font-mono uppercase font-bold text-slate-400">
          WHY? VARIABLE STREAM BREAKDOWN:
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
          {confidence.variables?.map((v) => (
            <div
              key={v.name}
              className="p-2 rounded bg-slate-950/70 border border-slate-800/80 flex items-center justify-between"
            >
              <div className="truncate mr-2">
                <span className="text-slate-300">{v.name}</span>
                {v.valueDisplay && (
                  <span className="text-slate-500 text-[10px] block">{v.valueDisplay}</span>
                )}
              </div>
              <span className={cn('text-[9px] px-1.5 py-0.5 rounded border uppercase font-bold', getStatusBadgeColor(v.status))}>
                {v.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Actionable Prompt & Safety Position */}
      {confidence.recommendationPrompt && (
        <div className="p-2.5 rounded bg-slate-950/80 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <span className="leading-snug">{confidence.recommendationPrompt}</span>
        </div>
      )}
    </div>
  );
};
