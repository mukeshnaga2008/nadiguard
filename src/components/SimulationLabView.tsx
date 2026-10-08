import React, { useEffect } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Activity, 
  Droplets, 
  ArrowRight, 
  Info 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip,
  Legend
} from 'recharts';
import { useClinicalStore } from '../store/clinicalStore';
import { ScenarioType } from '../types/clinical';

interface SimulationStepData {
  step: number;
  timeLabel: string;
  minutes: number;
  bloodLoss: number;
  hr: number;
  sbp: number;
  expectedState: 'GREEN' | 'AMBER' | 'RED';
  notes: string;
}

const DETERIORATING_SEQUENCE: SimulationStepData[] = [
  {
    step: 0,
    timeLabel: '0 min (Delivery)',
    minutes: 0,
    bloodLoss: 80,
    hr: 78,
    sbp: 116,
    expectedState: 'GREEN',
    notes: 'Placenta delivered complete. Physiological baseline within expected parameters.'
  },
  {
    step: 1,
    timeLabel: '20 min Postpartum',
    minutes: 20,
    bloodLoss: 190,
    hr: 89,
    sbp: 111,
    expectedState: 'GREEN',
    notes: 'Subtle velocity drift (+5.5 mL/min). HR drifts up by 11 bpm from baseline.'
  },
  {
    step: 2,
    timeLabel: '40 min Postpartum',
    minutes: 40,
    bloodLoss: 310,
    hr: 99,
    sbp: 105,
    expectedState: 'AMBER',
    notes: 'Blood loss rate sustained (+6.0 mL/min). Shock Index rises to 0.94. Reassessment recommended.'
  },
  {
    step: 3,
    timeLabel: '50 min Postpartum',
    minutes: 50,
    bloodLoss: 430,
    hr: 109,
    sbp: 99,
    expectedState: 'RED',
    notes: 'Rapid acceleration (+12.0 mL/min). Shock Index reaches 1.10. Urgent clinical review recommended.'
  }
];

const NORMAL_SEQUENCE: SimulationStepData[] = [
  {
    step: 0,
    timeLabel: '0 min (Delivery)',
    minutes: 0,
    bloodLoss: 80,
    hr: 78,
    sbp: 116,
    expectedState: 'GREEN',
    notes: 'Delivery completed. Stable physiological baseline.'
  },
  {
    step: 1,
    timeLabel: '20 min Postpartum',
    minutes: 20,
    bloodLoss: 120,
    hr: 80,
    sbp: 116,
    expectedState: 'GREEN',
    notes: 'Normal hemostasis. Minor blood loss accumulation (+2.0 mL/min).'
  },
  {
    step: 2,
    timeLabel: '40 min Postpartum',
    minutes: 40,
    bloodLoss: 145,
    hr: 79,
    sbp: 118,
    expectedState: 'GREEN',
    notes: 'Lochia minimal. Vital signs steady. Shock Index 0.67.'
  },
  {
    step: 3,
    timeLabel: '50 min Postpartum',
    minutes: 50,
    bloodLoss: 155,
    hr: 78,
    sbp: 118,
    expectedState: 'GREEN',
    notes: 'Complete stability confirmed. On track for routine recovery ward stay.'
  }
];

const DELAY_SEQUENCE: SimulationStepData[] = [
  {
    step: 0,
    timeLabel: '0 min (Delivery)',
    minutes: 0,
    bloodLoss: 80,
    hr: 78,
    sbp: 116,
    expectedState: 'GREEN',
    notes: 'Postpartum baseline established.'
  },
  {
    step: 1,
    timeLabel: '20 min Postpartum',
    minutes: 20,
    bloodLoss: 190,
    hr: 89,
    sbp: 111,
    expectedState: 'GREEN',
    notes: 'Velocity drift emerging. Clinical staff busy with twin delivery in Room 3.'
  },
  {
    step: 2,
    timeLabel: '40 min Postpartum',
    minutes: 40,
    bloodLoss: 310,
    hr: 99,
    sbp: 105,
    expectedState: 'AMBER',
    notes: 'Alert generated but bedside acknowledgment delayed.'
  },
  {
    step: 3,
    timeLabel: '50 min Postpartum',
    minutes: 50,
    bloodLoss: 430,
    hr: 109,
    sbp: 99,
    expectedState: 'RED',
    notes: 'RED state reached under response latency. Prototype flags delayed escalation gap.'
  }
];

export const SimulationLabView: React.FC = () => {
  const { 
    simulationScenario, 
    setSimulationScenario, 
    simulationStep, 
    setSimulationStep, 
    simulationIsPlaying, 
    toggleSimulationPlay, 
    advanceSimulationStep,
    setSelectedPatientId,
    setActiveNavTab 
  } = useClinicalStore();

  const getSequence = (scenario: ScenarioType): SimulationStepData[] => {
    switch (scenario) {
      case 'NORMAL':
        return NORMAL_SEQUENCE;
      case 'RESPONSE_DELAY':
        return DELAY_SEQUENCE;
      case 'DETERIORATING':
      default:
        return DETERIORATING_SEQUENCE;
    }
  };

  const sequence = getSequence(simulationScenario);
  const currentData = sequence[simulationStep] || sequence[0];

  // Auto-play interval
  useEffect(() => {
    let timer: any = null;
    if (simulationIsPlaying) {
      timer = setInterval(() => {
        advanceSimulationStep();
      }, 2500);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [simulationIsPlaying, advanceSimulationStep]);

  // Dynamic Chart points up to current active step
  const activeChartData = sequence.slice(0, simulationStep + 1).map((item) => ({
    time: `${item.minutes}m`,
    bloodLoss: item.bloodLoss,
    hr: item.hr,
    sbp: item.sbp,
    shockIndex: Number((item.hr / item.sbp).toFixed(2))
  }));

  // State Transition badge
  let transitionBadge = null;
  if (currentData.expectedState === 'GREEN') {
    transitionBadge = (
      <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-950/90 text-emerald-300 border border-emerald-600/60">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
        GREEN — Physiologically Stable
      </span>
    );
  } else if (currentData.expectedState === 'AMBER') {
    transitionBadge = (
      <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-950/90 text-amber-300 border border-amber-600/60 animate-pulse">
        <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
        AMBER — Reassessment Recommended
      </span>
    );
  } else {
    transitionBadge = (
      <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-rose-950/90 text-rose-300 border border-rose-600/70 animate-pulse">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-400"></span>
        RED — Urgent Clinical Review Recommended
      </span>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Title & Subtitle (Verbatim required) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-teal-950 text-teal-300 border border-teal-800 uppercase tracking-wider">
              Interactive Testbed
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Deterministic Trajectory Simulation
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            NadiGuard Simulation Lab
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Demonstrate how a patient trajectory changes over time.
          </p>
        </div>

        {/* View in Patient Monitoring Action */}
        <button
          onClick={() => {
            setSelectedPatientId('P-1024');
            setActiveNavTab('patient');
          }}
          className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 border border-slate-700 transition cursor-pointer"
        >
          <span>Open Full Patient Monitor</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 3 SCENARIO BUTTONS (NORMAL, DETERIORATING, RESPONSE DELAY) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Scenario 1: NORMAL */}
        <button
          onClick={() => setSimulationScenario('NORMAL')}
          className={`p-5 rounded-xl text-left border transition-all cursor-pointer ${
            simulationScenario === 'NORMAL'
              ? 'bg-slate-900 border-teal-500 shadow-lg shadow-teal-950/50 ring-1 ring-teal-500/50'
              : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              NORMAL
            </span>
            {simulationScenario === 'NORMAL' && (
              <span className="text-[10px] px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800">
                Active
              </span>
            )}
          </div>
          <h4 className="text-sm font-bold text-white mb-1">Stable Postpartum Pattern</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Stable postpartum observation pattern. Minimal blood loss velocity with steady vitals.
          </p>
        </button>

        {/* Scenario 2: DETERIORATING */}
        <button
          onClick={() => setSimulationScenario('DETERIORATING')}
          className={`p-5 rounded-xl text-left border transition-all cursor-pointer ${
            simulationScenario === 'DETERIORATING'
              ? 'bg-slate-900 border-amber-500 shadow-lg shadow-amber-950/50 ring-1 ring-amber-500/50'
              : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              DETERIORATING
            </span>
            {simulationScenario === 'DETERIORATING' && (
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                Active
              </span>
            )}
          </div>
          <h4 className="text-sm font-bold text-white mb-1">Physiological Drift</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Increasing blood-loss velocity and physiological drift (HR rising, SBP falling).
          </p>
        </button>

        {/* Scenario 3: RESPONSE DELAY */}
        <button
          onClick={() => setSimulationScenario('RESPONSE_DELAY')}
          className={`p-5 rounded-xl text-left border transition-all cursor-pointer ${
            simulationScenario === 'RESPONSE_DELAY'
              ? 'bg-slate-900 border-rose-500 shadow-lg shadow-rose-950/50 ring-1 ring-rose-500/50'
              : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400"></span>
              RESPONSE DELAY
            </span>
            {simulationScenario === 'RESPONSE_DELAY' && (
              <span className="text-[10px] px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800">
                Active
              </span>
            )}
          </div>
          <h4 className="text-sm font-bold text-white mb-1">Escalation Latency</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Trajectory worsens while bedside response actions are delayed. Demonstrates Escalation Debt precursor.
          </p>
        </button>

      </div>

      {/* TIMELINE STEPPER CONTROLLER */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleSimulationPlay}
              className={`px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 cursor-pointer transition shadow-md ${
                simulationIsPlaying
                  ? 'bg-amber-600 hover:bg-amber-500 text-slate-950'
                  : 'bg-teal-600 hover:bg-teal-500 text-white'
              }`}
            >
              {simulationIsPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Playback</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Auto-Play Sequence (2.5s)</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                setSimulationStep(0);
                if (simulationIsPlaying) toggleSimulationPlay();
              }}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
              title="Reset to Step 1"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <span className="text-xs text-slate-400 font-mono hidden md:inline">
              Step {simulationStep + 1} of {sequence.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Trajectory Transition:</span>
            {transitionBadge}
          </div>
        </div>

        {/* 4 Discrete Step Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {sequence.map((item, idx) => {
            const isActive = idx === simulationStep;
            const isPast = idx < simulationStep;
            
            let badgeBg = "bg-emerald-950/80 text-emerald-300 border-emerald-700/50";
            if (item.expectedState === 'AMBER') badgeBg = "bg-amber-950/80 text-amber-300 border-amber-700/50";
            if (item.expectedState === 'RED') badgeBg = "bg-rose-950/80 text-rose-300 border-rose-700/50";

            return (
              <button
                key={item.step}
                onClick={() => setSimulationStep(idx)}
                className={`p-4 rounded-xl text-left border transition cursor-pointer relative ${
                  isActive
                    ? 'bg-slate-950 border-teal-500 shadow-md ring-2 ring-teal-500/40'
                    : isPast
                    ? 'bg-slate-900/90 border-slate-700/70 hover:border-slate-600'
                    : 'bg-slate-950/50 border-slate-800/80 opacity-60 hover:opacity-90'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-white font-mono">
                    Obs {idx + 1}: {item.timeLabel}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badgeBg}`}>
                    {item.expectedState}
                  </span>
                </div>

                <div className="space-y-1 font-mono text-xs">
                  <div className="text-rose-400 font-bold flex justify-between">
                    <span>Blood Loss:</span>
                    <span>{item.bloodLoss} mL</span>
                  </div>
                  <div className="text-slate-300 flex justify-between">
                    <span>Vitals (HR/SBP):</span>
                    <span>{item.hr} bpm / {item.sbp} mmHg</span>
                  </div>
                  <div className="text-amber-400 flex justify-between">
                    <span>Shock Index:</span>
                    <span>{(item.hr / item.sbp).toFixed(2)}</span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 mt-2.5 font-sans leading-tight border-t border-slate-800/80 pt-2 line-clamp-2">
                  {item.notes}
                </p>
              </button>
            );
          })}
        </div>

      </div>

      {/* DYNAMIC PROGRESSION PREVIEW CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Dynamic Cumulative Blood Loss */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-md">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Droplets className="w-4 h-4 text-rose-400" />
              <span>Simulated Blood Loss Progression</span>
            </h4>
            <span className="text-[11px] font-mono text-slate-400">
              Active: {currentData.bloodLoss} mL
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activeChartData} margin={{ top: 10, right: 15, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} domain={[0, 480]} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="bloodLoss" 
                  name="Blood Loss (mL)" 
                  stroke="#f43f5e" 
                  strokeWidth={3} 
                  dot={{ fill: '#f43f5e', r: 5 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dynamic Vitals & SI */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-md">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-teal-400" />
              <span>Simulated Vital Drift (HR vs SBP)</span>
            </h4>
            <span className="text-[11px] font-mono text-slate-400">
              HR: {currentData.hr} | SBP: {currentData.sbp}
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activeChartData} margin={{ top: 10, right: 15, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} domain={[60, 130]} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Legend verticalAlign="top" height={25} wrapperStyle={{ fontSize: '11px' }} />
                <Line 
                  type="monotone" 
                  dataKey="hr" 
                  name="Heart Rate" 
                  stroke="#f59e0b" 
                  strokeWidth={2.5} 
                  dot={{ fill: '#f59e0b', r: 4 }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="sbp" 
                  name="Systolic BP" 
                  stroke="#06b6d4" 
                  strokeWidth={2.5} 
                  strokeDasharray="5 3"
                  dot={{ fill: '#06b6d4', r: 4 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Safety Notice in Simulation Lab */}
      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-teal-400 shrink-0" />
          <span>
            Transitions (GREEN → AMBER → RED) demonstrate simulation logic only. Not clinically validated thresholds.
          </span>
        </div>
        <button
          onClick={() => {
            setSelectedPatientId('P-1024');
            setActiveNavTab('patient');
          }}
          className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold transition shrink-0 cursor-pointer"
        >
          View Patient P-1024
        </button>
      </div>

    </div>
  );
};
