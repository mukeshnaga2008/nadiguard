import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import { useAlertStore } from '../stores/alertStore';
import {
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  Clock,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Info,
  Check,
  User,
  ChevronRight
} from 'lucide-react';
import { cn } from '../lib/utils';

export const EscalationResponsePage: React.FC = () => {
  const navigate = useNavigate();
  const { patients } = usePatientStore();
  const { alerts } = useAlertStore();

  const [activeStep, setActiveStep] = useState(3); // 1-based, 3 is Overdue

  return (
    <div className="space-y-6 text-left selection:bg-teal-500/20 max-w-4xl mx-auto">
      
      {/* Top Navigation & Step Title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/patient/NG-024')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Back to Patient Trajectory"
          >
            <ArrowLeft className="w-5 h-5 text-[#0e2a47]" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-[#0e2a47] tracking-tight">
              Escalation & Response
            </h2>
            <p className="text-xs text-slate-500">
              When deterioration outpaces response · Closed-loop accountability
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/protocol')}
          className="bg-[#102a43] hover:bg-[#0c1f35] text-white py-2 px-4 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm"
        >
          <span>Protocol Fidelity</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* ========================================================= */}
      {/* 1. HERO ESCALATION DEBT CARD MATCHING IMAGE 2 */}
      {/* ========================================================= */}
      <div className="bg-[#fff5f5] border border-[#fed7d7] rounded-2xl p-6 shadow-xs space-y-4">
        
        {/* Top Header Row with Badge */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0e2a47] uppercase tracking-wider font-mono">
            Escalation Debt
          </h3>
          <span className="text-[10px] font-mono font-bold text-rose-600 bg-rose-100/80 px-2.5 py-0.5 rounded border border-rose-200 uppercase tracking-widest self-start sm:self-auto">
            CONCEPTUAL PROTOTYPE METRIC · NOT CLINICALLY VALIDATED
          </span>
        </div>

        {/* Big Metric + History */}
        <div className="space-y-1">
          <div className="text-5xl sm:text-6xl font-extrabold text-rose-600 font-mono tracking-tight flex items-baseline gap-2">
            <span>84</span>
            <span className="text-3xl text-rose-500">↑</span>
          </div>
          <div className="text-xs font-mono font-medium text-rose-500 flex items-center gap-2 pt-1">
            <span>48</span>
            <span>→</span>
            <span>67</span>
            <span>→</span>
            <span className="font-bold text-rose-700">84</span>
            <span className="text-slate-400 font-sans ml-2">(Accumulating over last 16 minutes)</span>
          </div>
        </div>

      </div>

      {/* ========================================================= */}
      {/* 2. THREE METRIC TILES MATCHING IMAGE 2 */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Tile 1: Trajectory Risk */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="text-xs font-semibold text-slate-500">
            Trajectory Risk <span className="text-rose-500">*</span>
          </div>
          <div className="text-3xl font-extrabold text-[#0e2a47] font-mono">
            72
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            Physiologic velocity score
          </div>
        </div>

        {/* Tile 2: Response Delay */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="text-xs font-semibold text-slate-500">
            Response Delay
          </div>
          <div className="text-3xl font-extrabold text-[#0e2a47] font-mono">
            +16 min
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            Lag past protocol reassessment
          </div>
        </div>

        {/* Tile 3: Response Status */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="text-xs font-semibold text-slate-500">
            Response Status
          </div>
          <div className="text-xl sm:text-2xl font-bold text-rose-600">
            Reassessment Overdue
          </div>
          <div className="text-[11px] text-rose-500 font-medium font-mono">
            Clock: 04:32 past deadline
          </div>
        </div>

      </div>

      {/* ========================================================= */}
      {/* 3. RESPONSE CHAIN CARD MATCHING IMAGE 2 */}
      {/* ========================================================= */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-[#0e2a47] tracking-tight">
            Response Chain
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            5-Stage Closed-Loop Trace
          </span>
        </div>

        {/* Vertical Chain Items */}
        <div className="space-y-3">
          
          {/* Step 1: Alert Generated */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                <Check className="w-4 h-4 stroke-[3]" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900">Alert Generated</span>
                <span className="text-xs text-slate-400 ml-2 font-mono">09:30</span>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <span className="text-xs font-mono text-slate-500 px-2 py-0.5 rounded bg-white border border-slate-200">
                EVT-001
              </span>
              <span className="text-xs font-semibold text-slate-600 w-24 text-right">
                System
              </span>
            </div>
          </div>

          {/* Step 2: Acknowledged */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                <Check className="w-4 h-4 stroke-[3]" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900">Acknowledged</span>
                <span className="text-xs text-slate-400 ml-2 font-mono">09:31</span>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <span className="text-xs font-mono text-slate-500 px-2 py-0.5 rounded bg-white border border-slate-200">
                EVT-002
              </span>
              <span className="text-xs font-semibold text-slate-600 w-24 text-right">
                Nurse
              </span>
            </div>
          </div>

          {/* Step 3: Reassessment Overdue (HIGHLIGHTED RED IN IMAGE 2) */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-rose-50/70 border border-rose-200 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-rose-600 text-white flex items-center justify-center flex-shrink-0 animate-pulse">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-rose-800">Reassessment Overdue</span>
                <span className="text-xs text-rose-600 ml-2 font-mono font-bold">09:34</span>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <span className="text-xs font-mono font-bold text-rose-700 px-2 py-0.5 rounded bg-rose-100 border border-rose-300">
                EVT-003
              </span>
              <span className="text-xs font-bold text-rose-700 w-24 text-right">
                Nurse
              </span>
            </div>
          </div>

          {/* Step 4: Clinician Notified */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/40 border border-slate-100 opacity-60">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center flex-shrink-0">
                <span className="w-2 h-2 rounded-full bg-slate-400" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-700">Clinician Notified</span>
                <span className="text-xs text-slate-400 ml-2 font-mono">—</span>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <span className="text-xs font-mono text-slate-400 px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                Pending
              </span>
              <span className="text-xs font-semibold text-slate-400 w-24 text-right">
                Doctor
              </span>
            </div>
          </div>

          {/* Step 5: Referral Initiated */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/40 border border-slate-100 opacity-60">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center flex-shrink-0">
                <span className="w-2 h-2 rounded-full bg-slate-400" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-700">Referral Initiated</span>
                <span className="text-xs text-slate-400 ml-2 font-mono">—</span>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <span className="text-xs font-mono text-slate-400 px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                Pending
              </span>
              <span className="text-xs font-semibold text-slate-400 w-24 text-right">
                Referral Team
              </span>
            </div>
          </div>

        </div>

        {/* Bottom Callout Banner matching Image 2 */}
        <div className="bg-sky-50/70 border border-sky-100 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-sky-900 mt-4">
          <Info className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed font-medium">
            <span className="font-bold">Escalation Debt</span> increased because the documented response did not keep pace with the changing trajectory.
          </p>
        </div>

      </div>

      {/* Bottom Action Footer */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={() => navigate('/patient/NG-024')}
          className="text-xs font-semibold text-slate-500 hover:text-slate-800"
        >
          ← Return to Trajectory
        </button>

        <button
          onClick={() => navigate('/protocol')}
          className="bg-[#102a43] hover:bg-[#0c1f35] text-white py-2.5 px-6 rounded-lg text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
        >
          <span>Protocol Fidelity</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
