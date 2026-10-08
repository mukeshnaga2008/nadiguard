import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import {
  HeartPulse,
  Activity,
  ArrowRight,
  ShieldCheck,
  Zap,
  Clock,
  Sparkles,
  Play,
  CheckCircle2
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { GrandJudgeDemoModal } from '../components/GrandJudgeDemoModal';
import { HemodynamicHeroCanvas } from '../components/3d/HemodynamicHeroCanvas';
import { cn } from '../lib/utils';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { patients, setSelectedPatientId } = usePatientStore();
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isProblemConnected, setIsProblemConnected] = useState(false);

  // Focus patient NG-024 for the live mini-preview
  const ng024 = patients.find((p) => p.id === 'NG-024') || patients[0];

  const handleLaunchPatient = (id: string) => {
    setSelectedPatientId(id);
    navigate(`/patient/${id}`);
  };

  return (
    <div className="py-6 sm:py-12 flex flex-col items-center space-y-16 selection:bg-teal-500/30">
      
      {/* ========================================================= */}
      {/* 1. HERO SECTION */}
      {/* ========================================================= */}
      <section className="flex flex-col items-center text-center max-w-4xl px-4 space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-mono glow-teal backdrop-blur-md">
          <HeartPulse className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
          <span className="tracking-wide">MATERNAL SAFETY INTELLIGENCE PLATFORM</span>
        </div>

        <h1 className="font-display text-5xl sm:text-7xl font-extrabold tracking-tight leading-none text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-teal-200">
          NADIGUARD <span className="text-teal-400 drop-shadow-[0_0_25px_rgba(20,184,166,0.5)]">AI</span>
        </h1>

        <div className="space-y-2">
          <p className="font-display text-2xl sm:text-4xl text-slate-100 font-bold tracking-tight">
            “See deterioration earlier. Escalate with clarity.”
          </p>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            From fragmented observations to one evolving patient trajectory.
          </p>
          <p className="text-xs sm:text-sm text-teal-300 font-mono italic tracking-wide">
            “When deterioration outpaces response.”
          </p>
        </div>

        {/* Primary CTAs matching prompt exactly */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <Button
            size="lg"
            variant="primary"
            onClick={() => navigate('/command-center')}
            className="px-7 py-3 text-sm font-semibold shadow-xl shadow-teal-950/60 glow-teal hover:scale-[1.02] transition-transform"
          >
            <span>ENTER NADI GUARD</span>
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>

          <Button
            size="lg"
            variant="clinical"
            onClick={() => setIsDemoModalOpen(true)}
            className="px-6 py-3 text-sm font-semibold border-slate-700 hover:border-teal-500/60"
          >
            <Play className="w-4 h-4 mr-1.5 fill-current text-teal-400" />
            <span>WATCH 90-SECOND DEMO</span>
          </Button>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. HERO VISUAL: 3D INTERACTIVE HEMODYNAMIC TRAJECTORY CONVERGENCE */}
      {/* ========================================================= */}
      <section className="w-full max-w-5xl px-4">
        <div className="p-4 sm:p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl relative overflow-hidden backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 px-2">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-teal-400 font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
                <span>3D Interactive Hemodynamic Convergence Architecture</span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                Real-time WebGL rendering: 5 observation streams converging into one evolving trajectory
              </p>
            </div>
            <div className="text-[10px] font-mono text-slate-500 bg-slate-950/80 px-2.5 py-1 rounded border border-slate-800">
              Interactive 3D Mesh · Drag to Rotate
            </div>
          </div>

          {/* 5 Streams Heading Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-4 text-center">
            <div className="p-2.5 rounded-xl bg-slate-950/90 border border-rose-500/30">
              <div className="text-[9px] font-mono text-slate-400">STREAM 1</div>
              <div className="text-xs font-bold text-rose-300 mt-0.5">Blood Loss</div>
              <div className="text-[10px] text-slate-500">Quantified Volume</div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950/90 border border-amber-500/30">
              <div className="text-[9px] font-mono text-slate-400">STREAM 2</div>
              <div className="text-xs font-bold text-amber-300 mt-0.5">Heart Rate</div>
              <div className="text-[10px] text-slate-500">Compensatory Drift</div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950/90 border border-sky-500/30">
              <div className="text-[9px] font-mono text-slate-400">STREAM 3</div>
              <div className="text-xs font-bold text-sky-300 mt-0.5">Blood Pressure</div>
              <div className="text-[10px] text-slate-500">Narrowing PP / MAP</div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950/90 border border-purple-500/30">
              <div className="text-[9px] font-mono text-slate-400">STREAM 4</div>
              <div className="text-xs font-bold text-purple-300 mt-0.5">Symptoms</div>
              <div className="text-[10px] text-slate-500">Pallor / Diaphoresis</div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950/90 border border-teal-500/30 col-span-2 sm:col-span-1">
              <div className="text-[9px] font-mono text-slate-400">STREAM 5</div>
              <div className="text-xs font-bold text-teal-300 mt-0.5">Response Clock</div>
              <div className="text-[10px] text-slate-500">Protocol Timing</div>
            </div>
          </div>

          {/* Mount the 3D Interactive WebGL Hemodynamic Canvas */}
          <div className="rounded-2xl overflow-hidden border border-slate-800/80 shadow-2xl mb-4 bg-slate-950">
            <HemodynamicHeroCanvas />
          </div>

          {/* Central Convergence Box */}
          <div className="p-4 rounded-2xl bg-teal-950/20 border border-teal-500/40 text-center max-w-xl mx-auto space-y-2">
            <div className="text-xs font-mono text-teal-400 font-semibold tracking-wider">
              CONVERGES INTO:
            </div>
            <div className="text-base sm:text-lg font-bold text-slate-100 font-mono tracking-tight">
              PATIENT TRAJECTORY + RESPONSE
            </div>
            <div className="text-xs font-mono text-teal-300 bg-slate-950/90 py-1 px-3 rounded-full inline-block border border-teal-500/30 shadow-sm">
              = COMPLETE CLINICAL SAFETY CONTEXT
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. PROBLEM SECTION */}
      {/* ========================================================= */}
      <section className="w-full max-w-4xl px-4 space-y-6 text-center">
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
          “Deterioration is not always one abnormal number.”
        </h2>

        <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
          The information exists. The challenge is seeing the changing story in time.
        </p>

        {/* 5 Fragmented Observations with Interactive Connection */}
        <div className="space-y-4">
          <div className="flex items-center justify-center">
            <button
              onClick={() => setIsProblemConnected(!isProblemConnected)}
              className={cn(
                'px-4 py-1.5 rounded-full text-xs font-mono transition-all flex items-center gap-2 border shadow-lg',
                isProblemConnected
                  ? 'bg-teal-500/20 text-teal-300 border-teal-500/60 glow-teal'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
              )}
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span>{isProblemConnected ? 'Connected Trajectory View Active' : 'Click to Animate Connected Observations'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-left">
            {[
              { title: 'Blood loss', detail: 'Visual swabs underestimate occult volume until collapse.', signal: 'Fragmented' },
              { title: 'Heart rate', detail: 'Tachycardia dismissed as normal postpartum excitement.', signal: 'Fragmented' },
              { title: 'Blood pressure', detail: 'Vasoconstriction masks hypovolemia until sudden crash.', signal: 'Fragmented' },
              { title: 'Symptoms', detail: 'Pallor and dizziness recorded without linkage to loss.', signal: 'Fragmented' },
              { title: 'Response timing', detail: 'Elapsed protocol time past alert window left untracked.', signal: 'Fragmented' }
            ].map((item, idx) => (
              <div
                key={item.title}
                className={cn(
                  'p-4 rounded-xl border text-xs transition-all duration-300 glass-panel',
                  isProblemConnected
                    ? 'border-teal-500/60 bg-slate-900/90 glow-teal transform -translate-y-1'
                    : 'border-slate-800 bg-slate-950/60'
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-100">{item.title}</span>
                  {isProblemConnected ? (
                    <span className="text-[9px] font-mono text-teal-400 font-bold">LINKED</span>
                  ) : (
                    <span className="text-[9px] font-mono text-rose-400 font-bold">ISOLATED</span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5 leading-snug">{item.detail}</p>
                {isProblemConnected && (
                  <div className="mt-2.5 pt-1.5 border-t border-teal-500/20 text-[9px] font-mono text-teal-300 flex items-center gap-1">
                    <CheckCircle2 className="w-2.5 h-2.5 text-teal-400" />
                    <span>Converged into vector</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. INNOVATION SECTION: TRADITIONAL VS NADIGUARD */}
      {/* ========================================================= */}
      <section className="w-full max-w-5xl px-4 space-y-6">
        <div className="text-center space-y-1.5">
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
            “Most systems detect risk. NadiGuard also watches the response.”
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 font-mono">
            Comparing fragmented static thresholds vs NadiGuard’s continuous closed-loop architecture
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          {/* Traditional */}
          <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800 text-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase font-bold text-slate-400">
                TRADITIONAL ALERTING
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                Static Threshold
              </span>
            </div>
            <div className="space-y-2 text-slate-400 font-mono">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between">
                <span>Observation</span>
                <span className="text-[10px] text-slate-600">Static single value</span>
              </div>
              <div className="text-center text-slate-600">↓</div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between">
                <span>Alert</span>
                <span className="text-[10px] text-rose-400 font-mono">Alarm Fatigue</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 pt-3 border-t border-slate-800 leading-relaxed">
              Stops at alert generation. No tracking of whether bedside clinical teams actually respond, reassess, or initiate emergency care bundles before irreversible decompensation.
            </p>
          </div>

          {/* NadiGuard */}
          <div className="p-6 rounded-2xl bg-teal-950/20 border border-teal-500/50 text-xs space-y-4 glow-teal">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase font-bold text-teal-300">
                NADIGUARD CONTINUOUS ARCHITECTURE
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/40">
                Temporal + Closed-Loop
              </span>
            </div>
            <div className="space-y-1.5 font-mono text-[11px]">
              {[
                'Observation',
                'Trajectory',
                'Data Confidence',
                'Risk',
                'Escalation Debt',
                'Response',
                'Continuity'
              ].map((step, idx) => (
                <div key={step} className="flex items-center gap-2">
                  <div className="px-3 py-1 rounded-lg bg-slate-900 border border-teal-500/30 text-teal-200 font-bold flex-1 flex items-center justify-between">
                    <span>{idx + 1}. {step}</span>
                    <span className="text-[10px] text-teal-400/70 font-normal">
                      {idx === 1 ? 'Rate-of-change' : idx === 2 ? 'Explicit UNCERTAIN' : idx === 4 ? 'Compounding delay' : 'Deterministic'}
                    </span>
                  </div>
                  {idx < 6 && <span className="text-teal-400 font-bold">↓</span>}
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed pt-2 border-t border-teal-500/30">
              Connects rate-of-change physiology with active care bundle execution to guarantee closed-loop safety and eliminate bedside delay debt.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. THREE PILLARS */}
      {/* ========================================================= */}
      <section className="w-full max-w-5xl px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 glass-panel glass-panel-hover">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 mb-2">
              <Activity className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-100 uppercase font-mono tracking-wide">
              TRAJECTORY INTELLIGENCE
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Understand how the patient is changing. Detects occult shock index divergence and narrowing pulse pressure long before blood pressure collapses.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 glass-panel glass-panel-hover">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-2">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-100 uppercase font-mono tracking-wide">
              NO FALSE CONFIDENCE
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Missing or stale data can produce UNCERTAIN. Never allows silence or missing critical parameters to produce reassuring Green status.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 glass-panel glass-panel-hover">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-2">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-100 uppercase font-mono tracking-wide">
              CLOSED-LOOP RESPONSE
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Track whether the response actually progresses. Quantifies Escalation Debt when care bundles lag behind physiological deterioration.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. LIVE PREVIEW: MINIATURE COMMAND CENTER (NG-024) */}
      {/* ========================================================= */}
      <section className="w-full max-w-5xl px-4 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-teal-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 font-mono">
              MINIATURE COMMAND CENTER PREVIEW · SYNTHETIC PATIENT NG-024
            </h3>
          </div>
          <span className="text-xs font-mono text-rose-400 font-bold">CRITICAL COHORT</span>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/90 border border-rose-500/50 shadow-2xl space-y-4 glow-rose">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-sm text-teal-300 bg-slate-950 px-2.5 py-0.5 rounded border border-slate-800">
                  {ng024.id}
                </span>
                <span className="font-bold text-lg text-slate-100">{ng024.name}</span>
                <span className="text-xs text-slate-400">({ng024.bedNumber})</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {ng024.age}y · G{ng024.gravida}P{ng024.para} · Delivered {ng024.deliveryTimestamp} · {ng024.deliveryType.replace('_', ' ')}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 uppercase">
                RED · DETERIORATING TRAJECTORY
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs font-mono">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-400">DATA CONFIDENCE:</div>
              <div className="text-sm font-bold text-teal-300 mt-1">HIGH (92%)</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-400">SHOCK INDEX:</div>
              <div className="text-sm font-bold text-rose-400 mt-1">{ng024.riskAssessment.shockIndex.toFixed(2)}</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-400">ESCALATION DEBT:</div>
              <div className="text-sm font-bold text-rose-400 mt-1">84 ↑ (RISING)</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-400">RESPONSE:</div>
              <div className="text-sm font-bold text-amber-400 mt-1">REASSESSMENT OVERDUE</div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <Button size="sm" variant="primary" onClick={() => handleLaunchPatient(ng024.id)}>
              <span>Open Patient Monitoring</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 7. IMPACT SECTION */}
      {/* ========================================================= */}
      <section className="w-full max-w-5xl px-4 text-center space-y-4">
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
          “From detection to coordinated action.”
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
          {['Monitor', 'Understand', 'Respond', 'Refer', 'Learn'].map((step, idx) => (
            <div key={step} className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center glass-panel glass-panel-hover">
              <div className="text-[10px] font-mono text-teal-400 font-semibold">PHASE 0{idx + 1}</div>
              <div className="text-sm font-bold text-slate-100 mt-1">{step}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 8. FINAL CTA & DISCLAIMER FOOTER */}
      {/* ========================================================= */}
      <section className="w-full max-w-4xl px-4 text-center space-y-4 pt-6 border-t border-slate-900">
        <Button
          size="lg"
          variant="primary"
          onClick={() => navigate('/command-center')}
          className="px-8 py-3.5 text-sm font-semibold shadow-xl shadow-teal-950/40 glow-teal hover:scale-105 transition-transform"
        >
          <span>Enter Command Center</span>
          <ArrowRight className="w-4 h-4 ml-1.5" />
        </Button>

        <p className="text-[11px] text-slate-500 font-mono">
          Synthetic demonstration environment · Research prototype · Not for clinical decision-making.
        </p>
      </section>

      {/* Grand Judge Demo Modal */}
      <GrandJudgeDemoModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
      />

    </div>
  );
};
