import React, { useState } from 'react';
import { 
  Activity, 
  ArrowRight, 
  Clock, 
  ShieldAlert, 
  Stethoscope, 
  Users, 
  CheckCircle2, 
  ChevronRight, 
  Info,
  Sparkles,
  TrendingDown,
  Layers
} from 'lucide-react';

export function First10SecondsHero({ onStartStory, onNavigate, activeView }) {
  const [isDismissed, setIsDismissed] = useState(false);

  return (
    <div className="bg-gradient-to-b from-slate-900 to-slate-800 text-white border-b border-slate-700 shadow-xl relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        
        {/* Top 10-Second Quick Identification Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-slate-950 font-bold shadow-md shadow-teal-500/20">
              <Activity className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                  NadiGuard <span className="text-teal-400 font-mono text-sm uppercase px-1.5 py-0.5 rounded bg-teal-950/80 border border-teal-500/40">AI Trajectory Guardian</span>
                </h1>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Live Clinical Prototype v2.4
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Dynamic Postpartum Deterioration &amp; Escalation Debt Intelligence for Maternity Units
              </p>
            </div>
          </div>

          {/* Quick Action Buttons for Judges */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onStartStory()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-semibold shadow-md shadow-teal-500/25 transition-all duration-150 transform hover:-translate-y-0.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Launch 90-Sec Jury Tour</span>
            </button>
            <button
              onClick={() => onNavigate('simulation')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-700/80 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-600 transition cursor-pointer"
            >
              <span>Sandbox Mode</span>
            </button>
          </div>
        </div>

        {/* The 10-Second Executive Paradigm Grid: 4 Core Questions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-4">
          
          {/* Card 1: What is NadiGuard? */}
          <div className="bg-slate-800/80 rounded-lg p-3 border border-slate-700/70 hover:border-teal-500/40 transition">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-400 uppercase tracking-wider mb-1">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>1. What is it?</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-medium">
              An AI-assisted postpartum monitoring system that tracks <span className="text-white font-semibold underline decoration-teal-400/50">multivariate vital trajectory drift</span> rather than isolated spot checks.
            </p>
          </div>

          {/* Card 2: Who Uses It? */}
          <div className="bg-slate-800/80 rounded-lg p-3 border border-slate-700/70 hover:border-teal-500/40 transition">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">
              <Users className="w-3.5 h-3.5" />
              <span>2. Who uses it?</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-medium">
              Frontline <span className="text-white font-semibold">midwives &amp; ANMs</span> in rural/sub-district facilities, labor ward in-charges, and receiving district referral teams.
            </p>
          </div>

          {/* Card 3: What Problem Does It Solve? */}
          <div className="bg-slate-800/80 rounded-lg p-3 border border-slate-700/70 hover:border-rose-500/40 transition">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-400 uppercase tracking-wider mb-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>3. Problem Solved</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-medium">
              <span className="text-rose-300 font-semibold">70% of postpartum deaths</span> occur in 24 hours. Compensatory shock masks blood loss until sudden irreversible collapse.
            </p>
          </div>

          {/* Card 4: What Is Different? (Escalation Debt) */}
          <div className="bg-slate-800/80 rounded-lg p-3 border border-slate-700/70 hover:border-amber-500/40 transition ring-1 ring-amber-500/20">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">
              <Layers className="w-3.5 h-3.5" />
              <span>4. Core Innovation</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-medium">
              <strong className="text-amber-300 font-semibold">Escalation Debt</strong>: Measures the physical latency gap between <span className="text-white">patient deterioration velocity</span> and <span className="text-white">care delivery</span>.
            </p>
          </div>

        </div>

        {/* 10-Second Clinical Flow Formula Banner */}
        <div className="mt-3.5 bg-slate-950/60 rounded-lg px-4 py-2.5 border border-teal-500/30 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-mono uppercase tracking-wider text-teal-300 font-semibold bg-teal-950/90 px-2 py-0.5 rounded border border-teal-500/30">
              The 10-Second Flow:
            </span>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-200 flex-wrap">
              <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono">
                Postpartum Observations
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-teal-400" />
              <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-amber-300 font-mono">
                Evolving Trajectory
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-teal-400" />
              <span className="px-2 py-0.5 rounded bg-rose-950/70 border border-rose-500/40 text-rose-300 font-mono font-semibold">
                Explainable Escalation Debt
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-teal-400" />
              <span className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 font-mono">
                Protocolized Action &amp; SBAR
              </span>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-400" />
            <span>Facility: SDH Badlapur (FRU) · WHO E-MOTIVE Aligned</span>
          </div>
        </div>

      </div>
    </div>
  );
}
