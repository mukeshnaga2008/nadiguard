import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import {
  Activity,
  PlusCircle,
  FileText,
  ShieldCheck,
  Zap,
  Compass,
  Layers,
  Sparkles
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import { Button } from '../components/ui/Button';
import { DataConfidenceBar } from '../components/clinical/DataConfidenceBar';
import { NewObservationModal } from '../components/clinical/NewObservationModal';
import { TrajectoryVortex3D } from '../components/3d/TrajectoryVortex3D';
import { getTrajectoryBadge, formatMinutesPostpartum, cn } from '../lib/utils';

export const PatientMonitoringPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { patients, getPatientById, setSelectedPatientId } = usePatientStore();

  const [obsModalOpen, setObsModalOpen] = useState(false);
  const [timelineWindow, setTimelineWindow] = useState<'15m' | '30m' | 'full'>('full');
  const [counterfactualSimulated, setCounterfactualSimulated] = useState(false);
  const [viewMode, setViewMode] = useState<'2D_CURVES' | '3D_VECTOR_SPACE'>('2D_CURVES');

  const activePatientId = id || 'NG-024';
  const patient = getPatientById(activePatientId) || patients[0];
  const observations = patient?.observations || [];
  const latestObs = observations[observations.length - 1];

  const trajBadge = getTrajectoryBadge(patient.trajectory.trajectoryClass);

  // Filter observations based on timeline window
  const filteredObservations = React.useMemo(() => {
    if (timelineWindow === '15m') {
      return observations.slice(-2);
    } else if (timelineWindow === '30m') {
      return observations.slice(-3);
    }
    return observations;
  }, [observations, timelineWindow]);

  // Synchronized Multi-Stream Chart Data
  const chartData = filteredObservations.map((obs) => ({
    time: `T+${obs.minutesPostpartum}m`,
    heartRate: obs.vitals.heartRate,
    systolicBP: obs.vitals.systolicBP,
    shockIndex: Number((obs.vitals.heartRate / obs.vitals.systolicBP).toFixed(2)),
    bloodLoss: obs.bloodLoss.cumulativeLossMl,
    lossVelocity: obs.bloodLoss.lossRateMlMin
  }));

  // Calculations for temporal features
  const earliestObs = observations[0];
  const hrDrift = latestObs && earliestObs ? latestObs.vitals.heartRate - earliestObs.vitals.heartRate : 0;
  const sbpTrend = latestObs && earliestObs ? latestObs.vitals.systolicBP - earliestObs.vitals.systolicBP : 0;

  const handlePatientSwitch = (newId: string) => {
    setSelectedPatientId(newId);
    navigate(`/patient/${newId}`);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono font-bold text-base text-teal-300 bg-slate-900 px-2.5 py-1 rounded border border-slate-800">
              {patient.id}
            </span>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
              {patient.name} · Postpartum Monitoring
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 uppercase">
              SYNTHETIC DEMO DATA
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono mt-2">
            <span className="text-rose-400 font-bold">STATE: {patient.riskAssessment.tier}</span>
            <span className="text-slate-600">·</span>
            <span className={cn('font-bold', trajBadge.text)}>
              TRAJECTORY: {patient.trajectory.trajectoryClass.replace('_', ' ')}
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-teal-400 font-bold">
              DATA CONFIDENCE: {patient.dataConfidence.verificationStatus} ({patient.dataConfidence.overallScore}%)
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400">
              Bed {patient.bedNumber} ({patient.wardUnit}) · {formatMinutesPostpartum(latestObs?.minutesPostpartum || 0)}
            </span>
          </div>
        </div>

        {/* Action Controls & Cohort Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Cohort Switcher Buttons */}
          <div className="flex items-center bg-slate-900 p-1 rounded border border-slate-800">
            {patients.map((p) => (
              <button
                key={p.id}
                onClick={() => handlePatientSwitch(p.id)}
                className={cn(
                  'px-2 py-1 rounded text-[11px] font-mono transition-colors',
                  p.id === patient.id
                    ? 'bg-slate-800 text-teal-300 font-bold border border-teal-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                {p.id}
              </button>
            ))}
          </div>

          <Button size="sm" variant="primary" onClick={() => setObsModalOpen(true)}>
            <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
            <span>Record Vitals</span>
          </Button>

          <Button size="sm" variant="secondary" onClick={() => navigate(`/continuity/${patient.id}`)}>
            <FileText className="w-3.5 h-3.5 mr-1.5" />
            <span>Continuity Passport</span>
          </Button>
        </div>
      </div>

      {/* 2. Synchronized Temporal Trajectory Chart & 3D Vector Space */}
      <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/90 shadow-xl space-y-3 glass-panel">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 flex items-center gap-2 font-mono">
                <Activity className="w-4 h-4 text-teal-400" />
                <span>
                  {viewMode === '2D_CURVES'
                    ? 'Synchronized Temporal Trajectory Curves'
                    : '3D Hemodynamic Vector Space (Spatial Convergence)'}
                </span>
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/30">
                {viewMode === '2D_CURVES' ? '2D Projection' : '3D WebGL Mesh'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">
              {viewMode === '2D_CURVES'
                ? 'Blood Loss · Heart Rate · Systolic BP · Shock Index · Blood Loss Velocity (Shared Timeline)'
                : '3D Multi-stream spatial manifold: X (Timeline), Y (Hemodynamic Strain), Z (Response Escalation Lag)'}
            </p>
          </div>

          {/* View Mode Switcher (2D Curves vs 3D Vector Space) & Time Window */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-mono">
              <button
                onClick={() => setViewMode('2D_CURVES')}
                className={cn(
                  'px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5',
                  viewMode === '2D_CURVES'
                    ? 'bg-teal-600 text-white font-bold shadow-md shadow-teal-950/40'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>2D Curves</span>
              </button>
              <button
                onClick={() => setViewMode('3D_VECTOR_SPACE')}
                className={cn(
                  'px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5',
                  viewMode === '3D_VECTOR_SPACE'
                    ? 'bg-teal-600 text-white font-bold glow-teal shadow-md shadow-teal-950/40'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                <Compass className="w-3.5 h-3.5 text-teal-300" />
                <span>3D Vector Space</span>
              </button>
            </div>

            {viewMode === '2D_CURVES' && (
              <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-mono">
                {(['15m', '30m', 'full'] as const).map((w) => (
                  <button
                    key={w}
                    onClick={() => setTimelineWindow(w)}
                    className={cn(
                      'px-2 py-0.5 rounded-lg transition-colors',
                      timelineWindow === w ? 'bg-slate-800 text-teal-300 font-bold border border-teal-500/30' : 'text-slate-400 hover:text-slate-200'
                    )}
                  >
                    {w === 'full' ? 'Full' : w}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* View Mode Content: 3D WebGL vs 2D Recharts */}
        {viewMode === '3D_VECTOR_SPACE' ? (
          <div className="w-full">
            <TrajectoryVortex3D patientId={patient.id} height={360} />
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="vitals" domain={[60, 160]} stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="loss" orientation="right" domain={[0, 800]} stroke="#f43f5e" tick={{ fontSize: 11 }} unit="mL" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    fontSize: '11px',
                    borderRadius: '8px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                
                <Line
                  yAxisId="loss"
                  type="monotone"
                  dataKey="bloodLoss"
                  name="Blood Loss (mL)"
                  stroke="#f43f5e"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#f43f5e' }}
                />
                <Line
                  yAxisId="vitals"
                  type="monotone"
                  dataKey="heartRate"
                  name="Heart Rate (bpm)"
                  stroke="#fbbf24"
                  strokeWidth={2}
                  dot={{ r: 4, fill: '#fbbf24' }}
                />
                <Line
                  yAxisId="vitals"
                  type="monotone"
                  dataKey="systolicBP"
                  name="Systolic BP (mmHg)"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  dot={{ r: 4, fill: '#38bdf8' }}
                />
                <Line
                  yAxisId="vitals"
                  type="monotone"
                  dataKey="shockIndex"
                  name="Shock Index (x100)"
                  stroke="#2dd4bf"
                  strokeWidth={2}
                  dot={{ r: 4, fill: '#2dd4bf' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 3. Temporal Features Panel (Deterministic Calculations) */}
      <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/80 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-teal-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Extracted Temporal Features (Calculated in Pure TypeScript Engine)
            </h3>
          </div>
          <span className="text-[10px] font-mono text-teal-400">Zero Duplication</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 text-center font-mono">
          <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase">Cum. Blood Loss</div>
            <div className="text-base font-bold text-rose-400 mt-0.5">{latestObs?.bloodLoss.cumulativeLossMl || 0} mL</div>
            <div className="text-[9px] text-slate-500">Threshold: 500 mL</div>
          </div>

          <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase">Loss Velocity</div>
            <div className="text-base font-bold text-rose-400 mt-0.5">{latestObs?.bloodLoss.lossRateMlMin || 0} mL/min</div>
            <div className="text-[9px] text-slate-500">Accelerating</div>
          </div>

          <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase">Loss Acceleration</div>
            <div className="text-base font-bold text-amber-400 mt-0.5">+{patient.trajectory.bloodLossAcceleration} mL/min²</div>
            <div className="text-[9px] text-slate-500">Rate-of-change</div>
          </div>

          <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase">Shock Index</div>
            <div className="text-base font-bold text-teal-300 mt-0.5">{patient.riskAssessment.shockIndex.toFixed(2)}</div>
            <div className="text-[9px] text-slate-500">Norm: 0.55-0.70</div>
          </div>

          <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase">HR Drift</div>
            <div className="text-base font-bold text-rose-400 mt-0.5">+{hrDrift} bpm</div>
            <div className="text-[9px] text-slate-500">Compensatory</div>
          </div>

          <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase">SBP Trend</div>
            <div className="text-base font-bold text-sky-400 mt-0.5">{sbpTrend} mmHg</div>
            <div className="text-[9px] text-slate-500">Narrowing PP: {patient.riskAssessment.pulsePressure}</div>
          </div>
        </div>
      </div>

      {/* 4. Data Confidence Engine Panel */}
      <DataConfidenceBar confidence={patient.dataConfidence} />

      {/* 5. "WHAT CHANGED?" EXPLAINABILITY PANEL */}
      <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/90 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              WHAT CHANGED? · Observable Trajectory Explainability
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Deterministic Observable Attribution (No Black Box)
          </span>
        </div>

        {/* Observable Comparison Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase">Blood Loss</div>
            <div className="text-sm font-bold text-rose-400 mt-1">190 → 310 → 680 mL</div>
            <div className="text-[10px] text-slate-500">Velocity increasing</div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase">Heart Rate</div>
            <div className="text-sm font-bold text-amber-400 mt-1">76 → 89 → 118 bpm</div>
            <div className="text-[10px] text-slate-500">Compensatory tachycardia</div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase">Systolic BP</div>
            <div className="text-sm font-bold text-sky-400 mt-1">114 → 105 → 94 mmHg</div>
            <div className="text-[10px] text-slate-500">Narrowing pulse pressure</div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase">Loss Velocity</div>
            <div className="text-sm font-bold text-rose-400 mt-1">0 → 10.7 → 14.7 mL/min</div>
            <div className="text-[10px] text-slate-500">Acceleration detected</div>
          </div>
        </div>

        {/* Drivers Breakdown */}
        <div className="p-3.5 rounded-lg bg-slate-950 border border-teal-500/30 text-xs space-y-1.5 leading-relaxed">
          <div>
            <strong className="text-teal-400 font-mono">PRIMARY DRIVER:</strong> Blood-loss velocity increased (+14.7 mL/min via calibrated collection drape).
          </div>
          <div>
            <strong className="text-amber-400 font-mono">SECONDARY DRIVER:</strong> Heart-rate drift (+42 bpm from booking baseline) crossing systolic blood pressure.
          </div>
          <div>
            <strong className="text-rose-400 font-mono">RESPONSE MODIFIER:</strong> Reassessment overdue past 10-minute protocol target window.
          </div>
          <div className="text-[10px] text-slate-500 italic pt-1 border-t border-slate-800">
            Clinical Rule: Never output “AI says patient is in danger.” System highlights observable trajectory changes and protocol response status.
          </div>
        </div>
      </div>

      {/* 5. SIGNATURE INNOVATION: ESCALATION DEBT CARD */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-rose-950/30 border border-rose-500/50 shadow-2xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-teal-400 font-bold">
              NADIGUARD SIGNATURE INNOVATION
            </div>
            <h2 className="text-xl font-extrabold text-slate-100 mt-0.5">
              ESCALATION DEBT · Response Lag Multiplier
            </h2>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase">
              CONCEPTUAL PROTOTYPE METRIC · NOT CLINICALLY VALIDATED
            </span>
          </div>
        </div>

        {/* Central Display */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-center">
          <div className="p-4 rounded-xl bg-slate-950 border border-rose-500/40">
            <div className="text-[10px] font-mono uppercase text-slate-400">Escalation Debt (ED_t)</div>
            <div className="text-4xl font-extrabold font-mono text-rose-400 mt-1 tabular-nums">
              84
            </div>
            <div className="text-xs font-mono text-rose-300 font-bold mt-1">RISING ↑</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-[10px] font-mono uppercase text-slate-400">Trajectory Risk (TR_t)</div>
            <div className="text-3xl font-bold font-mono text-amber-400 mt-1 tabular-nums">
              72
            </div>
            <div className="text-[10px] text-slate-500 mt-1">Occult hypovolemia</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-[10px] font-mono uppercase text-slate-400">Response Delay (D_t)</div>
            <div className="text-3xl font-bold font-mono text-rose-400 mt-1 tabular-nums">
              +16 min
            </div>
            <div className="text-[10px] text-slate-500 mt-1">Past target window</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-[10px] font-mono uppercase text-slate-400">Response Status</div>
            <div className="text-sm font-bold font-mono text-rose-300 mt-2">
              REASSESSMENT OVERDUE
            </div>
            <div className="text-[10px] text-slate-500 mt-1">Compounding: 1.24x</div>
          </div>
        </div>

        {/* Debt Timeline Progression */}
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400">DEBT ACCUMULATION TIMELINE:</span>
          <div className="flex items-center gap-3">
            <span className="text-slate-400">48 (T+30m)</span>
            <span className="text-slate-600">→</span>
            <span className="text-amber-400">67 (T+38m)</span>
            <span className="text-slate-600">→</span>
            <span className="text-rose-400 font-bold">84 (T+45m)</span>
          </div>
        </div>

        {/* Scientific Explanation */}
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          “Escalation Debt increased because the documented response did not keep pace with the changing trajectory. Deterioration and clinical response must be tracked together.”
        </p>

        {/* Counterfactual Simulation Toggle */}
        <div className="pt-2 border-t border-slate-800/80">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold uppercase text-slate-300">
              Counterfactual Workflow Comparison:
            </div>
            <Button
              size="xs"
              variant={counterfactualSimulated ? 'clinical' : 'outline'}
              onClick={() => setCounterfactualSimulated(!counterfactualSimulated)}
            >
              {counterfactualSimulated ? 'Showing Simulated Response' : 'Simulate Early Reassessment'}
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-950 border border-rose-500/30">
              <span className="text-rose-400 font-bold block mb-1">CURRENT PATH (DELAYED)</span>
              <p className="text-slate-400 text-[11px] leading-snug">
                Alert generated at 14:45 → Bedside review delayed → Debt escalated to 84 (Critical multiplier 1.24x).
              </p>
            </div>

            <div className={`p-3 rounded-lg bg-slate-950 border transition-colors ${
              counterfactualSimulated ? 'border-teal-500 bg-teal-950/20' : 'border-slate-800'
            }`}>
              <span className="text-teal-400 font-bold block mb-1">SIMULATED EARLY RESPONSE PATH</span>
              <p className="text-slate-400 text-[11px] leading-snug">
                Alert at 14:45 → Reassessment at 14:48 → 2nd-line uterotonic at 14:52 → Debt capped at 28 (Physiologic recovery).
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* 6. EVENT TIMELINE */}
      <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/80 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Documented Clinical Event Timeline
          </h3>
          <span className="text-xs font-mono text-slate-500">Every event timestamped</span>
        </div>

        <div className="space-y-2">
          {patient.responseTimeline.map((ev) => (
            <div
              key={ev.id}
              className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-start justify-between gap-3 text-xs"
            >
              <div>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-teal-400 font-bold">{ev.timestamp}</span>
                  <span className="font-semibold text-slate-100">{ev.eventType.replace('_', ' ')}</span>
                  <span className="text-slate-500">({ev.actor})</span>
                </div>
                <p className="text-[11px] text-slate-300 mt-1">{ev.clinicalNote}</p>
              </div>
              <div className="text-right text-[10px] font-mono text-slate-500 flex-shrink-0">
                +T+{ev.minutesPostpartum}m
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Observation Modal */}
      <NewObservationModal
        isOpen={obsModalOpen}
        onClose={() => setObsModalOpen(false)}
        patientId={patient.id}
      />

    </div>
  );
};
