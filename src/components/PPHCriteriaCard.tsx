import React from 'react';
import { PPHAssessment, PPH_CONFIG } from '../lib/pphCriteria';
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Info,
  Clock,
  HelpCircle,
  FileText
} from 'lucide-react';
import { cn } from '../lib/utils';

interface PPHCriteriaCardProps {
  assessment: PPHAssessment;
  trajectoryTier?: 'GREEN' | 'AMBER' | 'RED' | 'UNCERTAIN';
  trajectoryLabel?: string;
  className?: string;
  onViewProtocol?: () => void;
}

export const PPHCriteriaCard: React.FC<PPHCriteriaCardProps> = ({
  assessment,
  trajectoryTier = 'RED',
  trajectoryLabel = 'Deteriorating trajectory',
  className,
  onViewProtocol
}) => {
  const { status, reasons, evaluatedAt, dataComplete } = assessment;

  // Visual styles for the 3 distinct statuses (YES / NO / REVIEW)
  const statusConfig = {
    YES: {
      title: 'PPH criteria met',
      badgeClass: 'bg-rose-600 text-white border-rose-700',
      containerClass: 'bg-[#fff5f5] border-rose-200 shadow-xs',
      icon: <ShieldAlert className="w-5 h-5 text-rose-600" />,
      textClass: 'text-rose-900',
      pillClass: 'bg-rose-100 text-rose-800 border-rose-300'
    },
    NO: {
      title: 'PPH criteria not currently met',
      badgeClass: 'bg-emerald-600 text-white border-emerald-700',
      containerClass: 'bg-[#f0fdf4] border-emerald-200 shadow-xs',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
      textClass: 'text-emerald-900',
      pillClass: 'bg-emerald-100 text-emerald-800 border-emerald-300'
    },
    REVIEW: {
      title: 'Clinical review required',
      badgeClass: 'bg-amber-500 text-white border-amber-600',
      containerClass: 'bg-[#fffbeb] border-amber-200 shadow-xs',
      icon: <AlertTriangle className="w-5 h-5 text-amber-600" />,
      textClass: 'text-amber-900',
      pillClass: 'bg-amber-100 text-amber-800 border-amber-300'
    }
  }[status];

  return (
    <div
      className={cn(
        'rounded-2xl border p-5 sm:p-6 transition-all text-left space-y-4',
        statusConfig.containerClass,
        className
      )}
    >
      {/* Top Header Row with Config Label */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-black/5 pb-3">
        <div className="flex items-center gap-2">
          {statusConfig.icon}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
              PPH Criteria Assessment
            </h3>
            <p className="text-[11px] text-slate-500 font-medium">
              Objective rule-based threshold evaluation from documented postpartum observations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500 self-start sm:self-auto">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>Evaluated: {evaluatedAt}</span>
        </div>
      </div>

      {/* Main Status Display: Text-First (Do not depend only on colors) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/80 p-4 rounded-xl border border-black/5">
        <div className="space-y-1">
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
            Current PPH Assessment
          </div>
          <div className="flex items-center gap-3">
            <span
              className={cn(
                'text-2xl sm:text-3xl font-black font-mono px-3.5 py-0.5 rounded-lg border tracking-wide uppercase',
                statusConfig.badgeClass
              )}
            >
              {status}
            </span>
            <div>
              <div className="text-sm sm:text-base font-extrabold text-slate-900">
                {statusConfig.title}
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                {status === 'YES'
                  ? 'Criteria satisfied based on quantified loss and vital signs'
                  : status === 'NO'
                  ? 'All observations currently remain within configured physiologic limits'
                  : 'Observations are incomplete, ambiguous, or near surveillance thresholds'}
              </div>
            </div>
          </div>
        </div>

        {/* Distinction Banner: PPH Criteria vs Trajectory Risk */}
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs min-w-[200px] space-y-1">
          <div className="text-[10px] font-bold text-slate-400 uppercase font-mono">
            Dual Clinical Signals
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600 font-medium">PPH Criteria:</span>
            <span className={cn('font-mono font-bold px-1.5 py-0.2 rounded text-[10px] border', statusConfig.pillClass)}>
              {status}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600 font-medium">Trajectory Status:</span>
            <span
              className={cn(
                'font-mono font-bold px-1.5 py-0.2 rounded text-[10px] border uppercase',
                trajectoryTier === 'RED'
                  ? 'bg-rose-100 text-rose-800 border-rose-300'
                  : trajectoryTier === 'AMBER'
                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                  : trajectoryTier === 'GREEN'
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  : 'bg-purple-100 text-purple-800 border-purple-300'
              )}
            >
              {trajectoryTier}
            </span>
          </div>
        </div>
      </div>

      {/* Structured Reasons & Clinical Observations */}
      <div className="space-y-2 text-xs">
        <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
          Clinical Explanation & Evaluated Factors
        </div>
        <ul className="space-y-1.5">
          {reasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-2 text-slate-700 leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 flex-shrink-0" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Urgent Clinical Review Alert Box if Status === YES */}
      {status === 'YES' && (
        <div className="p-4 rounded-xl bg-rose-100/70 border border-rose-300 text-rose-950 space-y-2 text-xs">
          <div className="flex items-center gap-2 font-extrabold text-rose-900 tracking-wide uppercase font-mono">
            <ShieldAlert className="w-4 h-4 text-rose-700" />
            <span>URGENT CLINICAL REVIEW</span>
          </div>
          <div className="space-y-1 pl-6 text-rose-900">
            <p className="font-semibold">Why?</p>
            <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
              <li>Configured postpartum blood-loss criterion met</li>
              <li>Physiological observations are concerning</li>
              <li>Current trajectory requires immediate clinical review</li>
            </ul>
            <div className="pt-2 font-bold text-rose-950 flex items-center justify-between">
              <span>Action: Follow approved clinical escalation protocol.</span>
              {onViewProtocol && (
                <button
                  onClick={onViewProtocol}
                  className="bg-rose-700 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-rose-800 transition-colors"
                >
                  View Care Protocol →
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Clinical Review Box if Status === REVIEW */}
      {status === 'REVIEW' && (
        <div className="p-3.5 rounded-xl bg-amber-100/70 border border-amber-300 text-amber-950 text-xs space-y-1">
          <div className="flex items-center gap-2 font-bold text-amber-900 font-mono">
            <AlertTriangle className="w-4 h-4 text-amber-700" />
            <span>CLINICAL REASSESSMENT RECOMMENDED</span>
          </div>
          <p className="pl-6 text-[11px] leading-relaxed">
            Data is borderline or key measurements are pending. Do not assume the patient is stable solely due to absence of major overt hemorrhage. Repeat vital signs and quantify pad/drape collection.
          </p>
        </div>
      )}

      {/* Bottom Safety Disclaimer & Config Footnote */}
      <div className="pt-2 border-t border-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-slate-500 font-mono">
        <div>
          <span>Major Threshold: ≥ {PPH_CONFIG.bloodLossThresholdMl} mL</span>
          <span className="mx-1.5">·</span>
          <span>Surveillance Threshold: ≥ {PPH_CONFIG.lowerBloodLossThresholdMl} mL + concerning vitals</span>
        </div>
        <div className="text-slate-400 italic font-sans">
          Clinical decision-support prototype • Synthetic simulation data • Not clinically validated • Clinician review required
        </div>
      </div>
    </div>
  );
};
