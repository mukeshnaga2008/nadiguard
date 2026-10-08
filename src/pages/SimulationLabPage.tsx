import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSimulationStore } from '../stores/simulationStore';
import { usePatientStore } from '../stores/patientStore';
import { useAlertStore } from '../stores/alertStore';
import { useUIStore } from '../stores/uiStore';
import {
  FlaskConical,
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Clock,
  ArrowRight,
  FileText,
  UserCheck,
  Activity,
  Layers
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { getTrajectoryBadge, cn } from '../lib/utils';

type ScenarioId = 'NG-024' | 'NG-027' | 'NG-031' | 'NG-038';

interface StepData {
  step: number;
  time: string;
  sbp: number | string;
  hr: number | string;
  loss: number | string;
  velocity: number;
  acceleration: number;
  si: number | string;
  state: string;
  confidence: string;
  confidenceScore: number;
  debt: number;
  clock: string;
  task: string;
  desc: string;
}

export const SimulationLabPage: React.FC = () => {
  const navigate = useNavigate();
  const { patients, getPatientById } = usePatientStore();
  const { acknowledgeAlert } = useAlertStore();
  const { clinicianName } = useUIStore();

  const [selectedScenario, setSelectedScenario] = useState<ScenarioId>('NG-024');
  const [currentSimStep, setCurrentSimStep] = useState(2); // Step 2 is T+30m by default
  const [isPlaying, setIsPlaying] = useState(false);
  const [ackDone, setAckDone] = useState(false);
  const [reassessedDone, setReassessedDone] = useState(false);
  const [notifiedDone, setNotifiedDone] = useState(false);
  const [referredDone, setReferredDone] = useState(false);
  const [delayedPenalty, setDelayedPenalty] = useState(0);

  // Scenario Datasets
  const scenarioDatasets: Record<ScenarioId, StepData[]> = {
    'NG-024': [
      {
        step: 0,
        time: 'T+00m',
        sbp: 114,
        hr: 76,
        loss: 120,
        velocity: 0,
        acceleration: 0,
        si: 0.67,
        state: 'GREEN · PHYSIOLOGIC STABLE',
        confidence: 'HIGH',
        confidenceScore: 94,
        debt: 12,
        clock: '00:00',
        task: 'Bedside Observation ✓',
        desc: 'Delivery completed. Baseline vitals normal. Uterine tone firm.'
      },
      {
        step: 1,
        time: 'T+15m',
        sbp: 108,
        hr: 88,
        loss: 280,
        velocity: 10.7,
        acceleration: 2.1,
        si: 0.81,
        state: 'GREEN · OCCULT MONITORING',
        confidence: 'HIGH',
        confidenceScore: 92,
        debt: 24,
        clock: '00:00',
        task: 'Bedside Observation ✓',
        desc: 'Occult blood loss begins. Heart rate creeps to 88 bpm. Drape shows 280 mL cumulative.'
      },
      {
        step: 2,
        time: 'T+30m',
        sbp: 102,
        hr: 102,
        loss: 460,
        velocity: 12.0,
        acceleration: 4.3,
        si: 1.00,
        state: 'AMBER · TRAJECTORY DIVERGENCE',
        confidence: 'HIGH',
        confidenceScore: 90,
        debt: 48,
        clock: '02:15',
        task: 'Alert Acknowledged ✓',
        desc: 'Shock Index crosses 1.0 threshold (HR 102 / SBP 102). NadiGuard triggers AMBER alert.'
      },
      {
        step: 3,
        time: 'T+45m',
        sbp: 94,
        hr: 118,
        loss: 680,
        velocity: 14.7,
        acceleration: 6.8,
        si: 1.25,
        state: 'RED · CRITICAL DECOMPENSATION',
        confidence: 'HIGH',
        confidenceScore: 91,
        debt: 84,
        clock: '04:32',
        task: 'Reassessment OVERDUE',
        desc: 'Severe occult decompensation: SI 1.25, SBP 94 mmHg, Pulse Pressure narrows to 22 mmHg.'
      }
    ],
    'NG-027': [
      {
        step: 0,
        time: 'T+00m',
        sbp: 118,
        hr: 72,
        loss: 90,
        velocity: 0,
        acceleration: 0,
        si: 0.61,
        state: 'GREEN · STABLE',
        confidence: 'HIGH',
        confidenceScore: 95,
        debt: 0,
        clock: '00:00',
        task: 'Routine Care ✓',
        desc: 'Normal vaginal delivery. Firm contracted uterus. Vitals within expected physiologic range.'
      },
      {
        step: 1,
        time: 'T+15m',
        sbp: 116,
        hr: 74,
        loss: 140,
        velocity: 3.3,
        acceleration: 0,
        si: 0.64,
        state: 'GREEN · STABLE',
        confidence: 'HIGH',
        confidenceScore: 95,
        debt: 0,
        clock: '00:00',
        task: 'Routine Care ✓',
        desc: 'Physiologic lochia only. Minimal blood loss velocity. Vitals remain stable.'
      },
      {
        step: 2,
        time: 'T+30m',
        sbp: 118,
        hr: 76,
        loss: 180,
        velocity: 2.7,
        acceleration: 0,
        si: 0.64,
        state: 'GREEN · STABLE',
        confidence: 'HIGH',
        confidenceScore: 95,
        debt: 0,
        clock: '00:00',
        task: 'Routine Care ✓',
        desc: 'Consistent normal postpartum trajectory. Zero alert triggers generated.'
      },
      {
        step: 3,
        time: 'T+45m',
        sbp: 116,
        hr: 74,
        loss: 210,
        velocity: 2.0,
        acceleration: 0,
        si: 0.64,
        state: 'GREEN · STABLE',
        confidence: 'HIGH',
        confidenceScore: 96,
        debt: 0,
        clock: '00:00',
        task: 'Routine Care ✓',
        desc: 'Recovery progressing normally. Patient prepared for standard postnatal ward transfer.'
      }
    ],
    'NG-031': [
      {
        step: 0,
        time: 'T+00m',
        sbp: 142,
        hr: 80,
        loss: 80,
        velocity: 0,
        acceleration: 0,
        si: 0.56,
        state: 'AMBER · ELEVATED SBP',
        confidence: 'HIGH',
        confidenceScore: 90,
        debt: 15,
        clock: '00:00',
        task: 'Booking Vitals Verified ✓',
        desc: 'Preeclamptic postpartum admission. Baseline SBP elevated at 142 mmHg.'
      },
      {
        step: 1,
        time: 'T+15m',
        sbp: 154,
        hr: 86,
        loss: 110,
        velocity: 2.0,
        acceleration: 0,
        si: 0.56,
        state: 'AMBER · HYPERTENSIVE URGENCY',
        confidence: 'HIGH',
        confidenceScore: 88,
        debt: 35,
        clock: '05:00',
        task: 'Labetalol Protocol Active',
        desc: 'Systolic BP increases to 154 mmHg. Severe headache reported. Protocol timer initiated.'
      },
      {
        step: 2,
        time: 'T+30m',
        sbp: 168,
        hr: 94,
        loss: 130,
        velocity: 1.3,
        acceleration: 0,
        si: 0.56,
        state: 'RED · SEVERE HYPERTENSION',
        confidence: 'HIGH',
        confidenceScore: 88,
        debt: 65,
        clock: '15:00',
        task: 'Second Line Drug OVERDUE',
        desc: 'Critical hypertensive spike: SBP 168 mmHg. IV labetalol administration delayed past window.'
      },
      {
        step: 3,
        time: 'T+45m',
        sbp: 174,
        hr: 98,
        loss: 150,
        velocity: 1.3,
        acceleration: 0,
        si: 0.56,
        state: 'RED · RESPONSE LAG CRITICAL',
        confidence: 'HIGH',
        confidenceScore: 86,
        debt: 88,
        clock: '22:00',
        task: 'Obstetric Consult OVERDUE',
        desc: 'Escalation debt compounding due to delayed physician notification and magnesium infusion.'
      }
    ],
    'NG-038': [
      {
        step: 0,
        time: 'T+00m',
        sbp: 112,
        hr: 78,
        loss: 100,
        velocity: 0,
        acceleration: 0,
        si: 0.70,
        state: 'GREEN · BASELINE COMPLETE',
        confidence: 'HIGH',
        confidenceScore: 92,
        debt: 0,
        clock: '00:00',
        task: 'Baseline Verified ✓',
        desc: 'Initial postpartum observations recorded. Normal parameters.'
      },
      {
        step: 1,
        time: 'T+15m',
        sbp: 110,
        hr: 80,
        loss: 180,
        velocity: 5.3,
        acceleration: 0,
        si: 0.73,
        state: 'GREEN · FRESH VITALS',
        confidence: 'MEDIUM',
        confidenceScore: 72,
        debt: 10,
        clock: '00:00',
        task: 'Vitals Checked ✓',
        desc: 'Vitals stable but blood loss measurement interval approaching freshness limit.'
      },
      {
        step: 2,
        time: 'T+30m',
        sbp: '110 (Stale)',
        hr: 82,
        loss: 180,
        velocity: 0,
        acceleration: 0,
        si: 0.75,
        state: 'AMBER · STALE OBSERVATION',
        confidence: 'LOW',
        confidenceScore: 48,
        debt: 20,
        clock: '00:00',
        task: 'Repeat Vitals Due',
        desc: 'Blood pressure reading is 30 minutes old. Epistemic confidence degrades to LOW.'
      },
      {
        step: 3,
        time: 'T+45m',
        sbp: 'Unverified',
        hr: 'Missing',
        loss: 'Missing',
        velocity: 0,
        acceleration: 0,
        si: 'N/A',
        state: 'UNCERTAIN · DATA GAP',
        confidence: 'UNCERTAIN',
        confidenceScore: 0,
        debt: 40,
        clock: '00:00',
        task: 'MANDATORY REASSESSMENT',
        desc: 'No reliable data = No false confidence. System safely outputs UNCERTAIN rather than Green.'
      }
    ]
  };

  const currentSteps = scenarioDatasets[selectedScenario];
  const currentData = currentSteps[currentSimStep] || currentSteps[0];

  // Auto-play timer
  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentSimStep((prev) => {
          if (prev < currentSteps.length - 1) {
            return prev + 1;
          } else {
            setIsPlaying(false);
            return prev;
          }
        });
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentSteps.length]);

  const handleStepPlus5 = () => {
    if (currentSimStep < currentSteps.length - 1) setCurrentSimStep(currentSimStep + 1);
  };

  const handleStepPlus15 = () => {
    if (currentSimStep < currentSteps.length - 1) setCurrentSimStep(currentSimStep + 1);
  };

  const handleReset = () => {
    setCurrentSimStep(0);
    setIsPlaying(false);
    setAckDone(false);
    setReassessedDone(false);
    setNotifiedDone(false);
    setReferredDone(false);
    setDelayedPenalty(0);
  };

  const handleAcknowledge = () => {
    setAckDone(true);
    acknowledgeAlert('alt-024-1', clinicianName);
  };

  const handleReassessNow = () => {
    setReassessedDone(true);
    setAckDone(true);
    acknowledgeAlert('alt-024-2', clinicianName);
  };

  const handleDelayResponse = () => {
    // Demonstrates escalating debt penalty when workflow is delayed
    setDelayedPenalty((prev) => prev + 25);
  };

  // Effective Escalation Debt calculation
  const effectiveDebt = reassessedDone
    ? 28
    : Math.min(100, currentData.debt + delayedPenalty);

  return (
    <div className="space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-teal-400" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 uppercase">
              NADIGUARD SIMULATION LAB
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/10 text-teal-300 border border-teal-500/30 uppercase">
              CONTROLLED SYNTHETIC SCENARIO
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            “Watch deterioration unfold. Test the response.” · The Live Hackathon Judging Environment
          </p>
        </div>

        {/* Continuity Passport Ready Indicator */}
        {reassessedDone && (
          <div className="animate-in fade-in duration-300">
            <Button
              size="sm"
              variant="primary"
              onClick={() => navigate('/continuity/NG-024')}
              className="shadow-lg shadow-teal-950/40"
            >
              <FileText className="w-3.5 h-3.5 mr-1.5" />
              <span>Continuity Passport Ready →</span>
            </Button>
          </div>
        )}
      </div>

      {/* 2. Archetype Selector Tabs: NG-024, NG-027, NG-031, NG-038 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          { id: 'NG-024' as ScenarioId, label: 'DETERIORATING', name: 'NG-024', sub: 'Occult PPH & Atony', color: 'border-rose-500/40 text-rose-300' },
          { id: 'NG-027' as ScenarioId, label: 'STABLE', name: 'NG-027', sub: 'Normal Recovery', color: 'border-teal-500/30 text-teal-300' },
          { id: 'NG-031' as ScenarioId, label: 'RESPONSE DELAY', name: 'NG-031', sub: 'Preeclampsia Urgency', color: 'border-purple-500/30 text-purple-300' },
          { id: 'NG-038' as ScenarioId, label: 'DATA GAP', name: 'NG-038', sub: 'Epistemic Uncertainty', color: 'border-amber-500/30 text-amber-300' }
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => { setSelectedScenario(item.id); handleReset(); }}
            className={`p-3 rounded-xl border text-left transition-all ${
              selectedScenario === item.id
                ? 'bg-slate-900 border-teal-500 shadow-md ring-1 ring-teal-500/40'
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="text-[10px] font-mono font-bold uppercase text-teal-400">{item.label}</div>
            <div className="text-sm font-bold text-slate-100 mt-0.5">{item.name}</div>
            <div className="text-[10px] text-slate-400 truncate mt-0.5">{item.sub}</div>
          </button>
        ))}
      </div>

      {/* 3. Primary Playback & Response Control Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* Left: Simulation Playback Controls */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono">
              TIMELINE CONTROLS
            </h3>
            <span className="text-xs font-mono text-teal-400 font-bold">{currentData.time}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={isPlaying ? 'secondary' : 'primary'}
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? <Pause className="w-4 h-4 mr-1" /> : <Play className="w-4 h-4 mr-1" />}
              <span>{isPlaying ? 'PAUSE' : 'START'}</span>
            </Button>

            <Button size="sm" variant="outline" onClick={handleStepPlus5}>
              <span>STEP +5 MIN</span>
            </Button>

            <Button size="sm" variant="outline" onClick={handleStepPlus15}>
              <span>STEP +15 MIN</span>
            </Button>

            <Button size="sm" variant="ghost" onClick={handleReset} title="Reset scenario">
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed font-sans pt-1">
            {currentData.desc}
          </p>
        </div>

        {/* Right 2 cols: Response Action Controls (The Grand Demo Action Trigger) */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900 border border-teal-500/40 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                RESPONSE WORKFLOW CONTROLS · CLOSED-LOOP ACTION
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-400">
              Interactive Bedside Intervention
            </span>
          </div>

          {/* Action Buttons: ACKNOWLEDGE, REASSESS, NOTIFY, REFER, DELAY RESPONSE */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <Button
              size="sm"
              variant={ackDone ? 'secondary' : 'outline'}
              onClick={handleAcknowledge}
              className={ackDone ? 'border-teal-500 text-teal-300' : ''}
            >
              {ackDone ? 'ACKNOWLEDGED ✓' : 'ACKNOWLEDGE'}
            </Button>

            <Button
              size="sm"
              variant={reassessedDone ? 'secondary' : 'primary'}
              onClick={handleReassessNow}
              className={reassessedDone ? 'border-teal-500 text-teal-300' : 'bg-teal-600 hover:bg-teal-500'}
            >
              {reassessedDone ? 'REASSESSED ✓' : 'REASSESS NOW'}
            </Button>

            <Button
              size="sm"
              variant={notifiedDone ? 'secondary' : 'outline'}
              onClick={() => setNotifiedDone(true)}
              disabled={!reassessedDone}
            >
              {notifiedDone ? 'NOTIFIED ✓' : 'NOTIFY CLINICIAN'}
            </Button>

            <Button
              size="sm"
              variant={referredDone ? 'secondary' : 'outline'}
              onClick={() => setReferredDone(true)}
              disabled={!notifiedDone}
            >
              {referredDone ? 'REFERRED ✓' : 'REFER PATIENT'}
            </Button>

            <Button
              size="sm"
              variant="danger"
              onClick={handleDelayResponse}
              className="col-span-2 sm:col-span-1"
              title="Simulate delay to demonstrate rising Escalation Debt"
            >
              DELAY RESPONSE
            </Button>
          </div>

          {/* Dynamic Feedback Banner */}
          {reassessedDone ? (
            <div className="p-3 rounded-lg bg-teal-950/30 border border-teal-500/40 text-xs text-teal-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-400 flex-shrink-0" />
                <span>Response state progressed: Protocol task completed, response delay stopped increasing. Continuity Passport ready!</span>
              </div>
              <Button size="xs" variant="primary" onClick={() => navigate('/continuity/NG-024')}>
                Open Passport
              </Button>
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-rose-950/20 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
              <Clock className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>
                Response clock: <strong>{currentData.clock}</strong> · Delay accumulating. Click “REASSESS NOW” to complete protocol task and halt debt accumulation.
              </span>
            </div>
          )}
        </div>

      </div>

      {/* 4. Live Synchronized Deterministic Output Snapshot */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono">
            LIVE DETERMINISTIC PIPELINE SNAPSHOT · SIMULATION STATE
          </h3>
          <span className="text-[10px] font-mono text-teal-400">Updates live with scenario time</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 text-center font-mono text-xs">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase">State Tier</div>
            <div className={cn(
              'text-xs font-bold mt-1',
              currentData.state.includes('RED')
                ? 'text-rose-400'
                : currentData.state.includes('AMBER')
                ? 'text-amber-400'
                : currentData.state.includes('UNCERTAIN')
                ? 'text-purple-400'
                : 'text-emerald-400'
            )}>
              {currentData.state}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase">Shock Index</div>
            <div className="text-lg font-bold text-teal-300 mt-1 tabular-nums">
              {typeof currentData.si === 'number' ? currentData.si.toFixed(2) : currentData.si}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase">BP / HR</div>
            <div className="text-base font-bold text-slate-200 mt-1 tabular-nums">
              {currentData.sbp} / {currentData.hr}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase">Blood Loss</div>
            <div className="text-base font-bold text-rose-400 mt-1 tabular-nums">
              {currentData.loss} {typeof currentData.loss === 'number' ? 'mL' : ''}
            </div>
            <div className="text-[9px] text-slate-500 mt-0.5">
              Vel: {currentData.velocity} mL/min
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase">Escalation Debt</div>
            <div className={cn(
              'text-lg font-bold mt-1 tabular-nums',
              reassessedDone ? 'text-teal-400' : 'text-rose-400'
            )}>
              {effectiveDebt} {reassessedDone ? '✓ (Capped)' : '↑ (Rising)'}
            </div>
            <div className="text-[9px] text-slate-500 mt-0.5">
              Clock: {currentData.clock}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase">Data Confidence</div>
            <div className={cn(
              'text-base font-bold mt-1',
              currentData.confidence === 'UNCERTAIN'
                ? 'text-purple-400'
                : currentData.confidence === 'LOW'
                ? 'text-rose-400'
                : currentData.confidence === 'MEDIUM'
                ? 'text-amber-400'
                : 'text-teal-300'
            )}>
              {currentData.confidence}
            </div>
            <div className="text-[9px] text-slate-500 mt-0.5">
              Protocol: {currentData.task}
            </div>
          </div>
        </div>

        {/* Safety Disclaimer */}
        <div className="pt-2 text-center text-[10px] text-slate-500 font-mono italic">
          “Research prototype demonstration only. Never predicts actual patient clinical outcomes or replaces independent clinical evaluation.”
        </div>
      </div>

    </div>
  );
};
