import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import { useAlertStore } from '../stores/alertStore';
import { useUIStore } from '../stores/uiStore';
import {
  Users,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
  ChevronRight,
  UserCheck,
  Zap,
  Calculator,
  RotateCcw,
  Activity,
  Layers,
  ArrowUpRight,
  Check
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis
} from 'recharts';
import { cn } from '../lib/utils';
import { Alert } from '../types';
import { evaluatePPHCriteria } from '../lib/pphCriteria';

export const CommandCenterPage: React.FC = () => {
  const navigate = useNavigate();
  const { patients, setSelectedPatientId } = usePatientStore();
  const { alerts } = useAlertStore();
  const { clinicianName, nurseName, userFacility } = useUIStore();

  // Real-time ticking clinical clock
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Escalation Debt Interactive Simulation State (Demonstrating Debt Repayment)
  const [simulatedReassessmentDone, setSimulatedReassessmentDone] = useState(false);

  const p024 = patients.find((p) => p.id === 'NG-024') || patients[0];
  const p027 = patients.find((p) => p.id === 'NG-027');
  const p031 = patients.find((p) => p.id === 'NG-031');
  const p038 = patients.find((p) => p.id === 'NG-038');

  // Dynamically evaluate PPH Criteria for all 4 cohort patients
  const pph024 = useMemo(() => evaluatePPHCriteria(p024), [p024]);
  const pph027 = useMemo(() => evaluatePPHCriteria(p027), [p027]);
  const pph031 = useMemo(() => evaluatePPHCriteria(p031), [p031]);
  const pph038 = useMemo(() => evaluatePPHCriteria(p038), [p038]);

  // Aggregate counts across active patients
  const pphCounts = useMemo(() => {
    return patients.reduce(
      (acc, p) => {
        const assessment = evaluatePPHCriteria(p);
        acc[assessment.status] = (acc[assessment.status] || 0) + 1;
        return acc;
      },
      { YES: 0, REVIEW: 0, NO: 0 } as Record<string, number>
    );
  }, [patients]);

  const handleOpenPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    navigate(`/patient/${patientId}`);
  };

  // Sparkline points for each patient card
  const sparklineData = {
    'NG-024': [
      { t: 0, v: 120 },
      { t: 1, v: 150 },
      { t: 2, v: 190 },
      { t: 3, v: 240 },
      { t: 4, v: 310 }
    ],
    'NG-027': [
      { t: 0, v: 110 },
      { t: 1, v: 115 },
      { t: 2, v: 118 },
      { t: 3, v: 120 },
      { t: 4, v: 120 }
    ],
    'NG-031': [
      { t: 0, v: 140 },
      { t: 1, v: 170 },
      { t: 2, v: 210 },
      { t: 3, v: 240 },
      { t: 4, v: 265 }
    ],
    'NG-038': [
      { t: 0, v: 100 },
      { t: 1, v: 130 },
      { t: 2, v: 110 },
      { t: 3, v: 140 },
      { t: 4, v: 120 }
    ]
  };

  // Dynamic summaries for cohort cards from real-time observations
  const stats024 = useMemo(() => {
    const obs = p024?.observations || [];
    const latest = obs[obs.length - 1];
    const loss = latest ? `${latest.bloodLoss?.cumulativeLossMl || 310} mL` : '310 mL';
    const bp = latest ? `${latest.vitals?.heartRate || 98} / ${latest.vitals?.systolicBP || 105}` : '98 / 105';
    const si = latest ? (latest.vitals?.heartRate / Math.max(latest.vitals?.systolicBP, 1)).toFixed(2) : '0.93';
    return { loss, bp, si: `${si} (${Number(si) >= 0.9 ? 'High' : 'Normal'})` };
  }, [p024]);

  const stats027 = useMemo(() => {
    const obs = p027?.observations || [];
    const latest = obs[obs.length - 1];
    const loss = latest ? `${latest.bloodLoss?.cumulativeLossMl || 155} mL` : '155 mL';
    const bp = latest ? `${latest.vitals?.heartRate || 78} / ${latest.vitals?.systolicBP || 118}` : '78 / 118';
    const si = latest ? (latest.vitals?.heartRate / Math.max(latest.vitals?.systolicBP, 1)).toFixed(2) : '0.66';
    const debt = typeof p027?.escalationDebt?.debtScore === 'number'
      ? (p027.escalationDebt.debtScore > 0 ? `${p027.escalationDebt.debtScore} ↑` : '0 (None)')
      : '0 (None)';
    return { loss, bp, si: `${si} (${Number(si) >= 0.9 ? 'High' : 'Normal'})`, debt };
  }, [p027]);

  const stats031 = useMemo(() => {
    const obs = p031?.observations || [];
    const latest = obs[obs.length - 1];
    const loss = latest ? `${latest.bloodLoss?.cumulativeLossMl || 430} mL` : '430 mL';
    const bp = latest ? `${latest.vitals?.heartRate || 109} / ${latest.vitals?.systolicBP || 99}` : '109 / 99';
    const si = latest ? (latest.vitals?.heartRate / Math.max(latest.vitals?.systolicBP, 1)).toFixed(2) : '1.10';
    const debt = typeof p031?.escalationDebt?.debtScore === 'number'
      ? (p031.escalationDebt.debtScore > 0 ? `${p031.escalationDebt.debtScore} ↗` : '0')
      : '54 ↗';
    return { loss, bp, si: `${si} (${Number(si) >= 0.9 ? 'High' : 'Normal'})`, debt };
  }, [p031]);

  const stats038 = useMemo(() => {
    const obs = p038?.observations || [];
    const latest = obs[obs.length - 1];
    const loss = latest ? `${latest.bloodLoss?.cumulativeLossMl || 350} mL (Est)` : '350 mL (Est)';
    const bp = latest ? `${latest.vitals?.heartRate || 92} / ${latest.vitals?.systolicBP || 106}` : '— / —';
    const si = latest ? (latest.vitals?.heartRate / Math.max(latest.vitals?.systolicBP, 1)).toFixed(2) : 'Unverified';
    const debt = typeof p038?.escalationDebt?.debtScore === 'number'
      ? (p038.escalationDebt.debtScore > 0 ? `${p038.escalationDebt.debtScore}? (Gap)` : '0')
      : '42? (Gap)';
    return { loss, bp, si: si === 'Unverified' ? 'Unverified' : `${si} (${Number(si) >= 0.9 ? 'High' : 'Borderline'})`, debt };
  }, [p038]);

  // Escalation Debt values for NG-024 based on simulation toggle
  const ng024Delay = simulatedReassessmentDone ? 0 : 11; // 11 min overdue -> 0 if reassessed
  const ng024BaseRisk = p024?.riskAssessment?.compositeScore || p024?.escalationDebt?.trajectoryRisk || 72;
  const ng024Lambda = 0.015;
  const ng024DebtScore = Math.round(ng024BaseRisk * (1 + ng024Lambda * ng024Delay));

  return (
    <div className="space-y-6 text-left selection:bg-teal-500/20">
      
      {/* Top Header & Live Clinical Clock Widget */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0e2a47] tracking-tight">
            Command Center
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Maternal Safety Surveillance · See changing trajectories, track the response
          </p>
        </div>

        {/* Live Digital Clock Widget */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 text-white font-mono text-xs font-bold shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>LIVE CLOCK: {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
          </div>
          <button
            onClick={() => navigate('/observation-entry')}
            className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
          >
            <span>+ New Observation</span>
          </button>
        </div>
      </div>

      {/* Live Attending Nurse & Monitored Unit Banner */}
      <div className="bg-gradient-to-r from-teal-50/90 via-sky-50/70 to-white border border-teal-200/80 rounded-xl p-3.5 sm:p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold shadow-xs">
            <UserCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-[10px] sm:text-[11px] font-bold text-teal-900 uppercase tracking-wider">
              Shift Duty Midwife / Nurse
            </div>
            <div className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
              <span>{nurseName || 'Sister S. Rao, RM'}</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                Live On-Duty
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-slate-700">
          <div className="bg-white/90 px-3 py-1.5 rounded-lg border border-teal-100">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Active Patient</span>
            <span className="font-extrabold text-[#0e2a47] font-mono">{p024?.name || 'Aaradhya Varma'} ({p024?.id || 'NG-024'})</span>
          </div>
          <div className="bg-white/90 px-3 py-1.5 rounded-lg border border-teal-100">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Ward & Bed</span>
            <span className="font-semibold text-slate-800">{p024?.wardUnit || 'Maternal Triage'} · {p024?.bedNumber || 'LDR-04'}</span>
          </div>
          <div className="bg-white/90 px-3 py-1.5 rounded-lg border border-teal-100">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Facility Location</span>
            <span className="font-semibold text-slate-800">{userFacility || 'District Hospital LDR Unit'}</span>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 5 STAT CARDS */}
      {/* ========================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        
        {/* 1. Active Patients */}
        <div className="p-4 rounded-xl bg-[#f0f9ff] border border-[#e0f2fe] shadow-xs flex flex-col justify-between">
          <div className="flex items-center gap-2 text-[#0369a1]">
            <Users className="w-4 h-4" />
            <span className="text-xs font-semibold">Active Patients</span>
          </div>
          <div className="text-3xl font-extrabold text-[#0369a1] mt-2 font-mono">
            4
          </div>
        </div>

        {/* 2. Stable */}
        <div className="p-4 rounded-xl bg-[#f0fdf4] border border-[#dcfce7] shadow-xs flex flex-col justify-between">
          <div className="flex items-center gap-2 text-[#15803d]">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-xs font-semibold">Stable</span>
          </div>
          <div className="text-3xl font-extrabold text-[#15803d] mt-2 font-mono">
            1
          </div>
        </div>

        {/* 3. Amber */}
        <div className="p-4 rounded-xl bg-[#fffbeb] border border-[#fef3c7] shadow-xs flex flex-col justify-between">
          <div className="flex items-center gap-2 text-[#b45309]">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-xs font-semibold">Amber</span>
          </div>
          <div className="text-3xl font-extrabold text-[#b45309] mt-2 font-mono">
            1
          </div>
        </div>

        {/* 4. Red */}
        <div className="p-4 rounded-xl bg-[#fff1f2] border border-[#ffe4e6] shadow-xs flex flex-col justify-between">
          <div className="flex items-center gap-2 text-[#be123c]">
            <ShieldAlert className="w-4 h-4" />
            <span className="text-xs font-semibold">Red</span>
          </div>
          <div className="text-3xl font-extrabold text-[#be123c] mt-2 font-mono">
            1
          </div>
        </div>

        {/* 5. Uncertain */}
        <div className="p-4 rounded-xl bg-[#faf5ff] border border-[#f3e8ff] shadow-xs flex flex-col justify-between col-span-2 sm:col-span-1">
          <div className="flex items-center gap-2 text-[#7e22ce]">
            <Sparkles className="w-4 h-4" />
            <span className="text-xs font-semibold">Uncertain *</span>
          </div>
          <div className="text-3xl font-extrabold text-[#7e22ce] mt-2 font-mono">
            1
          </div>
        </div>

      </div>

      {/* ========================================================= */}
      {/* PPH CRITERIA COHORT OVERVIEW WIDGET */}
      {/* ========================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#0e2a47] uppercase tracking-wider">
              PPH Criteria Cohort Assessment
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
              Guideline Thresholds
            </span>
            <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
              · Deterministic Clinical Decision Support
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Standardized criteria evaluation based on quantified postpartum blood loss, shock index & vital sign thresholds.
          </p>
        </div>

        {/* 3 Count Badges (YES / REVIEW / NO) */}
        <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
          {/* YES */}
          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 shadow-2xs">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
            <div>
              <div className="text-[10px] font-bold text-rose-800 uppercase tracking-wide">PPH: YES</div>
              <div className="text-base font-extrabold text-rose-700 font-mono leading-none mt-0.5">
                {pphCounts.YES} <span className="text-[11px] font-semibold text-rose-600 font-sans">Criteria Met</span>
              </div>
            </div>
          </div>

          {/* REVIEW */}
          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 shadow-2xs">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <div>
              <div className="text-[10px] font-bold text-amber-800 uppercase tracking-wide">PPH: REVIEW</div>
              <div className="text-base font-extrabold text-amber-700 font-mono leading-none mt-0.5">
                {pphCounts.REVIEW} <span className="text-[11px] font-semibold text-amber-600 font-sans">Review Req</span>
              </div>
            </div>
          </div>

          {/* NO */}
          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 shadow-2xs">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <div>
              <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wide">PPH: NO</div>
              <div className="text-base font-extrabold text-emerald-700 font-mono leading-none mt-0.5">
                {pphCounts.NO} <span className="text-[11px] font-semibold text-emerald-600 font-sans">Within Limits</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MIDDLE SECTION: PRIORITY PATIENT + ACTIVE ALERTS CARD */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Card: Priority Patient (NG-024 · Aaradhya Varma) */}
        <div className="lg:col-span-8 bg-[#fff5f5]/80 border border-[#fed7d7] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-4">
          
          {/* Header */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-700 tracking-wide uppercase">
                Priority Monitored Patient
              </span>
              <span className={cn(
                "px-2.5 py-0.5 rounded text-[10px] font-extrabold font-mono uppercase tracking-wider shadow-2xs",
                pph024.status === 'YES' ? "bg-rose-700 text-white" : "bg-amber-600 text-white"
              )}>
                PPH CRITERIA: {pph024.status}
              </span>
            </div>
            
            <div className="flex items-center gap-3 mt-2">
              <div className="w-10 h-10 rounded-full bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-700 font-bold text-sm font-mono shadow-xs">
                NG
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold text-slate-900">
                    {p024?.name || 'Aaradhya Varma'}
                  </span>
                  <span className="text-xs font-mono text-slate-500 font-bold">
                    (NG-024)
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-rose-600 text-white uppercase tracking-wider">
                    RED
                  </span>
                </div>
                <div className="text-xs font-medium text-rose-600 mt-0.5 flex flex-wrap items-center gap-2">
                  <span>Deteriorating trajectory · Rising Shock Index (0.93)</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-slate-600 font-normal">Primary Midwife: <strong className="text-slate-800">{nurseName || p024?.primaryMidwife || 'Sister S. Rao, RM'}</strong></span>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Metrics Row + Open Patient Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-rose-200/60">
            
            <div className="flex items-center gap-6 sm:gap-10">
              {/* Metric 1: Data Confidence */}
              <div>
                <div className="text-[11px] text-slate-500 font-semibold">
                  Data Confidence *
                </div>
                <div className="text-base font-bold text-emerald-600 mt-0.5">
                  High (85%)
                </div>
              </div>

              {/* Metric 2: Escalation Debt */}
              <div>
                <div className="text-[11px] text-slate-500 font-semibold">
                  Escalation Debt *
                </div>
                <div className="text-base font-bold text-rose-600 mt-0.5 font-mono">
                  {ng024DebtScore} ↑
                </div>
              </div>

              {/* Metric 3: Response Clock */}
              <div>
                <div className="text-[11px] text-slate-500 font-semibold">
                  Response Clock
                </div>
                <div className="text-base font-bold text-rose-600 mt-0.5 font-mono">
                  {simulatedReassessmentDone ? 'Resolved' : '04:32 overdue'}
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <button
              onClick={() => handleOpenPatient('NG-024')}
              className="bg-[#102a43] hover:bg-[#0c1f35] active:bg-[#0a1829] text-white py-2 px-5 rounded-lg text-xs font-semibold transition-all shadow-md shadow-slate-900/10 flex items-center justify-center gap-1.5 self-start sm:self-auto"
            >
              <span>Open Patient & Protocol</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

          </div>

        </div>

        {/* Right Card: Active Alerts */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4">
          
          {/* Header */}
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900">
              Active Alerts & Escalations
            </h3>
            <p className="text-xs font-semibold text-rose-600">
              2 active alerts under response tracking
            </p>
          </div>

          {/* Alert Rows */}
          <div className="space-y-2.5">
            
            {/* Alert 1: NG-024 */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-rose-50/60 border border-rose-200/80 hover:bg-rose-100/50 transition-colors">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600 flex-shrink-0 animate-pulse" />
                <div>
                  <div className="text-xs font-bold text-slate-900 font-mono flex items-center gap-1.5">
                    <span>NG-024</span>
                    <span className="text-[10px] text-rose-700 bg-rose-100 px-1.5 rounded font-sans">Aaradhya Varma</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Reassessment overdue <span className="font-mono text-rose-600 font-semibold">{simulatedReassessmentDone ? 'Resolved' : '04:32'}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleOpenPatient('NG-024')}
                className="px-3 py-1 rounded-md border border-rose-300 bg-white text-xs font-semibold text-rose-700 hover:bg-rose-50 shadow-2xs"
              >
                View
              </button>
            </div>

            {/* Alert 2: NG-031 */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/60 border border-amber-200/80 hover:bg-amber-100/50 transition-colors">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 flex-shrink-0" />
                <div>
                  <div className="text-xs font-bold text-slate-900 font-mono flex items-center gap-1.5">
                    <span>NG-031</span>
                    <span className="text-[10px] text-amber-800 bg-amber-100 px-1.5 rounded font-sans">Meera Krishnan</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Response delay <span className="font-mono text-amber-600 font-semibold">12:18 overdue</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleOpenPatient('NG-031')}
                className="px-3 py-1 rounded-md border border-amber-300 bg-white text-xs font-semibold text-amber-800 hover:bg-amber-50 shadow-2xs"
              >
                View
              </button>
            </div>

          </div>

          {/* Footnote */}
          <div className="pt-1 text-[11px] text-slate-400">
            Escalation Debt accumulating on unresolved clinical actions
          </div>

        </div>

      </div>

      {/* ========================================================= */}
      {/* CORE CLINICAL INNOVATION: ESCALATION DEBT ENGINE SECTION */}
      {/* ========================================================= */}
      <div className="bg-gradient-to-br from-[#0c1f38] via-[#0f284a] to-[#123157] text-white rounded-2xl p-5 sm:p-6 shadow-xl border border-sky-900/50 space-y-5">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-sky-800/60 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Core Clinical Innovation
              </span>
              <span className="text-xs font-mono text-sky-300">
                Signature Formulation
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <span>Escalation Debt (ED<sub>t</sub>) Engine: When Deterioration Outpaces Response</span>
            </h3>
            <p className="text-xs text-sky-200/80 max-w-2xl">
              Static warning scores only capture single-moment severity. Escalation Debt quantifies the compounding risk cost of unaddressed physiological trajectory divergence over time.
            </p>
          </div>

          {/* Interactive Simulation Action Button */}
          <button
            onClick={() => setSimulatedReassessmentDone((prev) => !prev)}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 self-start md:self-auto",
              simulatedReassessmentDone
                ? "bg-emerald-500 text-white hover:bg-emerald-600"
                : "bg-amber-500 text-slate-900 hover:bg-amber-400"
            )}
          >
            {simulatedReassessmentDone ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Simulation (Restore Delay)</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>Simulate Bedside Reassessment (Repay Debt)</span>
              </>
            )}
          </button>
        </div>

        {/* Formula Box & Parameter Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          
          {/* Formula Display Box */}
          <div className="lg:col-span-5 bg-[#09172a]/90 rounded-xl p-4 border border-sky-800/50 flex flex-col justify-between space-y-3">
            <div>
              <div className="text-[10px] font-mono text-sky-400 uppercase tracking-wider font-bold">
                Mathematical Definition
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight my-2">
                ED<sub>t</sub> = TR<sub>t</sub> × (1 + λ × D<sub>t</sub>)
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Where <strong className="text-sky-300">TR<sub>t</sub></strong> is the temporal Trajectory Risk (0-100), <strong className="text-amber-300">D<sub>t</sub></strong> is Documented Response Delay (min overdue), and <strong className="text-teal-300">λ = 0.015 min<sup>-1</sup></strong> is the compounding delay penalty parameter.
              </p>
            </div>

            <div className="pt-2 border-t border-sky-900/60 flex items-center justify-between text-[11px] text-sky-300/80">
              <span>Prototype Rate: λ = 1.5% debt / min overdue</span>
              <span className="font-mono">Compounding: Linear-Lag</span>
            </div>
          </div>

          {/* 4 Patient Comparison Cards in Innovation Section */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* NG-024 (Critical Debt) */}
            <div className="bg-[#10243e] rounded-xl p-3.5 border border-rose-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white font-mono">NG-024 · Aaradhya Varma</div>
                  <div className="text-[10px] text-rose-300">Bed LDR-04 · Severe Occult PPH</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  {simulatedReassessmentDone ? 'DEBT REPAID' : 'CRITICAL DEBT'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-1 border-t border-sky-900/60 font-mono">
                <div>
                  <div className="text-[9px] text-slate-400">TR<sub>t</sub></div>
                  <div className="text-xs font-bold text-white">72</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">Delay D<sub>t</sub></div>
                  <div className="text-xs font-bold text-amber-300">{ng024Delay}m</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">ED<sub>t</sub> Score</div>
                  <div className={cn("text-sm font-extrabold", simulatedReassessmentDone ? "text-emerald-400" : "text-rose-400")}>
                    {ng024DebtScore}
                  </div>
                </div>
              </div>
            </div>

            {/* NG-031 (Severe Debt) */}
            <div className="bg-[#10243e] rounded-xl p-3.5 border border-amber-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white font-mono">NG-031 · Meera Krishnan</div>
                  <div className="text-[10px] text-amber-300">Bed HDU-01 · Action Lag</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  SEVERE DEBT
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-1 border-t border-sky-900/60 font-mono">
                <div>
                  <div className="text-[9px] text-slate-400">TR<sub>t</sub></div>
                  <div className="text-xs font-bold text-white">45</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">Delay D<sub>t</sub></div>
                  <div className="text-xs font-bold text-amber-300">13m</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">ED<sub>t</sub> Score</div>
                  <div className="text-sm font-extrabold text-amber-400">54</div>
                </div>
              </div>
            </div>

            {/* NG-027 (Zero Debt / Stable) */}
            <div className="bg-[#10243e] rounded-xl p-3.5 border border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white font-mono">NG-027 · Sunita Deshmukh</div>
                  <div className="text-[10px] text-emerald-300">Bed PACU-02 · Post-Op C-Sec</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  ZERO DEBT (0)
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-1 border-t border-sky-900/60 font-mono">
                <div>
                  <div className="text-[9px] text-slate-400">TR<sub>t</sub></div>
                  <div className="text-xs font-bold text-white">12</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">Delay D<sub>t</sub></div>
                  <div className="text-xs font-bold text-emerald-300">0m</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">ED<sub>t</sub> Score</div>
                  <div className="text-sm font-extrabold text-emerald-400">0</div>
                </div>
              </div>
            </div>

            {/* NG-038 (Uncertainty Gap) */}
            <div className="bg-[#10243e] rounded-xl p-3.5 border border-purple-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white font-mono">NG-038 · Kavita Bai</div>
                  <div className="text-[10px] text-purple-300">Bed TRIAGE-03 · Rural Transfer</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                  UNCERTAINTY
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-1 border-t border-sky-900/60 font-mono">
                <div>
                  <div className="text-[9px] text-slate-400">TR<sub>t</sub></div>
                  <div className="text-xs font-bold text-purple-300">Gap</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">Delay D<sub>t</sub></div>
                  <div className="text-xs font-bold text-purple-300">18m</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">ED<sub>t</sub> Score</div>
                  <div className="text-sm font-extrabold text-purple-400">42?</div>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* ========================================================= */}
      {/* BOTTOM SECTION: PATIENT GRID */}
      {/* ========================================================= */}
      <div className="space-y-3 pt-2">
        
        {/* Header with View All -> */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#0e2a47]">
              Maternal Cohort Grid
            </h3>
            <p className="text-xs text-slate-500">
              Bedside monitoring with live PPH criteria and Escalation Debt tracking
            </p>
          </div>
          <button
            onClick={() => navigate('/patient/NG-024')}
            className="text-xs font-semibold text-sky-700 hover:text-sky-900 flex items-center gap-1"
          >
            <span>View All Trajectories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 4 Patient Cards Side-by-Side */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* ---------------- CARD 1: NG-024 (RED) ---------------- */}
          <div
            onClick={() => handleOpenPatient('NG-024')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-rose-300 hover:shadow-md transition-all cursor-pointer space-y-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{p024?.name || 'Aaradhya Varma'}</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono bg-rose-600 text-white uppercase">
                    RED
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono">NG-024 · Midwife: {nurseName || 'Sister S. Rao'}</div>
              </div>
              <span className="text-[11px] font-medium text-rose-600">Deteriorating</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-400 text-[11px]">Blood Loss</span>
                <div className="font-bold text-slate-800 font-mono">{stats024.loss}</div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">HR / SBP</span>
                <div className="font-bold text-slate-800 font-mono">{stats024.bp}</div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">Shock Index</span>
                <div className="font-bold text-rose-600 font-mono">{stats024.si}</div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">Escalation Debt</span>
                <div className="font-bold text-rose-600 font-mono">{ng024DebtScore} ↑</div>
              </div>
            </div>

            {/* PPH Criteria Status */}
            <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-slate-100">
              <span className="text-slate-500 font-medium">PPH Criteria:</span>
              <span className="font-extrabold text-rose-700 font-mono bg-rose-50 px-2 py-0.5 rounded border border-rose-200 text-[10px]">
                {pph024.status} ({pph024.status === 'YES' ? 'Met' : 'Review'})
              </span>
            </div>

            {/* Sparkline Curve */}
            <div className="h-10 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sparklineData['NG-024']}>
                  <Line
                    type="monotone"
                    dataKey="v"
                    stroke="#e11d48"
                    strokeWidth={2}
                    dot={{ r: 2, fill: '#e11d48' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ---------------- CARD 2: NG-027 (GREEN / STABLE) ---------------- */}
          <div
            onClick={() => handleOpenPatient('NG-027')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer space-y-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{p027?.name || 'Sunita Deshmukh'}</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono bg-emerald-600 text-white uppercase">
                    STABLE
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono">NG-027 · Midwife: Nurse R. Joseph</div>
              </div>
              <span className="text-[11px] font-medium text-emerald-600">Stable</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-400 text-[11px]">Blood Loss</span>
                <div className="font-bold text-slate-800 font-mono">{stats027.loss}</div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">HR / SBP</span>
                <div className="font-bold text-slate-800 font-mono">{stats027.bp}</div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">Shock Index</span>
                <div className="font-bold text-emerald-600 font-mono">{stats027.si}</div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">Escalation Debt</span>
                <div className="font-bold text-emerald-600 font-mono">{stats027.debt}</div>
              </div>
            </div>

            {/* PPH Criteria Status */}
            <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-slate-100">
              <span className="text-slate-500 font-medium">PPH Criteria:</span>
              <span className="font-extrabold text-emerald-700 font-mono bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[10px]">
                {pph027.status} (Within Limits)
              </span>
            </div>

            {/* Sparkline Curve */}
            <div className="h-10 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sparklineData['NG-027']}>
                  <Line
                    type="monotone"
                    dataKey="v"
                    stroke="#059669"
                    strokeWidth={2}
                    dot={{ r: 2, fill: '#059669' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ---------------- CARD 3: NG-031 (AMBER / MEERA KRISHNAN) ---------------- */}
          <div
            onClick={() => handleOpenPatient('NG-031')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-amber-300 hover:shadow-md transition-all cursor-pointer space-y-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{p031?.name || 'Meera Krishnan'}</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono bg-amber-500 text-white uppercase">
                    AMBER
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono">NG-031 · Midwife: Nurse K. Patel</div>
              </div>
              <span className="text-[11px] font-medium text-amber-600">Response Delay</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-400 text-[11px]">Blood Loss</span>
                <div className="font-bold text-slate-800 font-mono">{stats031.loss}</div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">HR / SBP</span>
                <div className="font-bold text-slate-800 font-mono">{stats031.bp}</div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">Shock Index</span>
                <div className="font-bold text-rose-600 font-mono">{stats031.si}</div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">Escalation Debt</span>
                <div className="font-bold text-amber-600 font-mono">{stats031.debt}</div>
              </div>
            </div>

            {/* PPH Criteria Status */}
            <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-slate-100">
              <span className="text-slate-500 font-medium">PPH Criteria:</span>
              <span className="font-extrabold text-rose-700 font-mono bg-rose-50 px-2 py-0.5 rounded border border-rose-200 text-[10px]">
                {pph031.status} (Met)
              </span>
            </div>

            {/* Sparkline Curve */}
            <div className="h-10 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sparklineData['NG-031']}>
                  <Line
                    type="monotone"
                    dataKey="v"
                    stroke="#d97706"
                    strokeWidth={2}
                    dot={{ r: 2, fill: '#d97706' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ---------------- CARD 4: NG-038 (PURPLE / KAVITA BAI) ---------------- */}
          <div
            onClick={() => handleOpenPatient('NG-038')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-purple-300 hover:shadow-md transition-all cursor-pointer space-y-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{p038?.name || 'Kavita Bai'}</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono bg-purple-600 text-white uppercase">
                    UNCERTAIN
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono">NG-038 · Midwife: Sister B. Kumari</div>
              </div>
              <span className="text-[11px] font-medium text-purple-600">Data Gap</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-400 text-[11px]">Blood Loss</span>
                <div className="font-bold text-slate-400 font-mono">{stats038.loss}</div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">HR / SBP</span>
                <div className="font-bold text-slate-400 font-mono">{stats038.bp}</div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">Shock Index</span>
                <div className="font-bold text-purple-600 font-mono">{stats038.si}</div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">Escalation Debt</span>
                <div className="font-bold text-purple-600 font-mono">{stats038.debt}</div>
              </div>
            </div>

            {/* PPH Criteria Status */}
            <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-slate-100">
              <span className="text-slate-500 font-medium">PPH Criteria:</span>
              <span className="font-extrabold text-purple-700 font-mono bg-purple-50 px-2 py-0.5 rounded border border-purple-200 text-[10px]">
                {pph038.status} (Data Gap)
              </span>
            </div>

            {/* Sparkline Curve */}
            <div className="h-10 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sparklineData['NG-038']}>
                  <Line
                    type="monotone"
                    dataKey="v"
                    stroke="#7c3aed"
                    strokeWidth={2}
                    strokeDasharray="3 3"
                    dot={{ r: 2, fill: '#7c3aed' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
