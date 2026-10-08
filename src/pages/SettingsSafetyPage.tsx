import React from 'react';
import { usePatientStore } from '../stores/patientStore';
import { useUIStore } from '../stores/uiStore';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Cpu,
  Database,
  FileCheck,
  Sliders,
  CheckCircle2,
  Lock,
  GitBranch,
  Settings
} from 'lucide-react';
import { Button } from '../components/ui/Button';

export const SettingsSafetyPage: React.FC = () => {
  const { resetToDemoDefaults } = usePatientStore();
  const { activeRole, clinicianName } = useUIStore();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-teal-400" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
              SETTINGS & CLINICAL TRUST CENTER
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Ethical positioning · Deterministic model disclosures · Prototype parameters · Validation roadmap
          </p>
        </div>

        <Button size="sm" variant="outline" onClick={resetToDemoDefaults}>
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
          <span>Reset All Demo Data</span>
        </Button>
      </div>

      {/* 2. SECTION: SAFETY */}
      <div className="p-6 rounded-2xl border border-amber-500/40 bg-amber-950/20 space-y-4 shadow-xl">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300 font-mono">
              SECTION 01 · MANDATORY SAFETY POSITION
            </h2>
            <p className="text-xs text-slate-200 mt-1 leading-relaxed">
              NadiGuard AI is a research and clinical decision-support simulation prototype created exclusively for hackathon evaluation.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-amber-500/20 text-slate-300">
          <div className="space-y-1">
            <span className="font-semibold text-amber-300 block">It is NOT:</span>
            <ul className="list-disc list-inside space-y-0.5 text-slate-400">
              <li>A clinically validated medical device</li>
              <li>A diagnostic software system</li>
              <li>A treatment recommendation engine</li>
              <li>A replacement for licensed clinicians</li>
              <li>A production hospital information system</li>
            </ul>
          </div>

          <div className="space-y-1">
            <span className="font-semibold text-amber-300 block">Decision Support Role:</span>
            <p className="text-slate-400 leading-relaxed">
              NadiGuard supports earlier visibility into rate-of-change trajectory divergence and audits documented response timing. All clinical actions require independent human clinical judgment.
            </p>
          </div>
        </div>
      </div>

      {/* 3. SECTION: DATA & MODEL DISCLOSURE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Data */}
        <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/80 space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <Database className="w-4 h-4 text-teal-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
              SECTION 02 · DATA INTEGRITY
            </h3>
          </div>
          <ul className="text-xs text-slate-300 space-y-1.5 font-mono">
            <li><strong className="text-teal-300">Cohort:</strong> Synthetic demo cases (NG-024, 027, 031, 038)</li>
            <li><strong className="text-teal-300">Privacy:</strong> Zero Personal Health Information (PHI)</li>
            <li><strong className="text-teal-300">Storage:</strong> 100% Client-side browser IndexedDB</li>
            <li><strong className="text-teal-300">Network:</strong> Zero external clinical API dependencies</li>
          </ul>
        </div>

        {/* Model */}
        <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/80 space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <Cpu className="w-4 h-4 text-teal-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
              SECTION 03 · MODEL TRANSPARENCY
            </h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            NadiGuard uses transparent temporal features (Shock Index velocity, pulse pressure narrowing, MAP slope) and deterministic prototype decision logic.
          </p>
          <div className="p-2.5 rounded bg-slate-950 border border-slate-800 text-[11px] font-mono text-teal-300">
            No LLM or black-box neural network is making medical diagnoses or clinical decisions.
          </div>
        </div>
      </div>

      {/* 4. SECTION: PROTOTYPE PARAMETERS */}
      <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/80 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-teal-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
              SECTION 04 · PROTOTYPE CONFIGURATION PARAMETERS
            </h3>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
            DEMO CONFIGURATION · NOT CLINICAL STANDARD
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px]">Shock Index Early Warning Threshold</div>
            <div className="text-sm font-bold text-slate-200 mt-1">SI ≥ 0.90 (Warn) · SI ≥ 1.00 (Critical)</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Norm: 0.55 - 0.70</div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px]">Escalation Debt Scaling Coefficient</div>
            <div className="text-sm font-bold text-slate-200 mt-1">λ = 0.015 per minute overdue</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Formula: ED_t = TR_t × (1 + λD_t)</div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px]">Data Freshness Stale Threshold</div>
            <div className="text-sm font-bold text-slate-200 mt-1">&gt; 30 minutes without confirmed vitals</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Triggers epistemic uncertainty check</div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px]">Critical Data Gap Threshold</div>
            <div className="text-sm font-bold text-slate-200 mt-1">&gt; 45 minutes = UNCERTAIN state</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Never defaults silently to Green</div>
          </div>
        </div>
      </div>

      {/* 5. SECTION: FUTURE VALIDATION ROADMAP */}
      <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/80 space-y-3">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <GitBranch className="w-4 h-4 text-teal-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
            SECTION 05 · ROADMAP TO CLINICAL VALIDATION
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="font-bold text-teal-400 font-mono block">PHASE 1 · BENCHMARKING</span>
            <p className="text-slate-400 text-[11px] leading-snug">
              Retrospective validation against anonymized multi-center maternal registry datasets.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="font-bold text-amber-400 font-mono block">PHASE 2 · HUMAN FACTORS</span>
            <p className="text-slate-400 text-[11px] leading-snug">
              Bedside usability simulation trials with certified midwives in low-resource birthing suites.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="font-bold text-teal-400 font-mono block">PHASE 3 · GOVERNANCE</span>
            <p className="text-slate-400 text-[11px] leading-snug">
              Prospective non-interventional trial, IRB approval, and medical device regulatory filing.
            </p>
          </div>
        </div>

        <div className="pt-2 text-center text-[11px] text-slate-500 font-mono">
          “This prototype is engineered with architectural integrity to build evaluator trust at every layer.”
        </div>
      </div>

    </div>
  );
};
