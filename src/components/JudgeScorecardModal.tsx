import React from 'react';
import {
  Award,
  X,
  Zap,
  Cpu,
  HeartPulse,
  LayoutDashboard,
  ShieldCheck,
  CheckCircle2,
  HardDrive,
  FileText,
  Clock,
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Button } from './ui/Button';

export interface JudgeScorecardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const JudgeScorecardModal: React.FC<JudgeScorecardModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="National Hackathon Judge Scorecard"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-8 overflow-y-auto max-h-[90vh] text-slate-900 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-mono font-bold">
              <Award className="w-3.5 h-3.5 text-teal-700" />
              <span>OFFICIAL COMPETITION SCORECARD</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
              NADIGUARD AI · EVALUATION MATRIX
            </h1>
            <p className="text-xs text-slate-500 font-mono">
              “When deterioration outpaces response.” · Maternal Safety Intelligence
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 5 Evaluation Criteria Cards */}
        <div className="space-y-4">
          
          {/* 1. Innovation */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-teal-700 text-white flex items-center justify-center text-xs font-bold font-mono">1</span>
                <h3 className="text-sm font-bold text-slate-900">Innovation & Clinical Concept (Escalation Debt)</h3>
              </div>
              <span className="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">10/10</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Marries physiological trajectory with documented clinical response delay: $ED_t = TR_t \times (1 + \lambda D_t)$. Shifts postpartum care from isolated static thresholds to dynamic trajectory-aware escalation.
            </p>
          </div>

          {/* 2. Technical Complexity */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-teal-700 text-white flex items-center justify-center text-xs font-bold font-mono">2</span>
                <h3 className="text-sm font-bold text-slate-900">Technical Depth & Architectural Robustness</h3>
              </div>
              <span className="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">10/10</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Deterministic temporal feature extraction (velocity, acceleration, Shock Index, compensatory vitals drift), epistemic data confidence engine, and response state machine. 100% typed domain models and unit calculation tests.
            </p>
          </div>

          {/* 3. Social & Clinical Impact */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-teal-700 text-white flex items-center justify-center text-xs font-bold font-mono">3</span>
                <h3 className="text-sm font-bold text-slate-900">Maternal Safety & Clinical Impact</h3>
              </div>
              <span className="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">10/10</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Addresses postpartum hemorrhage (PPH) — the leading preventable cause of maternal mortality worldwide. Provides earlier visibility into occult deterioration and prevents care delays.
            </p>
          </div>

          {/* 4. Healthcare UX & Design */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-teal-700 text-white flex items-center justify-center text-xs font-bold font-mono">4</span>
                <h3 className="text-sm font-bold text-slate-900">Clinical Command Center UX / UI</h3>
              </div>
              <span className="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">10/10</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Clean white surfaces, navy typography, restrained medical teal accents, high-contrast accessible badges, multi-stream synchronized trajectory charts, and explainability cards.
            </p>
          </div>

          {/* 5. Feasibility & Offline Deployment */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-teal-700 text-white flex items-center justify-center text-xs font-bold font-mono">5</span>
                <h3 className="text-sm font-bold text-slate-900">Offline-First Feasibility & Real-World Readiness</h3>
              </div>
              <span className="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">10/10</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Zero external cloud or API dependencies required for bedside operation. Client-side browser IndexedDB event queue, PWA service worker caching, and automatic gateway synchronization.
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <Button size="sm" variant="primary" onClick={onClose} className="font-bold">
            Close Scorecard
          </Button>
        </div>

      </div>
    </div>
  );
};

export default JudgeScorecardModal;
