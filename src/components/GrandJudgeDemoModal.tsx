import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Play,
  Pause,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Activity,
  HeartPulse,
  Clock,
  Layers,
  Database,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Award,
  Zap,
  Droplet,
  FileText,
  Sparkles
} from 'lucide-react';
import { Button } from './ui/Button';
import { cn } from '../lib/utils';

export interface GrandJudgeDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GrandJudgeDemoModal: React.FC<GrandJudgeDemoModalProps> = ({ isOpen, onClose }) => {
  const [currentScene, setCurrentScene] = useState(1);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const totalScenes = 12;

  // Auto-play timer for hands-free presentation
  useEffect(() => {
    let timer: any;
    if (isOpen && isAutoPlaying) {
      timer = setInterval(() => {
        setCurrentScene((prev) => {
          if (prev < totalScenes) {
            return prev + 1;
          } else {
            setIsAutoPlaying(false);
            return prev;
          }
        });
      }, 10000);
    }
    return () => clearInterval(timer);
  }, [isOpen, isAutoPlaying, totalScenes]);

  if (!isOpen) return null;

  const nextScene = () => {
    setIsAutoPlaying(false);
    setCurrentScene((prev) => Math.min(totalScenes, prev + 1));
  };

  const prevScene = () => {
    setIsAutoPlaying(false);
    setCurrentScene((prev) => Math.max(1, prev - 1));
  };

  const resetDemo = () => {
    setIsAutoPlaying(false);
    setCurrentScene(1);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="grand-demo-title"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-5xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Top Demo Presentation Bar */}
        <div className="w-full px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
              <HeartPulse className="w-4 h-4 text-teal-700" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span id="grand-demo-title" className="font-bold tracking-tight text-xs sm:text-sm text-slate-900 uppercase">
                  GRAND DEMO WALKTHROUGH
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-100 text-teal-900 font-bold border border-teal-200">
                  SCENE {currentScene.toString().padStart(2, '0')} / {totalScenes}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 font-mono">
                Guided Maternal Safety Intelligence Presentation
              </div>
            </div>
          </div>

          {/* Scene Dots, Auto-play & Exit */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              className={cn(
                'px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors border shadow-2xs',
                isAutoPlaying
                  ? 'bg-teal-700 text-white border-teal-800'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              )}
            >
              {isAutoPlaying ? <Pause className="w-3 h-3 text-white" /> : <Play className="w-3 h-3 text-teal-700" />}
              <span className="hidden sm:inline">{isAutoPlaying ? 'PAUSE AUTO' : 'AUTO-PLAY'}</span>
            </button>

            {/* Scene Dots */}
            <div className="hidden md:flex items-center gap-1">
              {Array.from({ length: totalScenes }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => { setIsAutoPlaying(false); setCurrentScene(i + 1); }}
                  className={cn(
                    'w-2 h-2 rounded-full transition-all',
                    currentScene === i + 1 ? 'w-5 bg-teal-700' : 'bg-slate-200 hover:bg-slate-300'
                  )}
                  aria-label={`Jump to scene ${i + 1}`}
                />
              ))}
            </div>

            <button
              onClick={onClose}
              aria-label="Exit Grand Demo"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Presentation Stage */}
        <div className="w-full flex-1 overflow-y-auto px-6 py-8 flex flex-col justify-center">
          
          {/* SCENE 01: THE PROBLEM */}
          {currentScene === 1 && (
            <div className="space-y-6 text-center animate-in fade-in duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-mono font-semibold">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-700" />
                <span>SCENE 01 · THE CLINICAL PROBLEM</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 max-w-2xl mx-auto leading-tight">
                “After childbirth, deterioration can develop across time.”
              </h2>

              <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
                “The information exists. But the changing story can become fragmented.”
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 max-w-3xl mx-auto pt-2">
                {[
                  { label: 'Blood Loss', val: 'Visual Estimate', color: 'bg-rose-50 border-rose-200 text-rose-900' },
                  { label: 'HR', val: 'Creeping Tachycardia', color: 'bg-amber-50 border-amber-200 text-amber-900' },
                  { label: 'BP', val: 'Compensated Normal', color: 'bg-sky-50 border-sky-200 text-sky-900' },
                  { label: 'Symptoms', val: 'Mild Pallor / Dizziness', color: 'bg-purple-50 border-purple-200 text-purple-900' },
                  { label: 'Response', val: 'Timing Unmeasured', color: 'bg-slate-50 border-slate-200 text-slate-700' }
                ].map((item) => (
                  <div key={item.label} className={cn('p-3 rounded-xl border text-center shadow-2xs', item.color)}>
                    <div className="text-[10px] font-mono uppercase font-bold text-slate-500">{item.label}</div>
                    <div className="text-xs font-bold mt-1">{item.val}</div>
                    <div className="mt-2 text-[9px] font-mono text-rose-700 font-semibold">Disconnected Signal</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SCENE 02: NADIGUARD CONVERGENCE */}
          {currentScene === 2 && (
            <div className="space-y-6 text-center animate-in fade-in duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-mono font-semibold">
                <Zap className="w-3.5 h-3.5 text-teal-700" />
                <span>SCENE 02 · ARCHITECTURAL CONVERGENCE</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 max-w-2xl mx-auto leading-tight">
                “NadiGuard connects the observations.”
              </h2>

              <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
                Instead of isolated alarms, multi-stream data feeds into a continuous, explainable trajectory model.
              </p>

              <div className="max-w-xl mx-auto p-6 rounded-2xl bg-teal-50/70 border border-teal-200 shadow-sm space-y-4">
                <div className="flex items-center justify-center gap-3">
                  <span className="text-xs font-mono text-slate-600">DISCONNECTED SIGNALS</span>
                  <ArrowRight className="w-4 h-4 text-teal-700" />
                  <span className="font-bold font-mono text-xs sm:text-sm text-teal-900 bg-white px-3 py-1 rounded-lg border border-teal-300 shadow-2xs">
                    ONE PATIENT TRAJECTORY
                  </span>
                </div>

                <div className="text-xs text-slate-700 pt-2 border-t border-teal-200 font-mono">
                  TRAJECTORY + DOCUMENTED RESPONSE = COMPLETE SAFETY CONTEXT
                </div>
              </div>
            </div>
          )}

          {/* SCENE 03: TRAJECTORY UNFOLDING (NG-024) */}
          {currentScene === 3 && (
            <div className="space-y-6 text-center animate-in fade-in duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-mono font-semibold">
                <Activity className="w-3.5 h-3.5 text-amber-700" />
                <span>SCENE 03 · TRAJECTORY INTELLIGENCE (NG-024)</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-2xl mx-auto leading-tight">
                Start stable → Trajectory begins changing → Amber → Red
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto text-left font-mono">
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 shadow-2xs">
                  <div className="text-[10px] text-emerald-800 font-bold">T+00m BASELINE</div>
                  <div className="text-sm font-bold text-slate-900 mt-1">SI: 0.67 (STABLE)</div>
                  <div className="text-[11px] text-slate-600">BP 114/72 · HR 76 · Loss 120 mL</div>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 shadow-2xs">
                  <div className="text-[10px] text-amber-800 font-bold">T+30m OCCULT DRIFT</div>
                  <div className="text-sm font-bold text-slate-900 mt-1">SI: 1.00 (AMBER)</div>
                  <div className="text-[11px] text-slate-600">BP 102/76 · HR 102 · Loss 460 mL</div>
                </div>
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 shadow-2xs">
                  <div className="text-[10px] text-rose-800 font-bold">T+45m CRITICAL</div>
                  <div className="text-sm font-bold text-slate-900 mt-1">SI: 1.25 (RED)</div>
                  <div className="text-[11px] text-slate-600">BP 94/72 · HR 118 · Loss 680 mL</div>
                </div>
              </div>

              <p className="text-xs text-slate-600 max-w-xl mx-auto font-mono">
                Heart rate crosses systolic blood pressure long before overt hypotensive collapse.
              </p>
            </div>
          )}

          {/* SCENE 04: WHAT CHANGED? EXPLAINABILITY */}
          {currentScene === 4 && (
            <div className="space-y-6 text-center animate-in fade-in duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-mono font-semibold">
                <Layers className="w-3.5 h-3.5 text-teal-700" />
                <span>SCENE 04 · WHAT CHANGED? EXPLAINABILITY</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-2xl mx-auto leading-tight">
                Deterministic causal attribution. Zero black-box claims.
              </h2>

              <div className="max-w-xl mx-auto p-5 rounded-2xl bg-white border border-slate-200 text-left space-y-3 shadow-xs">
                <div className="text-xs font-bold uppercase text-slate-900 pb-2 border-b border-slate-100 font-mono">
                  Observable Trajectory Changes:
                </div>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-700">Blood Loss</span>
                    <span className="text-rose-700 font-bold">190 → 310 → 680 mL (increasing velocity)</span>
                  </div>
                  <div className="flex justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-700">Heart Rate</span>
                    <span className="text-rose-700 font-bold">89 → 99 → 118 bpm (compensatory drift)</span>
                  </div>
                  <div className="flex justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-700">Systolic BP</span>
                    <span className="text-sky-800 font-bold">111 → 105 → 94 mmHg (narrowing PP)</span>
                  </div>
                </div>
                <div className="text-[11px] text-slate-700 pt-2 border-t border-slate-100 space-y-1">
                  <div><strong className="text-teal-900 font-mono">PRIMARY DRIVER:</strong> Blood-loss velocity increased (+14.7 mL/min)</div>
                  <div><strong className="text-amber-900 font-mono">SECONDARY DRIVER:</strong> Heart-rate drift</div>
                  <div><strong className="text-rose-900 font-mono">RESPONSE MODIFIER:</strong> Reassessment overdue</div>
                </div>
              </div>
            </div>
          )}

          {/* SCENE 05: DATA CONFIDENCE */}
          {currentScene === 5 && (
            <div className="space-y-6 text-center animate-in fade-in duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-800 text-xs font-mono font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
                <span>SCENE 05 · DATA CONFIDENCE ENGINE</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-2xl mx-auto leading-tight">
                “Missing or stale data should not create false reassurance.”
              </h2>

              <div className="max-w-lg mx-auto p-5 rounded-2xl bg-purple-50/60 border border-purple-200 text-left space-y-3 font-mono shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-purple-900">DATA CONFIDENCE:</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-purple-200 text-purple-900 border border-purple-300">
                    UNCERTAIN (0%)
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-sans">
                  “Repeat assessment required before relying on the current trajectory estimate. Vitals observation gap exceeded 45 minutes.”
                </p>
                <div className="text-[11px] text-slate-500 pt-2 border-t border-purple-200">
                  Safety Guarantee: Never defaults silently to reassuring Green when data is missing.
                </div>
              </div>
            </div>
          )}

          {/* SCENE 06: RESPONSE CLOCK ACCUMULATING */}
          {currentScene === 6 && (
            <div className="space-y-6 text-center animate-in fade-in duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-mono font-semibold">
                <Clock className="w-3.5 h-3.5 text-rose-700" />
                <span>SCENE 06 · CLOSED-LOOP RESPONSE CLOCK</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-2xl mx-auto leading-tight">
                An alert was generated. Did the team respond?
              </h2>

              <div className="max-w-md mx-auto p-6 rounded-2xl bg-rose-50/70 border border-rose-200 text-center space-y-3 font-mono shadow-xs">
                <div className="text-xs uppercase text-rose-800 font-bold">ELAPSED RESPONSE CLOCK</div>
                <div className="text-4xl font-extrabold text-rose-700 tabular-nums">04:32</div>
                <div className="text-xs font-bold text-rose-800 bg-rose-100 py-1 rounded">REASSESSMENT OVERDUE</div>
                <p className="text-[11px] text-slate-600 leading-relaxed font-sans">
                  Derives directly from actual simulation timestamps. Watches whether bedside review occurs.
                </p>
              </div>
            </div>
          )}

          {/* SCENE 07: GRAND INNOVATION REVEAL — ESCALATION DEBT */}
          {currentScene === 7 && (
            <div className="space-y-6 text-center animate-in fade-in duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-mono font-semibold">
                <Zap className="w-3.5 h-3.5 text-amber-700" />
                <span>SCENE 07 · THE SIGNATURE INNOVATION</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                “When deterioration outpaces response.”
              </h1>

              <div className="max-w-xl mx-auto p-6 rounded-2xl bg-white border border-rose-300 shadow-md space-y-4">
                <div className="flex items-center justify-center gap-4 text-2xl font-mono font-extrabold">
                  <span className="text-slate-400">48</span>
                  <span className="text-slate-300">→</span>
                  <span className="text-amber-700">67</span>
                  <span className="text-slate-300">→</span>
                  <span className="text-rose-700 text-3xl">84 ↑</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-900 font-bold">
                  ED_t = TR_t × (1 + λD_t)
                </div>

                <div className="text-xs text-slate-600 leading-relaxed font-mono">
                  Trajectory Risk (72) • Response Delay (+16 min) = Escalation Debt (84)
                </div>

                <div className="text-[10px] font-mono text-amber-800 uppercase tracking-wider pt-2 border-t border-slate-100 font-bold">
                  CONCEPTUAL PROTOTYPE METRIC · NOT CLINICALLY VALIDATED
                </div>
              </div>
            </div>
          )}

          {/* SCENE 08: CLOSED LOOP PROGRESSION */}
          {currentScene === 8 && (
            <div className="space-y-6 text-center animate-in fade-in duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-mono font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" />
                <span>SCENE 08 · CLOSED-LOOP CARE BUNDLE PROGRESSION</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-2xl mx-auto leading-tight">
                Every critical step is tracked to completion.
              </h2>

              <div className="max-w-md mx-auto space-y-2 text-left font-mono">
                {[
                  { label: 'ALERT', sub: 'T+30m by algorithm', ok: true },
                  { label: 'ACKNOWLEDGED', sub: 'Sister S. Rao, Staff Midwife', ok: true },
                  { label: 'REASSESSED', sub: 'Fundal massage + Drape calibrated', ok: true },
                  { label: 'NOTIFIED', sub: 'Obstetrician notified', ok: true },
                  { label: 'REFERRED', sub: 'Continuity Passport emitted', ok: true }
                ].map((st) => (
                  <div key={st.label} className="p-2.5 rounded-xl bg-white border border-teal-200 flex items-center justify-between text-xs shadow-2xs">
                    <div>
                      <div className="font-bold text-slate-900">{st.label} ✓</div>
                      <div className="text-[10px] text-slate-500">{st.sub}</div>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-teal-700" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SCENE 09: CONTINUITY PASSPORT */}
          {currentScene === 9 && (
            <div className="space-y-6 text-center animate-in fade-in duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-mono font-semibold">
                <FileText className="w-3.5 h-3.5 text-teal-700" />
                <span>SCENE 09 · CONTINUITY PASSPORT</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-2xl mx-auto leading-tight">
                “When the patient moves, the story should move with her.”
              </h2>

              <div className="max-w-xl mx-auto p-5 rounded-2xl bg-white border border-slate-200 text-left space-y-3 shadow-xs">
                <div className="text-xs font-bold font-mono text-teal-800 uppercase">
                  Structured SBAR Transfer Package · NG-024
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Contains complete trajectory slope, baseline vitals, cumulative blood loss timeline, and completed protocol checklist.
                </p>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-600 flex items-center justify-between">
                  <span>Offline QR Token: NG-SHA256-024</span>
                  <span className="text-teal-800 font-bold">Print & Transfer Ready</span>
                </div>
              </div>
            </div>
          )}

          {/* SCENE 10: OFFLINE-FIRST REALITY */}
          {currentScene === 10 && (
            <div className="space-y-6 text-center animate-in fade-in duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-mono font-semibold">
                <Database className="w-3.5 h-3.5 text-teal-700" />
                <span>SCENE 10 · OFFLINE FEASIBILITY</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-2xl mx-auto leading-tight">
                Designed for environments where connectivity cannot be assumed.
              </h2>

              <div className="max-w-lg mx-auto p-5 rounded-2xl bg-white border border-teal-200 text-left space-y-3 font-mono shadow-xs">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-700 font-bold">Local IndexedDB Storage</span>
                  <span className="text-teal-800 font-bold bg-teal-50 px-2 py-0.5 rounded border border-teal-200">READY</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="text-slate-800">1. Bedside observation committed offline</div>
                  <div className="text-slate-800">2. Added to local Outbox Queue (3 events ready)</div>
                  <div className="text-teal-800 font-bold">3. Connection restored → SYNC COMPLETE</div>
                </div>
              </div>
            </div>
          )}

          {/* SCENE 11: SAFETY REPLAY & QUALITY LEARNING */}
          {currentScene === 11 && (
            <div className="space-y-6 text-center animate-in fade-in duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-mono font-semibold">
                <RotateCcw className="w-3.5 h-3.5 text-teal-700" />
                <span>SCENE 11 · SAFETY REPLAY & QUALITY LEARNING</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-2xl mx-auto leading-tight">
                “Learn from the workflow. Improve the system.”
              </h2>

              <div className="max-w-lg mx-auto p-5 rounded-2xl bg-white border border-slate-200 text-left space-y-3 shadow-xs">
                <div className="text-xs font-mono text-rose-800 font-bold">
                  Process Gap: 9 Minutes (Reassessment Window)
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  NadiGuard never blames individual staff. It identifies structural process gaps: equipment availability, communication delays, and referral coordination bottlenecks.
                </p>
              </div>
            </div>
          )}

          {/* SCENE 12: FINAL IMPACT & VISUAL FINALE */}
          {currentScene === 12 && (
            <div className="space-y-6 text-center animate-in fade-in duration-300">
              <div className="space-y-2">
                <div className="text-xs sm:text-sm font-mono font-extrabold tracking-widest text-teal-800 uppercase">
                  NADIGUARD AI
                </div>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  “See deterioration earlier. Escalate with clarity.”
                </h2>
                <p className="text-sm sm:text-base text-teal-800 font-mono italic">
                  “When deterioration outpaces response.”
                </p>
              </div>

              {/* The Six Signature Pillars */}
              <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs max-w-2xl mx-auto pt-1">
                {['OBSERVE', 'UNDERSTAND', 'VERIFY', 'RESPOND', 'CONNECT', 'LEARN'].map((p, i) => (
                  <React.Fragment key={p}>
                    <span className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-900 font-bold shadow-2xs">
                      {p}
                    </span>
                    {i < 5 && <span className="text-slate-300 font-bold">→</span>}
                  </React.Fragment>
                ))}
              </div>

              {/* 5 Formal Judging Criteria Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 max-w-4xl mx-auto text-left pt-2">
                <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
                  <div className="text-[10px] font-mono text-teal-800 font-bold uppercase">1. Innovation</div>
                  <div className="text-xs font-bold text-slate-900 mt-1">Trajectory + Response</div>
                  <p className="text-[10px] text-slate-500 mt-1">First system to marry physiological drift with escalation debt.</p>
                </div>

                <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
                  <div className="text-[10px] font-mono text-teal-800 font-bold uppercase">2. Tech Complexity</div>
                  <div className="text-xs font-bold text-slate-900 mt-1">Deterministic Engine</div>
                  <p className="text-[10px] text-slate-500 mt-1">Temporal feature extraction, epistemic confidence, state machine.</p>
                </div>

                <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
                  <div className="text-[10px] font-mono text-teal-800 font-bold uppercase">3. Impact</div>
                  <div className="text-xs font-bold text-slate-900 mt-1">Maternal Safety</div>
                  <p className="text-[10px] text-slate-500 mt-1">Earlier visibility into leading cause of maternal mortality.</p>
                </div>

                <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
                  <div className="text-[10px] font-mono text-teal-800 font-bold uppercase">4. Design / UX</div>
                  <div className="text-xs font-bold text-slate-900 mt-1">Command Center</div>
                  <p className="text-[10px] text-slate-500 mt-1">Restrained, high-contrast, accessible healthcare UI.</p>
                </div>

                <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
                  <div className="text-[10px] font-mono text-teal-800 font-bold uppercase">5. Feasibility</div>
                  <div className="text-xs font-bold text-slate-900 mt-1">Offline-First PWA</div>
                  <p className="text-[10px] text-slate-500 mt-1">Zero cloud API dependency. Runs on any hospital tablet.</p>
                </div>
              </div>

              <div className="text-[11px] font-mono text-slate-400 pt-1">
                “Built as a research prototype. Designed for clinical validation.”
              </div>
            </div>
          )}

        </div>

        {/* Bottom Navigation & Step Controls */}
        <div className="w-full px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/80">
          <Button
            size="sm"
            variant="outline"
            onClick={prevScene}
            disabled={currentScene === 1}
            className="text-xs font-semibold"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            <span>Previous</span>
          </Button>

          <div className="flex items-center gap-2">
            {currentScene === totalScenes ? (
              <Button size="sm" variant="primary" onClick={onClose} className="font-bold shadow-xs">
                <CheckCircle2 className="w-4 h-4 mr-1.5" />
                <span>Enter NadiGuard Platform</span>
              </Button>
            ) : (
              <Button size="sm" variant="primary" onClick={nextScene} className="font-bold shadow-xs">
                <span>Next Scene</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}

            <Button size="sm" variant="ghost" onClick={resetDemo} title="Restart demo from Scene 1">
              <RotateCcw className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default GrandJudgeDemoModal;
