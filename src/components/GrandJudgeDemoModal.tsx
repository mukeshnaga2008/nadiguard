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
      }, 12000);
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
      className="fixed inset-0 z-50 bg-slate-950 text-slate-100 flex flex-col justify-between p-4 sm:p-8 animate-in fade-in duration-200"
    >
      {/* Top Demo Presentation Bar */}
      <div className="w-full max-w-6xl mx-auto flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400">
            <HeartPulse className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span id="grand-demo-title" className="font-bold tracking-tight text-sm text-slate-100 uppercase">
                GRAND JUDGE PRESENTATION MODE
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/10 text-teal-300 border border-teal-500/30">
                SCENE {currentScene.toString().padStart(2, '0')} / {totalScenes}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              Guided National Hackathon Competition Walkthrough
            </div>
          </div>
        </div>

        {/* Scene Dots, Auto-play & Exit */}
        <div className="flex items-center gap-3">
          {/* Auto-Play Toggle */}
          <button
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className={cn(
              'px-2.5 py-1 rounded text-xs font-mono flex items-center gap-1.5 transition-colors border',
              isAutoPlaying
                ? 'bg-teal-500/20 text-teal-300 border-teal-500/40'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            )}
            title="Auto-advance through presentation scenes (12s each)"
          >
            {isAutoPlaying ? <Pause className="w-3 h-3 text-teal-400" /> : <Play className="w-3 h-3" />}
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
                  currentScene === i + 1 ? 'w-5 bg-teal-400' : 'bg-slate-800 hover:bg-slate-700'
                )}
                aria-label={`Jump to scene ${i + 1}`}
              />
            ))}
          </div>

          <button
            onClick={onClose}
            aria-label="Exit Grand Demo"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Presentation Stage */}
      <div className="w-full max-w-5xl mx-auto flex-1 flex flex-col justify-center py-6">
        
        {/* ========================================================= */}
        {/* SCENE 01: THE PROBLEM */}
        {/* ========================================================= */}
        {currentScene === 1 && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>SCENE 01 · THE CLINICAL PROBLEM</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-100 max-w-2xl mx-auto leading-tight">
              “After childbirth, deterioration can develop across time.”
            </h2>

            <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed font-sans">
              “The information exists. But the changing story can become fragmented.”
            </p>

            {/* 5 Disconnected Signals */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 max-w-3xl mx-auto pt-4">
              {[
                { label: 'Blood Loss', val: 'Visual Estimate', color: 'text-rose-400 border-rose-500/30' },
                { label: 'HR', val: 'Creeping Tachycardia', color: 'text-amber-400 border-amber-500/30' },
                { label: 'BP', val: 'Compensated Normal', color: 'text-sky-400 border-sky-500/30' },
                { label: 'Symptoms', val: 'Mild Pallor / Dizziness', color: 'text-purple-400 border-purple-500/30' },
                { label: 'Response', val: 'Timing Unmeasured', color: 'text-slate-400 border-slate-700' }
              ].map((item) => (
                <div key={item.label} className={cn('p-3 rounded-lg bg-slate-900 border text-center', item.color)}>
                  <div className="text-[10px] font-mono text-slate-400 uppercase">{item.label}</div>
                  <div className="text-xs font-semibold mt-1 text-slate-200">{item.val}</div>
                  <div className="mt-2 text-[9px] font-mono text-rose-400">Disconnected Signal</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 02: NADIGUARD CONVERGENCE */}
        {/* ========================================================= */}
        {currentScene === 2 && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-mono">
              <Zap className="w-3.5 h-3.5" />
              <span>SCENE 02 · ARCHITECTURAL CONVERGENCE</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-100 max-w-2xl mx-auto leading-tight">
              “NadiGuard connects the observations.”
            </h2>

            <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed">
              Instead of isolated alarms, multi-stream data feeds into a continuous, explainable trajectory model.
            </p>

            <div className="max-w-xl mx-auto p-6 rounded-2xl bg-slate-900 border border-teal-500/40 shadow-2xl space-y-4">
              <div className="flex items-center justify-center gap-3">
                <span className="text-xs font-mono text-slate-400">DISCONNECTED SIGNALS</span>
                <ArrowRight className="w-4 h-4 text-teal-400" />
                <span className="font-bold font-mono text-sm text-teal-300 bg-teal-500/10 px-2.5 py-1 rounded border border-teal-500/30">
                  ONE PATIENT TRAJECTORY
                </span>
              </div>

              <div className="text-xs text-slate-300 pt-2 border-t border-slate-800 font-mono">
                TRAJECTORY + DOCUMENTED RESPONSE = COMPLETE SAFETY CONTEXT
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 03: TRAJECTORY UNFOLDING (NG-024) */}
        {/* ========================================================= */}
        {currentScene === 3 && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono">
              <Activity className="w-3.5 h-3.5" />
              <span>SCENE 03 · TRAJECTORY INTELLIGENCE (NG-024)</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 max-w-2xl mx-auto leading-tight">
              Start stable → Trajectory begins changing → Amber → Red
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto text-left font-mono">
              <div className="p-3 rounded-lg bg-slate-900 border border-teal-500/30">
                <div className="text-[10px] text-teal-400">T+00m BASELINE</div>
                <div className="text-sm font-bold text-slate-100 mt-1">SI: 0.67 (STABLE)</div>
                <div className="text-[11px] text-slate-400">BP 114/72 · HR 76 · Loss 120 mL</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-900 border border-amber-500/30">
                <div className="text-[10px] text-amber-400">T+30m OCCULT DRIFT</div>
                <div className="text-sm font-bold text-slate-100 mt-1">SI: 1.00 (AMBER)</div>
                <div className="text-[11px] text-slate-400">BP 102/76 · HR 102 · Loss 460 mL</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-900 border border-rose-500/40">
                <div className="text-[10px] text-rose-400">T+45m CRITICAL</div>
                <div className="text-sm font-bold text-slate-100 mt-1">SI: 1.25 (RED)</div>
                <div className="text-[11px] text-slate-400">BP 94/72 · HR 118 · Loss 680 mL</div>
              </div>
            </div>

            <p className="text-xs text-slate-400 max-w-xl mx-auto">
              Heart rate crosses systolic blood pressure long before overt hypotensive collapse.
            </p>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 04: WHAT CHANGED? EXPLAINABILITY */}
        {/* ========================================================= */}
        {currentScene === 4 && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-mono">
              <Layers className="w-3.5 h-3.5" />
              <span>SCENE 04 · WHAT CHANGED? EXPLAINABILITY</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 max-w-2xl mx-auto leading-tight">
              Deterministic causal attribution. Zero black-box claims.
            </h2>

            <div className="max-w-xl mx-auto p-5 rounded-xl bg-slate-900 border border-slate-800 text-left space-y-3">
              <div className="text-xs font-bold uppercase text-slate-300 pb-2 border-b border-slate-800 font-mono">
                Observable Trajectory Changes:
              </div>
              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between p-2 rounded bg-slate-950">
                  <span className="text-slate-300">Blood Loss</span>
                  <span className="text-rose-400 font-bold">190 → 310 → 680 mL (increasing velocity)</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-slate-950">
                  <span className="text-slate-300">Heart Rate</span>
                  <span className="text-rose-400 font-bold">89 → 99 → 118 bpm (compensatory drift)</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-slate-950">
                  <span className="text-slate-300">Systolic BP</span>
                  <span className="text-amber-400 font-bold">111 → 105 → 94 mmHg (narrowing PP)</span>
                </div>
              </div>
              <div className="text-[11px] text-slate-300 pt-2 border-t border-slate-800 space-y-1">
                <div><strong className="text-teal-400 font-mono">PRIMARY DRIVER:</strong> Blood-loss velocity increased (+14.7 mL/min)</div>
                <div><strong className="text-amber-400 font-mono">SECONDARY DRIVER:</strong> Heart-rate drift</div>
                <div><strong className="text-rose-400 font-mono">RESPONSE MODIFIER:</strong> Reassessment overdue</div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 05: DATA CONFIDENCE (UNCERTAIN SAFETY MOMENT) */}
        {/* ========================================================= */}
        {currentScene === 5 && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-mono">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>SCENE 05 · DATA CONFIDENCE ENGINE</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 max-w-2xl mx-auto leading-tight">
              “Missing or stale data should not create false reassurance.”
            </h2>

            <div className="max-w-lg mx-auto p-5 rounded-xl bg-slate-900 border border-purple-500/40 text-left space-y-3 font-mono">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-purple-300">DATA CONFIDENCE:</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40">
                  UNCERTAIN (0%)
                </span>
              </div>
              <div className="text-xs text-purple-300 font-bold">
                ████████░░ → DEMONSTRATION OF DATA-GAP SCENARIO
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                “Repeat assessment required before relying on the current trajectory estimate. Vitals observation gap exceeded 45 minutes.”
              </p>
              <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                Safety Guarantee: Never defaults silently to reassuring Green when data is missing.
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 06: RESPONSE CLOCK ACCUMULATING */}
        {/* ========================================================= */}
        {currentScene === 6 && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
              <Clock className="w-3.5 h-3.5" />
              <span>SCENE 06 · CLOSED-LOOP RESPONSE CLOCK</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 max-w-2xl mx-auto leading-tight">
              An alert was generated. Did the team respond?
            </h2>

            <div className="max-w-md mx-auto p-6 rounded-2xl bg-rose-950/20 border border-rose-500/50 text-center space-y-3 font-mono">
              <div className="text-xs uppercase text-rose-400 font-bold">ELAPSED RESPONSE CLOCK</div>
              <div className="text-4xl font-bold text-rose-400 tabular-nums">04:32</div>
              <div className="text-xs font-bold text-rose-200">REASSESSMENT OVERDUE</div>
              <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                Derives directly from actual simulation timestamps. Watches whether bedside review occurs.
              </p>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 07: GRAND INNOVATION REVEAL — ESCALATION DEBT */}
        {/* ========================================================= */}
        {currentScene === 7 && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono">
              <Zap className="w-3.5 h-3.5" />
              <span>SCENE 07 · THE SIGNATURE INNOVATION</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-teal-300 tracking-tight">
              “When deterioration outpaces response.”
            </h1>

            {/* Escalation Debt Formula Box */}
            <div className="max-w-xl mx-auto p-6 rounded-2xl bg-slate-900 border border-teal-500/50 shadow-2xl space-y-4">
              <div className="flex items-center justify-center gap-4 text-2xl font-mono font-bold">
                <span className="text-slate-400">48</span>
                <span className="text-slate-600">→</span>
                <span className="text-amber-400">67</span>
                <span className="text-slate-600">→</span>
                <span className="text-rose-400 text-3xl">84 ↑</span>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 font-mono text-xs text-teal-300">
                ED_t = TR_t × (1 + λD_t)
              </div>

              <div className="text-xs text-slate-300 leading-relaxed font-mono">
                Trajectory Risk (72) • Response Delay (+16 min) = Escalation Debt (84)
              </div>

              <div className="text-[10px] font-mono text-amber-400 uppercase tracking-wider pt-2 border-t border-slate-800">
                CONCEPTUAL PROTOTYPE METRIC · NOT CLINICALLY VALIDATED
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 08: CLOSED LOOP PROGRESSION */}
        {/* ========================================================= */}
        {currentScene === 8 && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-mono">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>SCENE 08 · CLOSED-LOOP CARE BUNDLE PROGRESSION</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 max-w-2xl mx-auto leading-tight">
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
                <div key={st.label} className="p-2.5 rounded-lg bg-slate-900 border border-teal-500/30 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-slate-200">{st.label} ✓</div>
                    <div className="text-[10px] text-slate-400">{st.sub}</div>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-teal-400" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 09: CONTINUITY PASSPORT */}
        {/* ========================================================= */}
        {currentScene === 9 && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-mono">
              <FileText className="w-3.5 h-3.5" />
              <span>SCENE 09 · CONTINUITY PASSPORT</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 max-w-2xl mx-auto leading-tight">
              “When the patient moves, the story should move with her.”
            </h2>

            <div className="max-w-xl mx-auto p-5 rounded-xl bg-slate-900 border border-slate-800 text-left space-y-3">
              <div className="text-xs font-bold font-mono text-teal-400 uppercase">
                Structured SBAR Transfer Package · NG-024
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Contains complete trajectory slope, baseline vitals, cumulative blood loss timeline, and completed protocol checklist.
              </p>
              <div className="p-2.5 rounded bg-slate-950 font-mono text-[11px] text-slate-400 flex items-center justify-between">
                <span>Offline QR Hash: NG-SHA256-024</span>
                <span className="text-teal-400">Print & Transfer Ready</span>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 10: OFFLINE-FIRST REALITY */}
        {/* ========================================================= */}
        {currentScene === 10 && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-mono">
              <Database className="w-3.5 h-3.5" />
              <span>SCENE 10 · OFFLINE FEASIBILITY</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 max-w-2xl mx-auto leading-tight">
              Designed for environments where connectivity cannot be assumed.
            </h2>

            <div className="max-w-lg mx-auto p-5 rounded-xl bg-slate-900 border border-teal-500/40 text-left space-y-3 font-mono">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Local IndexedDB Storage</span>
                <span className="text-teal-400 font-bold">LOCAL EVENT SAVED</span>
              </div>
              <div className="p-3 rounded bg-slate-950 text-xs space-y-1">
                <div className="text-teal-300">1. Bedside observation committed offline</div>
                <div className="text-teal-300">2. Added to local Outbox Queue (3 events ready)</div>
                <div className="text-teal-400">3. Connection restored → SYNC COMPLETE</div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 11: SAFETY REPLAY & QUALITY LEARNING */}
        {/* ========================================================= */}
        {currentScene === 11 && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-mono">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>SCENE 11 · SAFETY REPLAY & QUALITY LEARNING</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 max-w-2xl mx-auto leading-tight">
              “Learn from the workflow. Improve the system.”
            </h2>

            <div className="max-w-lg mx-auto p-5 rounded-xl bg-slate-900 border border-slate-800 text-left space-y-3">
              <div className="text-xs font-mono text-rose-300 font-bold">
                Process Gap: 9 Minutes (Reassessment Window)
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                NadiGuard never blames individual staff. It identifies structural process gaps: equipment availability, communication delays, and referral coordination bottlenecks.
              </p>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SCENE 12: FINAL IMPACT & VISUAL FINALE */}
        {/* ========================================================= */}
        {currentScene === 12 && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            
            {/* Visual Finale Brand Statement */}
            <div className="space-y-2">
              <div className="text-sm sm:text-base font-mono font-extrabold tracking-widest text-teal-400 uppercase">
                NADIGUARD AI
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
                “See deterioration earlier. Escalate with clarity.”
              </h2>
              <p className="text-sm sm:text-base text-teal-300 font-mono italic">
                “When deterioration outpaces response.”
              </p>
            </div>

            {/* The Six Signature Pillars */}
            <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs max-w-2xl mx-auto pt-1">
              {['OBSERVE', 'UNDERSTAND', 'VERIFY', 'RESPOND', 'CONNECT', 'LEARN'].map((p, i) => (
                <React.Fragment key={p}>
                  <span className="px-2.5 py-1 rounded-md bg-teal-500/15 border border-teal-500/40 text-teal-300 font-bold shadow-sm">
                    {p}
                  </span>
                  {i < 5 && <span className="text-teal-600 font-bold">→</span>}
                </React.Fragment>
              ))}
            </div>

            {/* 5 Formal Judging Criteria Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 max-w-4xl mx-auto text-left pt-2">
              <div className="p-3 rounded-lg bg-slate-900 border border-teal-500/30">
                <div className="text-[10px] font-mono text-teal-400 font-bold uppercase">1. Innovation</div>
                <div className="text-xs font-semibold text-slate-200 mt-1">Trajectory + Response</div>
                <p className="text-[10px] text-slate-400 mt-1">First system to marry physiological drift with escalation debt.</p>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-teal-500/30">
                <div className="text-[10px] font-mono text-teal-400 font-bold uppercase">2. Technical Complexity</div>
                <div className="text-xs font-semibold text-slate-200 mt-1">Deterministic Engine</div>
                <p className="text-[10px] text-slate-400 mt-1">Temporal feature extraction, epistemic confidence, state machine.</p>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-teal-500/30">
                <div className="text-[10px] font-mono text-teal-400 font-bold uppercase">3. Impact</div>
                <div className="text-xs font-semibold text-slate-200 mt-1">Maternal Safety</div>
                <p className="text-[10px] text-slate-400 mt-1">Earlier visibility into leading cause of maternal mortality.</p>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-teal-500/30">
                <div className="text-[10px] font-mono text-teal-400 font-bold uppercase">4. Design / UX</div>
                <div className="text-xs font-semibold text-slate-200 mt-1">Command Center</div>
                <p className="text-[10px] text-slate-400 mt-1">Restrained, high-contrast, accessible healthcare UI.</p>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-teal-500/30">
                <div className="text-[10px] font-mono text-teal-400 font-bold uppercase">5. Feasibility</div>
                <div className="text-xs font-semibold text-slate-200 mt-1">Offline-First PWA</div>
                <p className="text-[10px] text-slate-400 mt-1">Zero cloud API dependency. Runs on any hospital tablet.</p>
              </div>
            </div>

            <div className="text-[11px] font-mono text-slate-400 pt-1">
              “Built as a research prototype. Designed for clinical validation.”
            </div>
          </div>
        )}

      </div>

      {/* Bottom Navigation & Step Controls */}
      <div className="w-full max-w-6xl mx-auto flex items-center justify-between border-t border-slate-800 pt-3">
        <Button
          size="sm"
          variant="outline"
          onClick={prevScene}
          disabled={currentScene === 1}
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          <span>Previous</span>
        </Button>

        <div className="flex items-center gap-2">
          {currentScene === totalScenes ? (
            <Button size="sm" variant="primary" onClick={onClose} className="shadow-lg shadow-teal-950/40">
              <CheckCircle2 className="w-4 h-4 mr-1.5" />
              <span>Enter NadiGuard Platform</span>
            </Button>
          ) : (
            <Button size="sm" variant="primary" onClick={nextScene} className="shadow-md shadow-teal-950/40">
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
  );
};
