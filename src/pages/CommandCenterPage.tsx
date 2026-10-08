import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import { useAlertStore } from '../stores/alertStore';
import { useNetworkStore } from '../stores/networkStore';
import { useUIStore } from '../stores/uiStore';
import {
  LayoutDashboard,
  Activity,
  AlertTriangle,
  Clock,
  ArrowRight,
  PlusCircle,
  Filter,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Zap,
  TrendingUp,
  HardDrive,
  Database,
  Users,
  Timer,
  ChevronRight,
  Compass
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
import { Badge } from '../components/ui/Badge';
import { NewObservationModal } from '../components/clinical/NewObservationModal';
import { AcknowledgeAlertModal } from '../components/clinical/AcknowledgeAlertModal';
import { getTrajectoryBadge, cn } from '../lib/utils';
import { Alert } from '../types';

type PopulationFilter = 'ALL' | 'STABLE' | 'WATCH' | 'RED' | 'UNCERTAIN' | 'RESPONSE_LAG';

export const CommandCenterPage: React.FC = () => {
  const navigate = useNavigate();
  const { patients, setSelectedPatientId, filterTier, setFilterTier } = usePatientStore();
  const { alerts } = useAlertStore();
  const { outbox } = useNetworkStore();

  const [obsModalOpen, setObsModalOpen] = useState(false);
  const [selectedObsPatientId, setSelectedObsPatientId] = useState('NG-024');
  const [selectedAlertForAck, setSelectedAlertForAck] = useState<Alert | null>(null);
  const [populationFilter, setPopulationFilter] = useState<PopulationFilter>('ALL');

  // Live Counts derived directly from application state
  const activeCount = patients.length;
  const stableCount = patients.filter((p) => p.trajectory.trajectoryClass === 'STABLE_PHYSIOLOGIC').length;
  const amberCount = patients.filter((p) => p.riskAssessment.tier === 'ESCALATE_AMBER').length;
  const redCount = patients.filter((p) => p.riskAssessment.tier === 'CRITICAL_RED').length;
  const uncertainCount = patients.filter((p) => p.dataConfidence.verificationStatus === 'UNCERTAIN').length;
  const unresolvedResponsesCount = alerts.filter((a) => !a.resolved).length;

  // Prominent Priority Patient (NG-024)
  const ng024 = patients.find((p) => p.id === 'NG-024') || patients[0];

  // Filtered Cohort for Patient Grid
  const filteredPatients = patients.filter((p) => {
    if (filterTier === 'ALL') return true;
    return p.riskAssessment.tier === filterTier;
  });

  // Population Trajectory Synthetic Temporal Dataset
  const populationTrajectoryData = [
    { time: 'T+00m', 'NG-024 (Red)': 0.67, 'NG-027 (Stable)': 0.67, 'NG-031 (Watch)': 0.72, 'NG-038 (Uncertain)': 0.65 },
    { time: 'T+15m', 'NG-024 (Red)': 0.81, 'NG-027 (Stable)': 0.68, 'NG-031 (Watch)': 0.84, 'NG-038 (Uncertain)': 0.71 },
    { time: 'T+30m', 'NG-024 (Red)': 1.00, 'NG-027 (Stable)': 0.66, 'NG-031 (Watch)': 0.94, 'NG-038 (Uncertain)': null },
    { time: 'T+45m', 'NG-024 (Red)': 1.25, 'NG-027 (Stable)': 0.67, 'NG-031 (Watch)': 0.98, 'NG-038 (Uncertain)': null }
  ];

  const handleOpenObsModal = (patientId: string) => {
    setSelectedObsPatientId(patientId);
    setObsModalOpen(true);
  };

  const handleOpenPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    navigate(`/patient/${patientId}`);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5 text-teal-400" />
            <h1 className="font-display text-xl sm:text-2xl font-black tracking-wider text-slate-100 uppercase">
              MATERNAL SAFETY COMMAND CENTER
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            “See changing trajectories. Track the response.” · Unit: Labour & Triage Node 01
          </p>
        </div>

        {/* Quick Action */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="primary"
            onClick={() => handleOpenObsModal('NG-024')}
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            <span>Record Bedside Vitals</span>
          </Button>
        </div>
      </div>

      {/* 2. Top Metrics (Live from application state) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <div
          onClick={() => setFilterTier('ALL')}
          className="p-3 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors"
        >
          <div className="text-[10px] font-mono text-slate-400 uppercase">Active Patients</div>
          <div className="text-2xl font-bold font-mono text-slate-100 mt-0.5 tabular-nums">{activeCount}</div>
          <div className="text-[9px] text-slate-500 font-mono">Continuous monitoring</div>
        </div>

        <div
          onClick={() => setFilterTier('NORMAL')}
          className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 cursor-pointer hover:border-emerald-400 transition-colors"
        >
          <div className="text-[10px] font-mono text-emerald-400 uppercase">Stable</div>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-0.5 tabular-nums">{stableCount}</div>
          <div className="text-[9px] text-emerald-500/80 font-mono">Normal physiology</div>
        </div>

        <div
          onClick={() => setFilterTier('ESCALATE_AMBER')}
          className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30 cursor-pointer hover:border-amber-400 transition-colors"
        >
          <div className="text-[10px] font-mono text-amber-400 uppercase">Amber</div>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-0.5 tabular-nums">{amberCount}</div>
          <div className="text-[9px] text-amber-500/80 font-mono">Trajectory drifting</div>
        </div>

        <div
          onClick={() => setFilterTier('CRITICAL_RED')}
          className="p-3 rounded-lg bg-rose-950/20 border border-rose-500/40 cursor-pointer hover:border-rose-400 transition-colors"
        >
          <div className="text-[10px] font-mono text-rose-400 uppercase">Red</div>
          <div className="text-2xl font-bold font-mono text-rose-400 mt-0.5 tabular-nums">{redCount}</div>
          <div className="text-[9px] text-rose-500/80 font-mono">Critical escalation</div>
        </div>

        <div className="p-3 rounded-lg bg-purple-950/20 border border-purple-500/30">
          <div className="text-[10px] font-mono text-purple-400 uppercase">Uncertain</div>
          <div className="text-2xl font-bold font-mono text-purple-400 mt-0.5 tabular-nums">{uncertainCount}</div>
          <div className="text-[9px] text-purple-500/80 font-mono">Data gap / Verification</div>
        </div>

        <div className="p-3 rounded-lg bg-slate-900 border border-amber-500/30">
          <div className="text-[10px] font-mono text-amber-400 uppercase">Unresolved Resp.</div>
          <div className="text-2xl font-bold font-mono text-amber-300 mt-0.5 tabular-nums">{unresolvedResponsesCount}</div>
          <div className="text-[9px] text-amber-500/80 font-mono">Response clock active</div>
        </div>
      </div>

      {/* 3. PRIORITY PATIENT SPOTLIGHT: NG-024 */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-rose-950/30 via-slate-900 to-slate-900 border border-rose-500/50 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          
          {/* Identity & Status */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span className="font-mono font-bold text-xs bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded border border-rose-500/40 uppercase">
                PRIORITY CASE · NG-024
              </span>
              <span className="text-lg font-bold text-slate-100">{ng024.name}</span>
              <span className="text-xs text-slate-400 font-mono">Bed {ng024.bedNumber}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="text-rose-400 font-bold">RED · DETERIORATING TRAJECTORY</span>
              <span className="text-slate-600">·</span>
              <span className="text-teal-400 font-semibold">DATA CONFIDENCE: HIGH (92%)</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-400">{ng024.deliverySummary}</span>
            </div>

            {/* Quick Data Confidence Sub-bar */}
            <div className="flex items-center gap-2 pt-1 text-[11px] font-mono">
              <span className="text-slate-500">Confidence Factors:</span>
              <span className="text-teal-400 bg-teal-500/10 px-1.5 py-0.2 rounded border border-teal-500/30">HR: AVAILABLE</span>
              <span className="text-teal-400 bg-teal-500/10 px-1.5 py-0.2 rounded border border-teal-500/30">LOSS: AVAILABLE</span>
              <span className="text-amber-400 bg-amber-500/10 px-1.5 py-0.2 rounded border border-amber-500/30">BP: STALE (28m)</span>
            </div>
          </div>

          {/* Key Metrics Row */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Escalation Debt Box */}
            <div className="p-2.5 rounded-lg bg-slate-950 border border-rose-500/40 text-center min-w-[120px]">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Escalation Debt</div>
              <div className="text-xl font-bold font-mono text-rose-400 tabular-nums">84 ↑</div>
              <div className="text-[9px] text-rose-400/80 font-mono">RISING</div>
            </div>

            {/* Response Clock Box */}
            <div className="p-2.5 rounded-lg bg-slate-950 border border-amber-500/40 text-center min-w-[140px]">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Response Clock</div>
              <div className="text-xl font-bold font-mono text-amber-400 tabular-nums">04:32</div>
              <div className="text-[9px] text-amber-400/80 font-mono">REASSESSMENT OVERDUE</div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <Button
                size="md"
                variant="clinical"
                onClick={() => {
                  setSelectedPatientId('NG-024');
                  navigate('/patient/NG-024');
                }}
                className="px-4 py-2.5 text-xs font-semibold border-teal-500/40 text-teal-300 hover:bg-teal-500/15 flex items-center gap-1.5 glow-teal"
              >
                <Compass className="w-3.5 h-3.5 text-teal-400" />
                <span>3D MANIFOLD</span>
              </Button>

              <Button
                size="md"
                variant="primary"
                onClick={() => handleOpenPatient('NG-024')}
                className="px-5 py-2.5 text-xs font-semibold shadow-md shadow-teal-950/40"
              >
                <span>OPEN PATIENT</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </div>
          </div>

        </div>
      </div>

      {/* 4. PATIENT GRID: NG-024, NG-027, NG-031, NG-038 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Ward Patient Cohort Grid
            </h3>
            {filterTier !== 'ALL' && (
              <Badge variant="teal" size="xs">Filter: {filterTier}</Badge>
            )}
          </div>
          {filterTier !== 'ALL' && (
            <button onClick={() => setFilterTier('ALL')} className="text-xs text-teal-400 hover:underline font-mono">
              Clear Filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredPatients.map((patient) => {
            const lastObs = patient.observations[patient.observations.length - 1];
            const trajBadge = getTrajectoryBadge(patient.trajectory.trajectoryClass);
            const isRed = patient.riskAssessment.tier === 'CRITICAL_RED';
            const isAmber = patient.riskAssessment.tier === 'ESCALATE_AMBER';
            const isUncertain = patient.dataConfidence.verificationStatus === 'UNCERTAIN';

            return (
              <div
                key={patient.id}
                onClick={() => handleOpenPatient(patient.id)}
                className={cn(
                  'p-4 rounded-xl border transition-all cursor-pointer bg-slate-900/80 hover:bg-slate-900 space-y-3',
                  isRed
                    ? 'border-rose-500/50 shadow-sm'
                    : isAmber
                    ? 'border-amber-500/40 shadow-sm'
                    : isUncertain
                    ? 'border-purple-500/40 shadow-sm'
                    : 'border-slate-800 hover:border-slate-700'
                )}
              >
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-teal-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        {patient.id}
                      </span>
                      <span className="font-bold text-sm text-slate-100">{patient.name}</span>
                      <span className="text-xs text-slate-400 font-mono">({patient.bedNumber})</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      {patient.age}y · {patient.deliveryType.replace('_', ' ')} · Delivered {patient.deliveryTimestamp}
                    </div>
                  </div>

                  <span className={cn('text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border', trajBadge.bg, trajBadge.text, trajBadge.border)}>
                    {trajBadge.label}
                  </span>
                </div>

                {/* Trajectory Fingerprint & Vitals Strip */}
                <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono pt-1">
                  <div className="p-2 rounded bg-slate-950 border border-slate-800/80">
                    <div className="text-[9px] text-slate-400 uppercase">Data Conf.</div>
                    <div className={cn(
                      'text-xs font-bold mt-0.5',
                      isUncertain ? 'text-purple-400' : 'text-teal-400'
                    )}>
                      {patient.dataConfidence.verificationStatus}
                    </div>
                  </div>

                  <div className="p-2 rounded bg-slate-950 border border-slate-800/80">
                    <div className="text-[9px] text-slate-400 uppercase">Blood Loss</div>
                    <div className="text-xs font-bold text-slate-200 mt-0.5">
                      {lastObs?.bloodLoss.cumulativeLossMl || 0} mL
                    </div>
                  </div>

                  <div className="p-2 rounded bg-slate-950 border border-slate-800/80">
                    <div className="text-[9px] text-slate-400 uppercase">BP / HR</div>
                    <div className="text-xs font-bold text-slate-200 mt-0.5">
                      {lastObs?.vitals.systolicBP}/{lastObs?.vitals.diastolicBP}
                    </div>
                  </div>

                  <div className="p-2 rounded bg-slate-950 border border-slate-800/80">
                    <div className="text-[9px] text-slate-400 uppercase">Response</div>
                    <div className={cn(
                      'text-xs font-bold mt-0.5 truncate',
                      patient.escalationDebt.totalMinutesOverdue > 0 ? 'text-rose-400' : 'text-teal-400'
                    )}>
                      {patient.escalationDebt.responseStatus}
                    </div>
                  </div>
                </div>

                {/* Footer Strip */}
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800/60">
                  <span>Shock Index: <strong className="text-slate-200">{patient.riskAssessment.shockIndex.toFixed(2)}</strong></span>
                  <span className="text-teal-400 flex items-center">
                    Examine Monitor <ArrowRight className="w-3 h-3 ml-0.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. POPULATION TRAJECTORY VISUALIZER */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-teal-400" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 font-mono">
                POPULATION TRAJECTORY ENGINE
              </h3>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5 font-mono">
              Multiple synthetic trajectories over time (Shock Index divergence curves)
            </p>
          </div>

          {/* Filtering Controls: All, Stable, Watch, Red, Uncertain, Response-lag */}
          <div className="flex flex-wrap items-center bg-slate-950 p-1 rounded-lg border border-slate-800 text-[11px] font-mono">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'STABLE', label: 'Stable' },
              { id: 'WATCH', label: 'Watch' },
              { id: 'RED', label: 'Red' },
              { id: 'UNCERTAIN', label: 'Uncertain' },
              { id: 'RESPONSE_LAG', label: 'Response-lag' }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setPopulationFilter(f.id as PopulationFilter)}
                className={cn(
                  'px-2.5 py-1 rounded transition-colors',
                  populationFilter === f.id
                    ? 'bg-teal-600 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Trajectory Multi-Line Chart */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={populationTrajectoryData} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis domain={[0.5, 1.4]} stroke="#64748b" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  fontSize: '11px',
                  borderRadius: '6px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />

              {(populationFilter === 'ALL' || populationFilter === 'RED' || populationFilter === 'RESPONSE_LAG') && (
                <Line
                  type="monotone"
                  dataKey="NG-024 (Red)"
                  stroke="#f43f5e"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#f43f5e' }}
                />
              )}

              {(populationFilter === 'ALL' || populationFilter === 'STABLE') && (
                <Line
                  type="monotone"
                  dataKey="NG-027 (Stable)"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#10b981' }}
                />
              )}

              {(populationFilter === 'ALL' || populationFilter === 'WATCH' || populationFilter === 'RESPONSE_LAG') && (
                <Line
                  type="monotone"
                  dataKey="NG-031 (Watch)"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#f59e0b' }}
                />
              )}

              {(populationFilter === 'ALL' || populationFilter === 'UNCERTAIN') && (
                <Line
                  type="monotone"
                  dataKey="NG-038 (Uncertain)"
                  stroke="#a855f7"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: '#a855f7' }}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-wrap items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800">
          <span>Threshold: Shock Index ≥ 1.0 indicates critical occult divergence</span>
          <span className="text-teal-400">Click any patient above to inspect full telemetry</span>
        </div>
      </div>

      {/* 6. ALERT CENTER: UNRESOLVED CLINICAL ALERTS */}
      <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/80 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              ALERT CENTER · ACTIVE UNRESOLVED NOTICES
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-500">
            Deduplicated stream · {alerts.filter((a) => !a.resolved).length} active · Prevents alert fatigue
          </span>
        </div>

        <div className="space-y-2">
          {alerts
            .filter((a) => !a.resolved)
            .map((alert) => (
              <div
                key={alert.id}
                className={cn(
                  'p-3 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs',
                  alert.tier === 'RED'
                    ? 'bg-rose-950/20 border-rose-500/40 text-rose-200'
                    : 'bg-amber-950/20 border-amber-500/40 text-amber-200'
                )}
              >
                <div>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="font-bold">{alert.patientId}</span>
                    <span className="text-slate-400">·</span>
                    <span className="font-semibold text-slate-100">{alert.title}</span>
                  </div>
                  <div className="text-[11px] text-slate-300 mt-1">
                    Response clock: <strong>04:32</strong> · Rule: {alert.clinicalRule}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    size="xs"
                    variant={alert.tier === 'RED' ? 'danger' : 'outline'}
                    onClick={() => setSelectedAlertForAck(alert)}
                  >
                    {alert.acknowledged ? 'Manage Response' : 'Acknowledge Alert'}
                  </Button>
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={() => handleOpenPatient(alert.patientId)}
                  >
                    OPEN
                  </Button>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* 7. SYSTEM HEALTH & POPULATION METRICS */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2 border-t border-slate-800">
        <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 text-center">
          <div className="text-[9px] font-mono text-slate-400 uppercase">Observations Captured</div>
          <div className="text-base font-bold font-mono text-teal-300 mt-0.5">24 Records</div>
        </div>

        <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 text-center">
          <div className="text-[9px] font-mono text-slate-400 uppercase">Data Gaps</div>
          <div className="text-base font-bold font-mono text-amber-300 mt-0.5">1 (NG-038)</div>
        </div>

        <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 text-center">
          <div className="text-[9px] font-mono text-slate-400 uppercase">Response Tasks Overdue</div>
          <div className="text-base font-bold font-mono text-rose-300 mt-0.5">2 Tasks</div>
        </div>

        <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 text-center">
          <div className="text-[9px] font-mono text-slate-400 uppercase">Offline Events</div>
          <div className="text-base font-bold font-mono text-teal-300 mt-0.5">{outbox.length} Queued</div>
        </div>

        <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 text-center col-span-2 sm:col-span-1">
          <div className="text-[9px] font-mono text-slate-400 uppercase">Sync Queue</div>
          <div className="text-base font-bold font-mono text-teal-300 mt-0.5">LOCAL READY</div>
        </div>
      </div>

      {/* Observation Modal */}
      <NewObservationModal
        isOpen={obsModalOpen}
        onClose={() => setObsModalOpen(false)}
        patientId={selectedObsPatientId}
      />

      {/* Acknowledge Alert Modal */}
      <AcknowledgeAlertModal
        isOpen={!!selectedAlertForAck}
        onClose={() => setSelectedAlertForAck(null)}
        alert={selectedAlertForAck}
      />

    </div>
  );
};
