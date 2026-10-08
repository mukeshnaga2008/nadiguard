import React from 'react';
import { 
  ShieldAlert, 
  HelpCircle, 
  FileText, 
  CheckCircle2, 
  ExternalLink, 
  AlertTriangle,
  ArrowRight,
  Stethoscope,
  Info
} from 'lucide-react';
import { SHAP_EXPLAINABILITY, WHO_PPH_BUNDLE } from '../data/clinicalData';

export function ExplainabilityCard({ onAcknowledgeClick, onReferralClick }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-md overflow-hidden">
      
      {/* Credible Clinical Header */}
      <div className="bg-rose-50 border-b border-rose-200/80 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-rose-600 text-white flex items-center justify-center shadow-sm">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-rose-950 tracking-tight">
                Algorithmic Escalation Signal · Tier 2
              </h3>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-rose-200/80 text-rose-900 border border-rose-300 font-bold">
                HIGH CLINICAL PRIORITY
              </span>
            </div>
            <p className="text-xs text-rose-800 font-medium">
              Signal: Evolving Postpartum Hemorrhage Trajectory (Atonic Drift)
            </p>
          </div>
        </div>

        {/* Human-in-the-loop verification badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-rose-200 text-xs text-slate-700 shadow-2xs">
          <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
          <span className="font-semibold text-slate-900">Recommended for Clinical Review</span>
        </div>
      </div>

      <div className="p-5 space-y-5">
        
        {/* Clinically Credible Mandatory Notice */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="text-slate-900">Clinical Protocol Standard:</strong>
            This is an automated decision-support escalation signal, not a definitive diagnosis. 
            All interventions require <strong>bedside clinician verification</strong> and compliance with facility standing orders.
          </div>
        </div>

        {/* Transparent Feature Attribution (SHAP Decomposition) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <span>Why Did NadiGuard Escalate? (Feature Attribution)</span>
            </h4>
            <span className="text-[11px] text-slate-500 font-mono">
              Algorithmic Confidence: 91.4%
            </span>
          </div>

          <div className="space-y-2.5">
            {SHAP_EXPLAINABILITY.map((item, index) => (
              <div key={index} className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5 text-xs">
                <div className="flex items-center justify-between font-medium">
                  <span className="text-slate-900 font-semibold">{item.factor}</span>
                  <span className="text-slate-600 font-mono">{item.value}</span>
                </div>
                
                {/* Weight bar */}
                <div className="flex items-center gap-2 mt-1.5">
                  <div className="flex-1 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-rose-500 h-full rounded-full" 
                      style={{ width: `${item.weight * 2}%` }} 
                    />
                  </div>
                  <span className="text-[11px] font-mono text-rose-700 font-bold shrink-0">
                    +{item.weight}% weight
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 mt-1">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Facility Protocol & WHO E-MOTIVE Care Bundle Recommendations */}
        <div className="pt-2 border-t border-slate-200">
          <div className="flex items-center justify-between mb-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <span>Recommended Facility Protocol (WHO E-MOTIVE Bundle)</span>
            </h4>
            <span className="text-[11px] text-teal-700 font-medium">
              Standing Orders: Sub-District Hospital FRU
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {WHO_PPH_BUNDLE.map((bundle) => (
              <div key={bundle.id} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/60 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="text-slate-900">{bundle.drug}</strong>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 font-medium">
                    {bundle.status}
                  </span>
                </div>
                <div className="text-slate-600 font-mono text-[11px] mt-0.5">
                  Dose: {bundle.dose}
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  {bundle.rationale}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Action Execution CTAs */}
        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] text-slate-500">
            Escalation logged at <strong>10:05 AM</strong> · Care Latency Counter Active
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onReferralClick}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              <span>Review SBAR Handover</span>
            </button>
            <button
              onClick={onAcknowledgeClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Bedside Review &amp; Execute Bundle</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
