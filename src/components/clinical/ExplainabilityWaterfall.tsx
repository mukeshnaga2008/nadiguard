import React from 'react';
import { ExplainabilityFactor } from '../../types';
import { ArrowUpRight, ArrowDownRight, HelpCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface ExplainabilityWaterfallProps {
  primaryDrivers: ExplainabilityFactor[];
  secondaryDrivers: ExplainabilityFactor[];
}

export const ExplainabilityWaterfall: React.FC<ExplainabilityWaterfallProps> = ({
  primaryDrivers,
  secondaryDrivers
}) => {
  return (
    <div className="p-4 rounded-lg border border-slate-800 bg-slate-900/80">
      <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800/80">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Explainable Risk Attribution
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Deterministic causal weights contributing to trajectory classification
          </p>
        </div>
        <HelpCircle className="w-4 h-4 text-slate-500" />
      </div>

      {/* Driver List */}
      <div className="space-y-3">
        {primaryDrivers.map((driver) => (
          <div key={driver.id} className="p-2.5 rounded bg-slate-950/60 border border-slate-800/80">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                {driver.direction === 'ELEVATING' ? (
                  <ArrowUpRight className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5 text-teal-400" />
                )}
                {driver.factor}
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                Weight: {(driver.weight * 100).toFixed(0)}%
              </span>
            </div>

            {/* Weight Bar */}
            <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden my-1.5">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-300',
                  driver.direction === 'ELEVATING' ? 'bg-rose-500' : 'bg-teal-500'
                )}
                style={{ width: `${driver.weight * 100}%` }}
              />
            </div>

            {/* Clinical Rationale */}
            <p className="text-[11px] text-slate-400 leading-snug">
              {driver.clinicalRationale}
            </p>
          </div>
        ))}

        {secondaryDrivers.length > 0 && (
          <div className="pt-2 border-t border-slate-800/60">
            <div className="text-[11px] font-medium uppercase text-slate-400 mb-2">
              Contributing Secondary Indicators
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {secondaryDrivers.map((driver) => (
                <div key={driver.id} className="p-2 rounded bg-slate-950/40 border border-slate-800/50 text-[11px]">
                  <div className="font-medium text-slate-300 flex items-center justify-between">
                    <span className="truncate">{driver.factor}</span>
                    <span className="font-mono text-slate-500">{(driver.weight * 100).toFixed(0)}%</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">
                    {driver.clinicalRationale}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
