import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ReferenceLine,
  Legend
} from 'recharts';
import { 
  Activity, 
  CheckCircle2, 
  Clock, 
  Heart, 
  Droplets, 
  Stethoscope, 
  Check, 
  Bell, 
  ArrowLeft, 
  AlertCircle, 
  FileCheck2, 
  TrendingUp 
} from 'lucide-react';
import { useClinicalStore } from '../store/clinicalStore';
import { derivePatientMetrics } from '../utils/trajectoryEngine';
import { ClinicalTooltip } from './ClinicalTooltip';

export const PatientMonitoringView: React.FC = () => {
  const { 
    patients, 
    selectedPatientId, 
    setSelectedPatientId, 
    setActiveNavTab,
    acknowledgeAlert,
    reassessPatient,
    notifyClinician,
    setSimulateIncompleteData
  } = useClinicalStore();

  const patient = patients.find((p) => p.id === selectedPatientId) || patients[0];
  const observations = patient.observations;
  const metrics = derivePatientMetrics(observations, patient.simulateIncompleteData);
  const latestObs = observations[observations.length - 1];

  // Feedback notifications for actions
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const triggerNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3500);
  };

  // Trajectory Chart Data for Blood Loss
  const bloodLossChartData = observations.map((obs) => ({
    time: `${obs.minutesAfterDelivery}m`,
    minutes: obs.minutesAfterDelivery,
    bloodLoss: obs.bloodLossMl,
    timestamp: obs.timestamp
  }));

  // Vital Signs Chart Data
  const vitalsChartData = observations.map((obs) => {
    const si = obs.systolicBP > 0 ? Number((obs.heartRate / obs.systolicBP).toFixed(2)) : 0;
    return {
      time: `${obs.minutesAfterDelivery}m`,
      minutes: obs.minutesAfterDelivery,
      heartRate: obs.heartRate,
      systolicBP: obs.systolicBP,
      shockIndex: si,
      timestamp: obs.timestamp
    };
  });

  const handleAcknowledge = () => {
    acknowledgeAlert(patient.id);
    triggerNotice('Alert acknowledged by bedside team. Reassessment prioritized.');
  };

  const handleReassess = () => {
    reassessPatient(patient.id);
    triggerNotice('Physical reassessment documented. Vitals and uterine tone logged.');
  };

  const handleNotifyClinician = () => {
    notifyClinician(patient.id);
    triggerNotice('Senior obstetrician notified via SBAR handoff. Bedside escalation queued.');
  };

  const toggleMissingData = () => {
    const nextVal = !patient.simulateIncompleteData;
    setSimulateIncompleteData(patient.id, nextVal);
    triggerNotice(
      nextVal 
        ? 'Simulated incomplete observation data. Trajectory transitioned to UNCERTAIN state.'
        : 'Restored complete observation trajectory.'
    );
  };

  // State Badge Representation
  let statusBadge = null;
  if (metrics.trajectoryState === 'UNCERTAIN') {
    statusBadge = (
      <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700">
        <AlertCircle className="w-4 h-4 text-slate-400" />
        UNCERTAIN — Insufficient data for safe trend estimation
      </span>
    );
  } else if (metrics.trajectoryState === 'AMBER') {
    statusBadge = (
      <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-950/90 text-amber-300 border border-amber-600/60 shadow-sm animate-pulse">
        <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
        AMBER — Reassessment Recommended
      </span>
    );
  } else if (metrics.trajectoryState === 'RED') {
    statusBadge = (
      <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-rose-950/90 text-rose-300 border border-rose-600/70 shadow-sm animate-pulse">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-400"></span>
        RED — Urgent Clinical Review Recommended
      </span>
    );
  } else {
    statusBadge = (
      <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-950/90 text-emerald-300 border border-emerald-600/50 shadow-sm">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
        GREEN — Physiologically On Track
      </span>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Action Notification Toast */}
      {actionNotice && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 border border-teal-500/50 text-slate-100 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs animate-in slide-in-from-top-4 duration-200">
          <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
          <span className="font-medium">{actionNotice}</span>
        </div>
      )}

      {/* Back Button & Patient Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveNavTab('command')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-800 transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Command Center</span>
          </button>

          <span className="text-slate-600">/</span>

          {/* Quick Patient Switcher */}
          <div className="flex items-center gap-1">
            {patients.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPatientId(p.id)}
                className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition cursor-pointer ${
                  p.id === selectedPatientId 
                    ? 'bg-teal-950 text-teal-300 border border-teal-700' 
                    : 'text-slate-400 hover:text-slate-200 bg-slate-900/60'
                }`}
              >
                {p.id}
              </button>
            ))}
          </div>
        </div>

        {/* Demo Toggle for UNCERTAIN State Handling */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleMissingData}
            className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition cursor-pointer flex items-center gap-1.5 ${
              patient.simulateIncompleteData
                ? 'bg-amber-950 text-amber-300 border-amber-600'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
            }`}
            title="Demonstrate safe behavior when vital/blood-loss data is missing"
          >
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>{patient.simulateIncompleteData ? 'Restore Complete Data' : 'Simulate Missing Data (UNCERTAIN)'}</span>
          </button>

          <button
            onClick={() => setActiveNavTab('simulation')}
            className="text-xs px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold transition cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Open in Simulation Lab</span>
          </button>
        </div>
      </div>

      {/* HEADER SECTION (Verbatim requirements: Patient P-1024, Status AMBER, Delivery 42m ago, Vaginal delivery) */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
              <span>Patient {patient.id}</span>
            </h1>
            {statusBadge}
            <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
              SYNTHETIC DEMO DATA
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-teal-400" />
              Delivery: <strong className="text-white font-semibold">{patient.deliveryTimeFormatted}</strong>
            </span>
            <span className="text-slate-600">•</span>
            <span>
              Delivery mode: <strong className="text-white font-semibold">{patient.deliveryMode}</strong>
            </span>
            <span className="text-slate-600">•</span>
            <span>
              Demographics: <span className="text-slate-200">{patient.name}, {patient.age}y ({patient.parity})</span>
            </span>
          </div>
        </div>

        {/* Live Status Summary Card */}
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-right">
          <div className="text-[11px] text-slate-400 font-medium">Surveillance Mode</div>
          <div className="text-xs font-bold text-teal-300 flex items-center justify-end gap-1.5 mt-0.5">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
            Active Bedside Cadence (Offline Vault)
          </div>
        </div>
      </div>

      {/* UNCERTAIN STATE WARNING BANNER (When missing data is detected) */}
      {metrics.trajectoryState === 'UNCERTAIN' && (
        <div className="p-4 rounded-xl bg-slate-900 border-2 border-slate-700 text-slate-200 shadow-lg">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-slate-800 text-slate-300 shrink-0 mt-0.5">
              <AlertCircle className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                UNCERTAIN — Insufficient data for safe trend estimation
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                <strong>Reason:</strong> Repeat observation required before interpreting trajectory.
              </p>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                NadiGuard AI prevents premature clinical conclusions when observation intervals are interrupted or physiological parameters are incomplete. Please obtain an immediate repeat manual measurement.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* PATIENT SNAPSHOT (4 Clinical Cards: Blood Loss, Heart Rate, SBP, Shock Index) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Blood Loss */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1">
              Blood Loss
              <ClinicalTooltip term="Blood-loss velocity" />
            </span>
            <Droplets className="w-4 h-4 text-rose-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-white">{latestObs.bloodLossMl}</span>
            <span className="text-xs text-slate-400 font-semibold">mL</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Cumulative calibrated bag</span>
            <span className="text-rose-400 font-medium">+{metrics.bloodLossVelocity.toFixed(1)} mL/min</span>
          </div>
        </div>

        {/* Card 2: Heart Rate */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Heart Rate</span>
            <Heart className="w-4 h-4 text-rose-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-3xl font-black ${latestObs.heartRate >= 99 ? 'text-amber-300' : 'text-white'}`}>
              {latestObs.heartRate}
            </span>
            <span className="text-xs text-slate-400 font-semibold">bpm</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Baseline: {observations[0].heartRate} bpm</span>
            <span className={metrics.heartRateDrift > 0 ? 'text-amber-400 font-medium' : 'text-emerald-400 font-medium'}>
              {metrics.heartRateDrift > 0 ? `+${metrics.heartRateDrift} bpm drift` : 'Stable'}
            </span>
          </div>
        </div>

        {/* Card 3: SBP */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1">
              SBP
              <ClinicalTooltip term="SBP" />
            </span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-3xl font-black ${latestObs.systolicBP <= 105 ? 'text-amber-300' : 'text-white'}`}>
              {latestObs.systolicBP}
            </span>
            <span className="text-xs text-slate-400 font-semibold">mmHg</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Baseline: {observations[0].systolicBP} mmHg</span>
            <span className={metrics.systolicBPTrend > 0 ? 'text-amber-400 font-medium' : 'text-emerald-400 font-medium'}>
              {metrics.systolicBPTrend > 0 ? `-${metrics.systolicBPTrend} mmHg trend` : 'Stable'}
            </span>
          </div>
        </div>

        {/* Card 4: Shock Index */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1">
              Shock Index
              <ClinicalTooltip term="Shock Index" />
            </span>
            <Stethoscope className="w-4 h-4 text-teal-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-3xl font-black ${metrics.shockIndex >= 0.90 ? 'text-amber-300' : 'text-white'}`}>
              {metrics.shockIndex.toFixed(2)}
            </span>
            <span className="text-xs text-slate-400 font-semibold">(HR / SBP)</span>
          </div>
          <div className="mt-2 text-[11px] text-amber-400 flex items-center gap-1 font-medium">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Trend increasing</span>
          </div>
        </div>

      </div>

      {/* DUAL TRAJECTORY VISUALIZATIONS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* CHART 1: BLOOD LOSS TRAJECTORY (Recharts) */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-rose-400" />
                  <span>Blood Loss Trajectory</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Cumulative postpartum blood loss quantified over time.
                </p>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800">
                mL Cumulative
              </span>
            </div>

            {/* Recharts Line Chart */}
            <div className="h-64 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={bloodLossChartData} margin={{ top: 15, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis 
                    dataKey="time" 
                    stroke="#64748b" 
                    tick={{ fill: '#94a3b8', fontSize: 11 }} 
                    axisLine={{ stroke: '#334155' }}
                  />
                  <YAxis 
                    stroke="#64748b" 
                    tick={{ fill: '#94a3b8', fontSize: 11 }} 
                    axisLine={{ stroke: '#334155' }}
                    domain={[0, 500]}
                  />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                    itemStyle={{ color: '#f8fafc' }}
                    formatter={(val: any) => [`${val} mL`, 'Cumulative Blood Loss']}
                    labelFormatter={(label) => `Postpartum: ${label}`}
                  />
                  {/* Reference marker for standard threshold context */}
                  <ReferenceLine y={500} stroke="#ef4444" strokeDasharray="4 4" label={{ value: '500 mL Conventional Definition', fill: '#ef4444', fontSize: 10, position: 'top' }} />
                  <Line 
                    type="monotone" 
                    dataKey="bloodLoss" 
                    name="Cumulative Blood Loss" 
                    stroke="#f43f5e" 
                    strokeWidth={3} 
                    dot={{ fill: '#f43f5e', r: 5 }} 
                    activeDot={{ r: 7, fill: '#fb7185' }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Blood-loss velocity breakdown (Verbatim required: 0-20m: 5.5 mL/min, 20-40m: 6.0 mL/min, 40-50m: 12.0 mL/min, "Velocity increasing") */}
          <div className="mt-5 pt-4 border-t border-slate-800/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1">
                Blood-loss velocity
                <ClinicalTooltip term="Blood-loss velocity" />
              </span>
              <span className="text-xs font-bold text-rose-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                Velocity increasing
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-medium">0–20 min</div>
                <div className="font-mono font-bold text-slate-200 mt-0.5">5.5 mL/min</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-medium">20–40 min</div>
                <div className="font-mono font-bold text-amber-300 mt-0.5">6.0 mL/min</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-medium">40–50 min</div>
                <div className="font-mono font-bold text-rose-400 mt-0.5">12.0 mL/min</div>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 mt-2 text-center italic">
              Synthetic simulation data. Values are demonstration parameters and not clinical thresholds.
            </p>
          </div>
        </div>

        {/* CHART 2: VITAL SIGN TRAJECTORY (Recharts - HR vs SBP with line styles) */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-teal-400" />
                  <span>Vital Sign Trajectory &amp; Shock Index</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Multimodal physiological drift: HR rise vs SBP decline.
                </p>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800">
                HR vs SBP
              </span>
            </div>

            {/* Recharts Line Chart for Vitals */}
            <div className="h-64 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={vitalsChartData} margin={{ top: 15, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis 
                    dataKey="time" 
                    stroke="#64748b" 
                    tick={{ fill: '#94a3b8', fontSize: 11 }} 
                    axisLine={{ stroke: '#334155' }}
                  />
                  <YAxis 
                    stroke="#64748b" 
                    tick={{ fill: '#94a3b8', fontSize: 11 }} 
                    axisLine={{ stroke: '#334155' }}
                    domain={[60, 130]}
                  />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                    itemStyle={{ color: '#f8fafc' }}
                    formatter={(val: any, name: any) => [
                      name === 'Heart Rate' ? `${val} bpm` : `${val} mmHg`,
                      name
                    ]}
                  />
                  <Legend 
                    verticalAlign="top" 
                    height={30} 
                    iconType="plainline" 
                    wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} 
                  />
                  {/* Distinct Line Styles: Solid for HR, Dashed for SBP as required */}
                  <Line 
                    type="monotone" 
                    dataKey="heartRate" 
                    name="Heart Rate" 
                    stroke="#f59e0b" 
                    strokeWidth={3} 
                    dot={{ fill: '#f59e0b', r: 4 }} 
                    activeDot={{ r: 6 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="systolicBP" 
                    name="Systolic BP" 
                    stroke="#06b6d4" 
                    strokeWidth={2.5} 
                    strokeDasharray="6 4"
                    dot={{ fill: '#06b6d4', r: 4 }} 
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Shock Index Progression breakdown (78/116=0.67, 89/111=0.80, 99/105=0.94, 109/99=1.10) */}
          <div className="mt-5 pt-4 border-t border-slate-800/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1">
                Shock Index = HR / SBP
                <ClinicalTooltip term="Shock Index" />
              </span>
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                Physiological trend increasing
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-medium">0 min</div>
                <div className="text-[10px] text-slate-500 font-mono">78 / 116</div>
                <div className="font-mono font-bold text-emerald-400 mt-0.5">0.67</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-medium">20 min</div>
                <div className="text-[10px] text-slate-500 font-mono">89 / 111</div>
                <div className="font-mono font-bold text-slate-200 mt-0.5">0.80</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-medium">40 min</div>
                <div className="text-[10px] text-slate-500 font-mono">99 / 105</div>
                <div className="font-mono font-bold text-amber-300 mt-0.5">0.94</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-medium">50 min</div>
                <div className="text-[10px] text-slate-500 font-mono">109 / 99</div>
                <div className="font-mono font-bold text-rose-400 mt-0.5">1.10</div>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 mt-2 text-center italic">
              Prototype simulation logic • Not clinically validated.
            </p>
          </div>
        </div>

      </div>

      {/* EXPLAINABLE ALERT CARD & HUMAN CLINICAL ACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Explainable Alert Card (Verbatim: AMBER Reassessment Recommended, 5 checkmarks, 3 buttons) */}
        <div className="lg:col-span-2 p-6 rounded-xl bg-slate-900 border-2 border-amber-600/60 shadow-xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded text-xs font-black uppercase tracking-wider bg-amber-500 text-slate-950">
                  AMBER ALERT
                </span>
                <span className="text-xs text-amber-300/80 font-mono">
                  Explainable Trigger Matrix
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Reassessment Recommended
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                Quantitative maternal trajectory indicates physiological drift. Bedside verification advised.
              </p>
            </div>

            <div className="shrink-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-amber-950 text-amber-300 border border-amber-600">
                <Clock className="w-3.5 h-3.5" />
                Due Now (T+42m)
              </span>
            </div>
          </div>

          {/* Explainability Checklist: 5 Checkmarks */}
          <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800/80 mb-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <span>Observable Trajectory Reasons:</span>
              <ClinicalTooltip term="Trajectory" />
            </h4>

            <div className="space-y-2.5 text-xs text-slate-200">
              <div className="flex items-center gap-2.5">
                <span className="h-5 w-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span className="font-medium">Blood-loss rate is increasing</span>
                <span className="text-[11px] text-slate-400 font-mono ml-auto">5.5 → 6.0 mL/min</span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="h-5 w-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span className="font-medium">Heart rate is drifting upward from baseline</span>
                <span className="text-[11px] text-slate-400 font-mono ml-auto">78 → 99 bpm (+21)</span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="h-5 w-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span className="font-medium">SBP is trending downward</span>
                <span className="text-[11px] text-slate-400 font-mono ml-auto">116 → 105 mmHg (-11)</span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="h-5 w-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span className="font-medium">Shock-index trend is increasing</span>
                <span className="text-[11px] text-slate-400 font-mono ml-auto">0.67 → 0.94 (+40%)</span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="h-5 w-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span className="font-medium">Reassessment may be due</span>
                <span className="text-[11px] text-slate-400 font-mono ml-auto">Protocol cadence T+40m</span>
              </div>
            </div>
          </div>

          {/* Action Buttons: Acknowledge, Reassess, Notify Clinician */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={handleAcknowledge}
              className={`flex-1 w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                patient.alertAcknowledgedAt
                  ? 'bg-slate-800 text-teal-400 border border-teal-600/40'
                  : 'bg-amber-600 hover:bg-amber-500 text-slate-950 shadow-md'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{patient.alertAcknowledgedAt ? `Acknowledged (${patient.alertAcknowledgedAt})` : 'Acknowledge'}</span>
            </button>

            <button
              onClick={handleReassess}
              className={`flex-1 w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                patient.reassessmentCompletedAt
                  ? 'bg-slate-800 text-teal-400 border border-teal-600/40'
                  : 'bg-teal-600 hover:bg-teal-500 text-white shadow-md'
              }`}
            >
              <FileCheck2 className="w-4 h-4" />
              <span>{patient.reassessmentCompletedAt ? `Reassessed (${patient.reassessmentCompletedAt})` : 'Reassess'}</span>
            </button>

            <button
              onClick={handleNotifyClinician}
              className={`flex-1 w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                patient.clinicianNotifiedAt
                  ? 'bg-slate-800 text-rose-400 border border-rose-600/40'
                  : 'bg-rose-700 hover:bg-rose-600 text-white shadow-md'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>{patient.clinicianNotifiedAt ? `Notified (${patient.clinicianNotifiedAt})` : 'Notify Clinician'}</span>
            </button>
          </div>

          <p className="text-[10px] text-slate-400 mt-3 text-center">
            Safety Guard: Prototype advises clinical review and reassessment only. Does not prescribe medication or replace clinical diagnosis.
          </p>
        </div>

        {/* Right Col: RESPONSE TRACKING TIMELINE & ESCALATION DEBT TEASER */}
        <div className="space-y-6">
          
          {/* Response Tracking Timeline */}
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 shadow-md">
            <h3 className="text-sm font-bold text-white mb-1 flex items-center justify-between">
              <span>Response Tracking</span>
              <span className="text-[10px] font-mono text-teal-400 bg-teal-950 px-2 py-0.5 rounded border border-teal-800/60">
                Closed-Loop Audit
              </span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Real-time audit log of clinical response progression.
            </p>

            <div className="space-y-3 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
              
              {/* Event 1: Observation recorded */}
              <div className="relative pl-7 text-xs">
                <span className="absolute left-1.5 top-1 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-teal-500 border-2 border-slate-900"></span>
                <div className="font-semibold text-white">Observation recorded</div>
                <div className="text-[11px] text-slate-400">T+40m Calibrated Blood Loss: 310 mL · 14:30</div>
              </div>

              {/* Event 2: Trajectory changed */}
              <div className="relative pl-7 text-xs">
                <span className="absolute left-1.5 top-1 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-amber-500 border-2 border-slate-900"></span>
                <div className="font-semibold text-amber-300">Trajectory changed</div>
                <div className="text-[11px] text-slate-400">Velocity reached 6.0 mL/min; SI 0.94 · 14:30</div>
              </div>

              {/* Event 3: Alert generated */}
              <div className="relative pl-7 text-xs">
                <span className="absolute left-1.5 top-1 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-amber-500 border-2 border-slate-900"></span>
                <div className="font-semibold text-amber-300">Alert generated</div>
                <div className="text-[11px] text-slate-400">AMBER Reassessment Recommended · 14:31</div>
              </div>

              {/* Event 4: Acknowledgement */}
              <div className="relative pl-7 text-xs">
                <span className={`absolute left-1.5 top-1 -translate-x-1/2 w-3.5 h-3.5 rounded-full border-2 border-slate-900 ${
                  patient.alertAcknowledgedAt ? 'bg-teal-400' : 'bg-slate-700'
                }`}></span>
                <div className={patient.alertAcknowledgedAt ? 'font-semibold text-teal-300' : 'text-slate-500'}>
                  Acknowledgement
                </div>
                <div className="text-[11px] text-slate-400">
                  {patient.alertAcknowledgedAt ? `Alert acknowledged • ${patient.alertAcknowledgedAt}` : 'Alert not acknowledged'}
                </div>
              </div>

              {/* Event 5: Reassessment */}
              <div className="relative pl-7 text-xs">
                <span className={`absolute left-1.5 top-1 -translate-x-1/2 w-3.5 h-3.5 rounded-full border-2 border-slate-900 ${
                  patient.reassessmentCompletedAt ? 'bg-teal-400' : 'bg-slate-700'
                }`}></span>
                <div className={patient.reassessmentCompletedAt ? 'font-semibold text-teal-300' : 'text-slate-500'}>
                  Reassessment
                </div>
                <div className="text-[11px] text-slate-400">
                  {patient.reassessmentCompletedAt ? `Reassessment completed • ${patient.reassessmentCompletedAt}` : 'Pending physical exam'}
                </div>
              </div>

              {/* Event 6: Clinician notified */}
              <div className="relative pl-7 text-xs">
                <span className={`absolute left-1.5 top-1 -translate-x-1/2 w-3.5 h-3.5 rounded-full border-2 border-slate-900 ${
                  patient.clinicianNotifiedAt ? 'bg-rose-400' : 'bg-slate-700'
                }`}></span>
                <div className={patient.clinicianNotifiedAt ? 'font-semibold text-rose-300' : 'text-slate-500'}>
                  Clinician notified
                </div>
                <div className="text-[11px] text-slate-400">
                  {patient.clinicianNotifiedAt ? `Clinician notified • ${patient.clinicianNotifiedAt}` : 'Clinician notification pending'}
                </div>
              </div>

            </div>
          </div>

          {/* ESCALATION DEBT TEASER CARD (Verbatim requirements: Coming next, Escalation Debt, "Measure the gap...") */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 relative overflow-hidden">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400 bg-teal-950/80 px-2 py-0.5 rounded border border-teal-800/60">
                Coming next · Phase 2
              </span>
              <ClinicalTooltip term="Escalation Debt" />
            </div>
            
            <h4 className="text-base font-bold text-white">Escalation Debt</h4>
            <p className="text-xs text-slate-300 mt-1 font-medium">
              “Measure the gap between deterioration and response timing.”
            </p>
            <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
              In Phase 2, NadiGuard AI computes the area between the Patient Trajectory and the Care Response Trajectory to prevent silent delays before handover.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};
