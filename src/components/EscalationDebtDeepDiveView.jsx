import React from 'react';
import { 
  Flame, 
  Layers, 
  Clock, 
  TrendingUp, 
  ShieldCheck, 
  Activity, 
  AlertTriangle,
  ArrowRight,
  DollarSign,
  HelpCircle,
  FileCheck
} from 'lucide-react';
import { EscalationDebtVisualizer } from './EscalationDebtVisualizer';

export function EscalationDebtDeepDiveView({ currentDebt, onOpenAcknowledgeModal }) {
  return (
    <div className="space-y-6">
      
      {/* Executive Hero */}
      <div className="bg-slate-900 text-white rounded-xl p-6 border border-slate-700 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-600 flex items-center justify-center text-white shadow-md">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Escalation Debt™ Architecture
                </h2>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-500/40">
                  Signature Innovation
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                A quantitative clinical latency metric modeling the compounding risk of delayed therapeutic intervention
              </p>
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-right">
            <span className="text-[10px] text-slate-400 block font-mono uppercase">Current Patient Debt</span>
            <span className="text-2xl font-black font-mono text-rose-400">{currentDebt} units</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Dual-Curve Visualizer */}
      <EscalationDebtVisualizer 
        currentDebt={currentDebt} 
        onActionClick={onOpenAcknowledgeModal}
      />

      {/* 3 Pillars of Escalation Debt Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Card 1: The Mathematical Integral */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
            <Layers className="w-4 h-4 text-teal-600" />
            <span>1. Mathematical Integral</span>
          </div>
          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-mono text-xs text-slate-800 text-center my-2">
            Debt = ∫ [D(t) - R(t)] dt
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Where <strong>D(t)</strong> is the patient deterioration velocity vector (Shock Index + lochia flow) and <strong>R(t)</strong> is verified clinical care delivery. 
            The area between the curves represents irreversible physiologic deficit accumulated during clinical inaction.
          </p>
        </div>

        {/* Card 2: Clinical Morbidity Compounding */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
            <TrendingUp className="w-4 h-4 text-rose-600" />
            <span>2. Non-Linear Morbidity</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Unlike static checklists, Escalation Debt accounts for <strong>physiologic exhaustion</strong>. 
            A patient in hypovolemic shock for 35 minutes depletes clotting factors and develops hypothermia/acidosis, requiring 
            <strong className="text-rose-700"> 2.8× more blood products </strong> than if treated within 10 minutes.
          </p>
        </div>

        {/* Card 3: Facility Health Economics */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
            <FileCheck className="w-4 h-4 text-emerald-600" />
            <span>3. Health Economics</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Early closure of Escalation Debt at the Primary Health Center (PHC/FRU) level reduces catastrophic referrals. 
            A timely <strong>₹450 WHO E-MOTIVE care bundle</strong> prevents secondary surgical laparotomies and tertiary ICU admissions costing ₹35,000–50,000.
          </p>
        </div>

      </div>

      {/* Latency Threshold Matrix */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Escalation Debt Risk &amp; Clinical Action Thresholds
          </h3>
          <span className="text-[11px] text-slate-500 font-mono">Evidence-Based FIGO &amp; WHO Alignment</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-[11px] font-mono text-slate-600 uppercase">
                <th className="py-2.5 px-4">Debt Level</th>
                <th className="py-2.5 px-4">Care Latency</th>
                <th className="py-2.5 px-4">Physiologic State</th>
                <th className="py-2.5 px-4">Required Clinical Response</th>
                <th className="py-2.5 px-4">Transfusion Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50">
                <td className="py-2.5 px-4 font-mono font-bold text-emerald-600">0 – 15 pts</td>
                <td className="py-2.5 px-4">&lt; 10 minutes</td>
                <td className="py-2.5 px-4">Compensated / Early Drift</td>
                <td className="py-2.5 px-4 font-semibold text-slate-800">Bedside uterine massage + vitals recheck</td>
                <td className="py-2.5 px-4 font-mono text-emerald-600">1.0× (Baseline)</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="py-2.5 px-4 font-mono font-bold text-amber-600">16 – 40 pts</td>
                <td className="py-2.5 px-4">10 – 25 minutes</td>
                <td className="py-2.5 px-4">Compensatory Tachycardia Drift</td>
                <td className="py-2.5 px-4 font-semibold text-slate-800">Oxytocin 10 IU + IV wide-bore fluid bolus</td>
                <td className="py-2.5 px-4 font-mono text-amber-600">1.6× Elevated</td>
              </tr>
              <tr className="hover:bg-slate-50 bg-rose-50/30">
                <td className="py-2.5 px-4 font-mono font-bold text-rose-600">41 – 80 pts</td>
                <td className="py-2.5 px-4">25 – 45 minutes</td>
                <td className="py-2.5 px-4">Uncompensated Shock (SI &gt; 1.0)</td>
                <td className="py-2.5 px-4 font-semibold text-rose-900">Full WHO E-MOTIVE Bundle + TXA 1g + SBAR prep</td>
                <td className="py-2.5 px-4 font-mono text-rose-600 font-bold">2.8× High</td>
              </tr>
              <tr className="hover:bg-rose-50/50 bg-rose-50/60 font-semibold">
                <td className="py-2.5 px-4 font-mono font-black text-rose-700">&gt; 80 pts (Current)</td>
                <td className="py-2.5 px-4 text-rose-800">&gt; 45 minutes</td>
                <td className="py-2.5 px-4 text-rose-800">Severe Refractory Atony / Bleed</td>
                <td className="py-2.5 px-4 text-rose-900">Emergent SBAR Referral to Tertiary Center + Blood Bank</td>
                <td className="py-2.5 px-4 font-mono text-rose-700 font-black">&gt; 4.2× Critical</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
