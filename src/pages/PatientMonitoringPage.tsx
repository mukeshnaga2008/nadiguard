import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import { useAlertStore } from '../stores/alertStore';
import { useUIStore } from '../stores/uiStore';
import {
  HeartPulse,
  Activity,
  ArrowLeft,
  ArrowRight,
  TrendingUp,
  Clock,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Check,
  Info,
  ChevronRight,
  FileText,
  AlertOctagon,
  Share2,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Stethoscope,
  Sparkles,
  ShieldAlert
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
import { cn } from '../lib/utils';
import { evaluatePPHCriteria } from '../lib/pphCriteria';
import { PPHCriteriaCard } from '../components/PPHCriteriaCard';
import { getPatientTrajectoryProfile } from '../data/patientTrajectories';

export const PatientMonitoringPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { patients, getPatientById } = usePatientStore();
  const { alerts } = useAlertStore();
  const { nurseName } = useUIStore();

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'TRAJECTORY' | 'WHAT_CHANGED' | 'PROTOCOL' | 'CONTINUITY'>('OVERVIEW');
  const [timelineWindow, setTimelineWindow] = useState<'15m' | '30m' | 'full'>('15m');

  const activePatientId = id || 'NG-024';
  const patient = getPatientById(activePatientId) || patients[0];

  // Dynamic PPH criteria assessment from current patient timeline observations
  const pphAssessment = useMemo(() => {
    return evaluatePPHCriteria(patient);
  }, [patient]);

  // Dynamically generated clinical profile, multi-stream trajectory points, and deltas
  const profile = useMemo(() => {
    return getPatientTrajectoryProfile(patient, nurseName, timelineWindow);
  }, [patient, nurseName, timelineWindow]);

  const chartData = profile.chartData;

  return (
    <div className="space-y-6 text-left selection:bg-teal-500/20 max-w-6xl mx-auto">
      
      {/* Top Header & Clean Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <button
            onClick={() => navigate('/command-center')}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-slate-400" />
            <span>Back to Command Center</span>
          </button>
          <h2 className="text-xl font-bold text-[#0e2a47] tracking-tight">
            Patient Trajectory
          </h2>
        </div>

        <button
          onClick={() => navigate('/escalation-response')}
          className="bg-[#102a43] hover:bg-[#0c1f35] text-white py-2 px-5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all self-start sm:self-auto"
        >
          <span>Escalation & Response</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Patient Banner Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Patient ID, Name, Badge, Trajectory Status */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shadow-xs flex-shrink-0">
              <HeartPulse className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold text-[#0e2a47]">
                  {patient?.name || 'Aaradhya Varma'}
                </span>
                <span className="text-xs font-mono font-bold text-slate-500">
                  ({patient?.id || 'NG-024'})
                </span>
                <span className={cn(
                  "px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase text-white",
                  profile.tier === 'RED' ? "bg-rose-600" :
                  profile.tier === 'AMBER' ? "bg-amber-500" :
                  profile.tier === 'UNCERTAIN' ? "bg-purple-600" :
                  "bg-emerald-600"
                )}>
                  {profile.tier}
                </span>
                <span className={cn(
                  "text-xs font-bold",
                  profile.tier === 'RED' ? "text-rose-600" :
                  profile.tier === 'AMBER' ? "text-amber-600" :
                  profile.tier === 'UNCERTAIN' ? "text-purple-600" :
                  "text-emerald-600"
                )}>
                  {profile.tierLabel}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                <span>Postpartum · <strong className="text-slate-700">{profile.postpartumDuration}</strong></span>
                <span>·</span>
                <span>Primary Nurse: <strong className="text-slate-800">{nurseName || patient?.primaryMidwife || 'Sister S. Rao, RM'}</strong></span>
                <span>·</span>
                <span>Bed: <strong className="text-slate-800">{patient?.bedNumber || 'LDR-04'}</strong></span>
              </div>
            </div>
          </div>

          {/* Metrics: Data Confidence, Escalation Debt, Response Clock */}
          <div className="flex items-center gap-6 sm:gap-8">
            <div>
              <div className="text-[11px] font-semibold text-slate-500">
                Data Confidence
              </div>
              <div className={cn(
                "text-sm font-bold mt-0.5",
                profile.confidencePct >= 70 ? "text-emerald-600" :
                profile.confidencePct >= 40 ? "text-amber-600" :
                "text-purple-600"
              )}>
                {profile.confidenceTier} ({profile.confidencePct}%)
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold text-slate-500">
                Escalation Debt *
              </div>
              <div className={cn(
                "text-sm font-bold font-mono mt-0.5",
                profile.tier === 'RED' ? "text-rose-600" :
                profile.tier === 'AMBER' ? "text-amber-600" :
                profile.tier === 'UNCERTAIN' ? "text-purple-600" :
                "text-emerald-600"
              )}>
                {profile.escalationDebt}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold text-slate-500">
                Response Clock *
              </div>
              <div className="text-sm font-bold text-amber-600 font-mono mt-0.5 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                {profile.responseClock}
              </div>
            </div>
          </div>

        </div>

        {/* Tab Row: Overview, Trajectory, What Changed?, Protocol, Continuity */}
        <div className="flex items-center gap-2 border-t border-slate-100 pt-3 overflow-x-auto text-xs font-semibold">
          {[
            { id: 'OVERVIEW', label: 'Overview' },
            { id: 'TRAJECTORY', label: 'Trajectory' },
            { id: 'WHAT_CHANGED', label: 'What Changed?' },
            { id: 'PROTOCOL', label: 'Protocol' },
            { id: 'CONTINUITY', label: 'Continuity' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                'px-4 py-1.5 rounded-lg transition-all',
                activeTab === tab.id
                  ? 'bg-[#102a43] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

      </div>

      {/* ========================================================= */}
      {/* PROMINENT PPH CRITERIA ASSESSMENT CARD (CLINICAL ENGINE) */}
      {/* ========================================================= */}
      <PPHCriteriaCard
        assessment={pphAssessment}
        trajectoryTier={profile.tier}
        trajectoryLabel={profile.tierLabel}
        onViewProtocol={() => setActiveTab('PROTOCOL')}
      />

      {/* ========================================================= */}
      {/* TAB CONTENT SWITCHER */}
      {/* ========================================================= */}

      {/* ----------------- TAB 1: OVERVIEW ----------------- */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* Chart Section */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-[#0e2a47]">
                Vital Signs & Trajectory
              </h3>

              <div className="flex items-center bg-slate-100 p-1 rounded-lg text-xs font-semibold">
                <button
                  onClick={() => setTimelineWindow('15m')}
                  className={cn(
                    'px-3 py-1 rounded-md transition-all',
                    timelineWindow === '15m'
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  15 min
                </button>
                <button
                  onClick={() => setTimelineWindow('30m')}
                  className={cn(
                    'px-3 py-1 rounded-md transition-all',
                    timelineWindow === '30m'
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  30 min
                </button>
                <button
                  onClick={() => setTimelineWindow('full')}
                  className={cn(
                    'px-3 py-1 rounded-md transition-all',
                    timelineWindow === 'full'
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  Full
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-9 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
                    <CartesianGrid stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="time" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                    <YAxis domain={[50, 400]} stroke="#94a3b8" tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#cbd5e1',
                        borderRadius: '8px',
                        fontSize: '11px'
                      }}
                    />
                    <Line type="monotone" dataKey="bloodLoss" stroke="#e11d48" strokeWidth={2.5} dot={{ r: 3, fill: '#e11d48' }} name="Blood Loss (mL)" />
                    <Line type="monotone" dataKey="hr" stroke="#10b981" strokeWidth={2} dot={{ r: 3, fill: '#10b981' }} name="HR (bpm)" />
                    <Line type="monotone" dataKey="sbp" stroke="#0ea5e9" strokeWidth={2} dot={{ r: 3, fill: '#0ea5e9' }} name="SBP (mmHg)" />
                    <Line type="monotone" dataKey="shockIndex" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3, fill: '#8b5cf6' }} name="Shock Index" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:col-span-3 space-y-3 text-xs font-semibold pl-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
                  <span className="text-slate-700">Blood Loss (mL)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-slate-700">HR (bpm)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                  <span className="text-slate-700">SBP (mmHg)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                  <span className="text-slate-700">Shock Index</span>
                </div>
              </div>
            </div>
          </div>

          {/* Split Row: What Changed? + Data Confidence Gauge */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-[#0e2a47]">
                What Changed?
              </h3>

              <div className="space-y-2.5 text-xs">
                {profile.whatChanged.deltas.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5">
                    <span className={cn(
                      "w-2 h-2 rounded-full flex-shrink-0",
                      item.isAlert
                        ? profile.tier === 'RED'
                          ? "bg-rose-600"
                          : profile.tier === 'AMBER'
                          ? "bg-amber-500"
                          : "bg-purple-600"
                        : "bg-emerald-500"
                    )} />
                    <span className="text-slate-700">{item.text}</span>
                  </div>
                ))}
              </div>

              <div className={cn(
                "border rounded-xl p-3 flex items-center justify-between text-xs",
                profile.tier === 'RED' ? "bg-rose-50/80 border-rose-200 text-rose-900" :
                profile.tier === 'AMBER' ? "bg-amber-50/80 border-amber-200 text-amber-900" :
                profile.tier === 'UNCERTAIN' ? "bg-purple-50/80 border-purple-200 text-purple-900" :
                "bg-emerald-50/80 border-emerald-200 text-emerald-900"
              )}>
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 flex-shrink-0" />
                  <span className="font-semibold">{profile.whatChanged.title}</span>
                </div>
                <button
                  onClick={() => setActiveTab('WHAT_CHANGED')}
                  className="text-xs font-bold hover:underline"
                >
                  View Details →
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4">
              <h3 className="text-sm font-bold text-[#0e2a47]">
                Data Confidence
              </h3>

              <div className="flex items-center justify-between gap-4">
                <div className="relative w-28 h-28 flex items-center justify-center flex-shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-slate-100"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className={profile.confidencePct >= 70 ? "text-teal-600" : profile.confidencePct >= 40 ? "text-amber-500" : "text-purple-600"}
                      strokeDasharray={`${profile.confidencePct}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <div className="text-xs font-bold text-slate-700">{profile.confidenceTier}</div>
                    <div className="text-sm font-extrabold text-slate-800 font-mono">{profile.confidencePct}%</div>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                      <span>Completeness</span>
                    </span>
                    <span className="font-mono font-bold text-slate-800">{profile.completeness}%</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                      <span>Freshness</span>
                    </span>
                    <span className="font-mono font-bold text-slate-800">{profile.freshness}%</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                      <span>Consistency</span>
                    </span>
                    <span className="font-mono font-bold text-slate-800">{profile.consistency}%</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                      <span>Required obs.</span>
                    </span>
                    <span className="font-mono font-bold text-slate-800">{profile.requiredObs}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline Track with PPH Criteria Status */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0e2a47]">
                Timeline & PPH Criteria Progression
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                Synchronized timeline milestones ({patient?.name})
              </span>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto py-2">
              {profile.timelineMilestones.map((m, idx) => (
                <React.Fragment key={idx}>
                  <div className={cn(
                    "flex flex-col gap-0.5 px-3 py-1.5 rounded-xl border text-xs font-mono flex-shrink-0",
                    m.isCurrent
                      ? (m.pphStatus === 'YES' ? "bg-rose-100 border-rose-300 text-rose-900 font-bold" :
                         m.pphStatus === 'REVIEW' ? "bg-amber-100 border-amber-300 text-amber-900 font-bold" :
                         "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold")
                      : (m.pphStatus === 'YES' ? "bg-rose-50 border-rose-200 text-rose-800" :
                         m.pphStatus === 'REVIEW' ? "bg-amber-50 border-amber-200 text-amber-900" :
                         "bg-slate-50 border-slate-200 text-slate-700")
                  )}>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold">{m.time}</span>
                      <span className="opacity-80">{m.summary}</span>
                    </div>
                    <span className={cn(
                      "text-[10px] font-extrabold uppercase",
                      m.pphStatus === 'YES' ? "text-rose-700" :
                      m.pphStatus === 'REVIEW' ? "text-amber-700" :
                      "text-emerald-700"
                    )}>
                      PPH Criteria: {m.pphStatus} {m.isCurrent ? '(Active)' : ''}
                    </span>
                  </div>
                  {idx < profile.timelineMilestones.length - 1 && (
                    <span className="text-slate-300">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ----------------- TAB 2: TRAJECTORY ----------------- */}
      {activeTab === 'TRAJECTORY' && (
        <div className="space-y-6">
          {/* Chart Section */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#0e2a47]">
                  Multi-Stream Physiological Trajectory
                </h3>
                <p className="text-xs text-slate-500">
                  Window: {timelineWindow === '15m' ? 'Last 15 minutes' : timelineWindow === '30m' ? 'Last 30 minutes' : 'Full observation history'}
                </p>
              </div>

              <div className="flex items-center bg-slate-100 p-1 rounded-lg text-xs font-semibold">
                <button
                  onClick={() => setTimelineWindow('15m')}
                  className={cn(
                    'px-3 py-1 rounded-md transition-all',
                    timelineWindow === '15m'
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  15 min
                </button>
                <button
                  onClick={() => setTimelineWindow('30m')}
                  className={cn(
                    'px-3 py-1 rounded-md transition-all',
                    timelineWindow === '30m'
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  30 min
                </button>
                <button
                  onClick={() => setTimelineWindow('full')}
                  className={cn(
                    'px-3 py-1 rounded-md transition-all',
                    timelineWindow === 'full'
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  Full
                </button>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
                  <CartesianGrid stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="time" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <YAxis domain={[50, 400]} stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#cbd5e1',
                      borderRadius: '8px',
                      fontSize: '11px'
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="bloodLoss" stroke="#e11d48" strokeWidth={3} dot={{ r: 4, fill: '#e11d48' }} name="Cumulative Blood Loss (mL)" />
                  <Line type="monotone" dataKey="hr" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} name="Heart Rate (bpm)" />
                  <Line type="monotone" dataKey="sbp" stroke="#0ea5e9" strokeWidth={2.5} dot={{ r: 4, fill: '#0ea5e9' }} name="Systolic BP (mmHg)" />
                  <Line type="monotone" dataKey="shockIndex" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 4, fill: '#8b5cf6' }} name="Shock Index" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 4 Trajectory Velocity & Acceleration Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold text-rose-800">
                <span>Blood Loss Velocity (V_t)</span>
                <ArrowUpRight className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-2xl font-extrabold text-rose-900 font-mono mt-2">
                {profile.velocities.bloodLossVelocity}
              </div>
              <div className="text-[11px] text-rose-700 font-medium mt-1">
                {profile.velocities.bloodLossNote}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold text-amber-800">
                <span>HR Acceleration (A_t)</span>
                <ArrowUpRight className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-extrabold text-amber-900 font-mono mt-2">
                {profile.velocities.hrAcceleration}
              </div>
              <div className="text-[11px] text-amber-700 font-medium mt-1">
                {profile.velocities.hrNote}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold text-sky-800">
                <span>Pulse Pressure Drift</span>
                <ArrowDownRight className="w-4 h-4 text-sky-600" />
              </div>
              <div className="text-2xl font-extrabold text-sky-900 font-mono mt-2">
                {profile.velocities.pulsePressure}
              </div>
              <div className="text-[11px] text-sky-700 font-medium mt-1">
                {profile.velocities.pulsePressureNote}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold text-purple-800">
                <span>Shock Index Slope</span>
                <ArrowUpRight className="w-4 h-4 text-purple-600" />
              </div>
              <div className="text-2xl font-extrabold text-purple-900 font-mono mt-2">
                {profile.velocities.shockIndex}
              </div>
              <div className="text-[11px] text-purple-700 font-medium mt-1">
                {profile.velocities.shockIndexNote}
              </div>
            </div>
          </div>

          {/* Time-Series Observation Stream Matrix */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-[#0e2a47]">
              Time-Series Observation Stream
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Time</th>
                    <th className="p-2.5">Cumulative Loss</th>
                    <th className="p-2.5">Heart Rate</th>
                    <th className="p-2.5">Blood Pressure</th>
                    <th className="p-2.5">Shock Index</th>
                    <th className="p-2.5">PPH Criteria</th>
                    <th className="p-2.5">Trajectory Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {chartData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80">
                      <td className="p-2.5 font-bold text-slate-800">{row.time}</td>
                      <td className="p-2.5 text-rose-600 font-bold">{row.bloodLoss} mL</td>
                      <td className="p-2.5 text-emerald-700 font-bold">{row.hr} bpm</td>
                      <td className="p-2.5 text-sky-700 font-bold">{row.sbp}/72 mmHg</td>
                      <td className="p-2.5 text-purple-700 font-bold">{row.shockIndex.toFixed(2)}</td>
                      <td className="p-2.5">
                        <span className={cn(
                          'px-2 py-0.5 rounded text-[10px] font-extrabold uppercase',
                          row.bloodLoss >= 500 || (row.bloodLoss >= 300 && row.shockIndex >= 0.9)
                            ? 'bg-rose-600 text-white'
                            : row.bloodLoss >= 240 && row.shockIndex >= 0.82
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        )}>
                          {row.bloodLoss >= 500 || (row.bloodLoss >= 300 && row.shockIndex >= 0.9)
                            ? 'YES'
                            : row.bloodLoss >= 240 && row.shockIndex >= 0.82
                            ? 'REVIEW'
                            : 'NO'}
                        </span>
                      </td>
                      <td className="p-2.5">
                        <span className={cn(
                          'px-2 py-0.5 rounded text-[10px] font-bold uppercase',
                          row.shockIndex >= 0.9 ? 'bg-rose-100 text-rose-800' :
                          row.shockIndex >= 0.75 ? 'bg-amber-100 text-amber-800' :
                          'bg-emerald-100 text-emerald-800'
                        )}>
                          {row.shockIndex >= 0.9 ? 'RED' : row.shockIndex >= 0.75 ? 'AMBER' : 'STABLE'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- TAB 3: WHAT CHANGED ----------------- */}
      {activeTab === 'WHAT_CHANGED' && (
        <div className="space-y-6">
          {/* Header Summary */}
          <div className="bg-gradient-to-r from-rose-50 via-amber-50 to-white border border-rose-200 rounded-2xl p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-rose-700 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-rose-600" />
              <span>What Changed? Trajectory Explanation ({patient?.name})</span>
            </div>
            <h3 className="text-lg font-extrabold text-[#0e2a47]">
              {profile.whatChanged.title}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {profile.whatChanged.description}
            </p>
          </div>

          {/* Parameter Delta Comparison Table */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <h4 className="text-sm font-bold text-[#0e2a47]">
              Parameter Delta Comparison (Baseline vs Current)
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 uppercase font-mono text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="p-3">Clinical Parameter</th>
                    <th className="p-3">Prior</th>
                    <th className="p-3">Current</th>
                    <th className="p-3">Delta (Δ)</th>
                    <th className="p-3">Direction</th>
                    <th className="p-3">Clinical Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {profile.whatChanged.table.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-800">{row.parameter}</td>
                      <td className="p-3 font-mono">{row.prior}</td>
                      <td className="p-3 font-mono font-bold text-slate-900">{row.current}</td>
                      <td className="p-3 font-mono font-bold text-rose-600">{row.delta}</td>
                      <td className="p-3"><span className="font-bold text-slate-800">{row.direction}</span></td>
                      <td className="p-3 text-slate-600">{row.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* PPH Criteria Transition Card */}
          <div className={cn(
            "rounded-2xl p-5 shadow-xs space-y-3 border",
            profile.tier === 'RED' ? "bg-rose-50/70 border-rose-200 text-rose-900" :
            profile.tier === 'AMBER' ? "bg-amber-50/70 border-amber-200 text-amber-900" :
            profile.tier === 'UNCERTAIN' ? "bg-purple-50/70 border-purple-200 text-purple-900" :
            "bg-emerald-50/70 border-emerald-200 text-emerald-900"
          )}>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide">
              <ShieldAlert className="w-4 h-4 text-teal-700" />
              <span>{profile.whatChanged.transitionNotice.title}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-white/80 p-3.5 rounded-xl border border-slate-200 space-y-1">
                <div className="font-extrabold text-[#0e2a47]">Clinical Trigger Criteria</div>
                <p className="text-slate-600 leading-relaxed">
                  {profile.whatChanged.transitionNotice.conditionText}
                </p>
              </div>
              <div className="bg-white/80 p-3.5 rounded-xl border border-slate-200 space-y-1">
                <div className="font-extrabold text-[#0e2a47]">Dual Signal Relationship</div>
                <p className="text-slate-600 leading-relaxed">
                  {profile.whatChanged.transitionNotice.signalText}
                </p>
              </div>
            </div>
            <div className="text-[11px] text-slate-500 font-mono pt-1">
              Safety notice: Clinical decision-support prototype • Synthetic simulation data • Clinician review required
            </div>
          </div>
        </div>
      )}

      {/* ----------------- TAB 4: PROTOCOL ----------------- */}
      {activeTab === 'PROTOCOL' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#0e2a47]">
                  {profile.protocol.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {profile.protocol.targetWindow}
                </p>
              </div>
              <span className={cn(
                "px-3 py-1 rounded-full text-xs font-bold",
                profile.protocol.fidelityScore >= 80 ? "bg-emerald-100 text-emerald-800" :
                profile.protocol.fidelityScore >= 60 ? "bg-amber-100 text-amber-800" :
                "bg-rose-100 text-rose-800"
              )}>
                Fidelity Score: {profile.protocol.fidelityScore}%
              </span>
            </div>

            <div className="space-y-3">
              {profile.protocol.items.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "p-3 rounded-xl border flex items-center justify-between text-xs",
                    item.statusType === 'COMPLETED' ? "bg-emerald-50 border-emerald-200" :
                    item.statusType === 'OVERDUE' ? "bg-rose-50 border-rose-200" :
                    item.statusType === 'ACTIVE' ? "bg-sky-50 border-sky-200" :
                    "bg-slate-50 border-slate-200"
                  )}
                >
                  <div className="flex items-center gap-3">
                    {item.statusType === 'COMPLETED' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    ) : item.statusType === 'OVERDUE' ? (
                      <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 animate-pulse" />
                    ) : (
                      <Clock className="w-4 h-4 text-sky-600 flex-shrink-0" />
                    )}
                    <div>
                      <span className="font-bold text-slate-900">{item.title}</span>
                      <p className="text-slate-500 text-[11px]">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className={cn(
                    "font-mono font-bold px-2 py-0.5 rounded text-[11px]",
                    item.statusType === 'COMPLETED' ? "text-emerald-700" :
                    item.statusType === 'OVERDUE' ? "text-rose-700 bg-rose-100" :
                    "text-sky-700 bg-sky-100"
                  )}>
                    {item.statusText}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => navigate('/protocol')}
                className="bg-[#102a43] text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-[#0c1f35] flex items-center gap-1.5"
              >
                <span>Open Full Protocol Fidelity Suite</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- TAB 5: CONTINUITY ----------------- */}
      {activeTab === 'CONTINUITY' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#0e2a47]">
                  SBAR Continuity Passport for Handover / Referral
                </h3>
                <p className="text-xs text-slate-500">
                  Standardized transfer summary ready for Senior Obstetrician or Higher Level Facility
                </p>
              </div>
              <button
                onClick={() => navigate(`/continuity/${patient?.id || 'NG-024'}`)}
                className="text-xs font-bold text-sky-700 hover:text-sky-900 flex items-center gap-1"
              >
                <span>View Full Passport</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                <span className="font-mono font-bold text-slate-500 uppercase text-[10px]">S — Situation</span>
                <div className="font-bold text-slate-900">Patient {patient?.id} ({patient?.name})</div>
                <p className="text-slate-600">
                  {profile.sbar.situation}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                <span className="font-mono font-bold text-slate-500 uppercase text-[10px]">B — Background</span>
                <div className="font-bold text-slate-900">{patient?.deliveryType?.replace(/_/g, ' ') || 'Vaginal Delivery'} at {patient?.deliveryTimestamp}</div>
                <p className="text-slate-600">
                  {profile.sbar.background}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-slate-500 uppercase text-[10px]">A — Assessment</span>
                  <span className={cn(
                    "text-[10px] font-extrabold font-mono px-1.5 py-0.5 rounded border",
                    profile.sbar.pphCriteria === 'YES' ? "text-rose-700 bg-rose-50 border-rose-200" :
                    profile.sbar.pphCriteria === 'REVIEW' ? "text-amber-700 bg-amber-50 border-amber-200" :
                    "text-emerald-700 bg-emerald-50 border-emerald-200"
                  )}>
                    PPH CRITERIA: {profile.sbar.pphCriteria}
                  </span>
                </div>
                <div className="font-bold text-slate-900">{profile.tierLabel}</div>
                <p className="text-slate-600">
                  {profile.sbar.assessment}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                <span className="font-mono font-bold text-slate-500 uppercase text-[10px]">R — Recommendation</span>
                <div className="font-bold text-slate-900">Clinical Action Plan</div>
                <p className="text-slate-600">
                  {profile.sbar.recommendation}
                </p>
              </div>
            </div>

            <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-3.5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-teal-700 flex-shrink-0" />
                <span className="text-teal-900 font-medium">
                  Verified by Shift Duty Midwife: <strong className="text-slate-900">{profile.sbar.verifiedRole}</strong>
                </span>
              </div>
              <span className="font-mono text-teal-800 text-[11px] font-bold">Cryptographically Sealed</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
