import React from 'react';
import { 
  ShieldCheck, 
  Stethoscope, 
  FileCheck, 
  Info, 
  Lock,
  Heart
} from 'lucide-react';

export function ClinicalFooter() {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-8 px-4 sm:px-6 lg:px-8 mt-12 text-xs">
      <div className="max-w-7xl mx-auto space-y-4">
        
        {/* Guardrail Ribbon */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-4 border-b border-slate-800">
          
          <div className="flex items-start gap-2.5">
            <Stethoscope className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200 block">Human-in-the-Loop Decision Support</strong>
              <span className="text-[11px] text-slate-400 leading-relaxed">
                NadiGuard AI generates trajectory signals and escalation recommendations. It does not replace clinical judgment or direct patient assessment by licensed practitioners.
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200 block">Guideline-Aligned Protocols</strong>
              <span className="text-[11px] text-slate-400 leading-relaxed">
                Intervention bundles are aligned with WHO Postpartum Hemorrhage E-MOTIVE recommendations, FIGO standards, and National Health Mission (India) FRU protocols.
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <FileCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200 block">Synthetic Simulation Disclosure</strong>
              <span className="text-[11px] text-slate-400 leading-relaxed">
                Demo data, timeline trajectories, and patient MRNs presented in this prototype are synthetic models calibrated for hackathon evaluation and clinical validation trials.
              </span>
            </div>
          </div>

        </div>

        {/* Bottom Credits & Copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-300">NadiGuard AI</span>
            <span>·</span>
            <span>Maternal Trajectory Intelligence Platform</span>
            <span>·</span>
            <span>v2.4 Hackathon Edition</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              <Lock className="w-3 h-3 text-slate-500" />
              HIPAA &amp; ABDM Security Architecture
            </span>
            <span className="text-slate-600">|</span>
            <span>Designed for Zero Preventable Postpartum Mortality</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
