import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import { useUIStore } from '../stores/uiStore';
import { MLTrajectoryPipeline } from '../ml/pipeline';
import {
  HeartPulse,
  Activity,
  Droplets,
  Check,
  ArrowLeft,
  Cpu,
  ShieldCheck,
  AlertTriangle,
  Clock,
  UserCheck,
  Sparkles,
  ChevronRight,
  TrendingUp,
  AlertOctagon
} from 'lucide-react';
import { cn } from '../lib/utils';
import { SymptomType } from '../types';

export const ObservationEntryPage: React.FC = () => {
  const navigate = useNavigate();
  const { patients, selectedPatientId, addObservation, setSelectedPatientId } = usePatientStore();
  const { clinicianName, nurseName, userFacility } = useUIStore();

  // Selected Patient State
  const [targetPatientId, setTargetPatientId] = useState(selectedPatientId || 'NG-024');

  // Real-time ticking clinical clock
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const activePatient = useMemo(() => {
    return patients.find((p) => p.id === targetPatientId) || patients[0];
  }, [patients, targetPatientId]);

  // Form State
  const [bloodLoss, setBloodLoss] = useState('220');
  const [heartRate, setHeartRate] = useState('98');
  const [systolicBP, setSystolicBP] = useState('105');
  const [diastolicBP, setDiastolicBP] = useState('68');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([
    'Dizziness',
    'Increased bleeding'
  ]);
  const [notes, setNotes] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const symptomsList = [
    { id: 'Dizziness', label: 'Dizziness' },
    { id: 'Increased bleeding', label: 'Increased bleeding' },
    { id: 'Weakness', label: 'Weakness' },
    { id: 'Abdominal pain', label: 'Abdominal pain' },
    { id: 'Fainting / near-fainting', label: 'Fainting / near-fainting' },
    { id: 'Pallor', label: 'Pallor' },
    { id: 'Other', label: 'Other' }
  ];

  const toggleSymptom = (sym: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  // Real-time Clinical & ML Mathematical Validations
  const lossNum = Number(bloodLoss) || 0;
  const hrNum = Number(heartRate) || 80;
  const sbpNum = Number(systolicBP) || 120;
  const dbpNum = Number(diastolicBP) || 75;

  // Formula 1: Shock Index = HR / SBP
  const shockIndex = Number((hrNum / Math.max(sbpNum, 1)).toFixed(2));
  const isShockElevated = shockIndex >= 0.90;

  // Formula 2: Pulse Pressure = SBP - DBP
  const pulsePressure = Math.max(0, sbpNum - dbpNum);
  const isNarrowPulsePressure = pulsePressure <= 30;

  // Formula 3: MAP = DBP + (1/3) * (SBP - DBP)
  const mapValue = Number((dbpNum + (sbpNum - dbpNum) / 3).toFixed(1));

  // Formula 4: Estimated Blood Loss Velocity
  const lossVelocity = Number((lossNum / 15).toFixed(1));

  // Real-time ML Pipeline Validation
  const liveValidation = useMemo(() => {
    const prevObs = activePatient?.observations || [];
    const lastMins = prevObs.length > 0 ? prevObs[prevObs.length - 1].minutesPostpartum : 30;
    const nextMins = lastMins + 15;

    return MLTrajectoryPipeline.processPatientTrajectory([
      ...prevObs.map((o) => ({
        patientId: activePatient.id,
        timestamp: o.timestamp,
        minutesPostpartum: o.minutesPostpartum,
        bloodLossMl: o.bloodLoss?.cumulativeLossMl || 0,
        bloodLossType: 'cumulative' as const,
        heartRate: o.vitals?.heartRate || 80,
        systolicBP: o.vitals?.systolicBP || 120,
        spo2: 98,
        temperature: 37.0,
        symptoms: {}
      })),
      {
        patientId: activePatient.id,
        timestamp: currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        minutesPostpartum: nextMins,
        bloodLossMl: lossNum,
        bloodLossType: 'cumulative' as const,
        heartRate: hrNum,
        systolicBP: sbpNum,
        diastolicBP: dbpNum,
        spo2: 98,
        temperature: 37.0,
        symptoms: {
          dizziness: selectedSymptoms.includes('Dizziness'),
          increasedBleeding: selectedSymptoms.includes('Increased bleeding'),
          weakness: selectedSymptoms.includes('Weakness')
        }
      }
    ], nextMins);
  }, [activePatient, lossNum, hrNum, sbpNum, dbpNum, selectedSymptoms, currentTime]);

  // Dynamic Trajectory Risk TR_t (0-100) responsive to real-time inputs
  const dynamicTR = useMemo(() => {
    let score = 15; // baseline physiologic reserve

    // 1. Shock Index (HR / SBP)
    if (shockIndex >= 1.20) score += 38;
    else if (shockIndex >= 1.00) score += 30;
    else if (shockIndex >= 0.90) score += 22;
    else if (shockIndex >= 0.80) score += 12;

    // 2. Cumulative Blood Loss
    if (lossNum >= 1000) score += 38;
    else if (lossNum >= 500) score += 26;
    else if (lossNum >= 300) score += 16;
    else if (lossNum >= 150) score += 6;

    // 3. Pulse Pressure narrowing (SBP - DBP)
    if (pulsePressure <= 20) score += 18;
    else if (pulsePressure <= 30) score += 10;

    // 4. Systolic BP hypotension
    if (sbpNum <= 80) score += 25;
    else if (sbpNum <= 90) score += 18;
    else if (sbpNum <= 100) score += 10;

    // 5. Heart rate tachycardia
    if (hrNum >= 130) score += 20;
    else if (hrNum >= 110) score += 14;
    else if (hrNum >= 100) score += 8;

    // 6. Symptoms (Dizziness, Increased Bleeding, Weakness, etc.)
    score += selectedSymptoms.length * 6;

    // 7. Blend with Gradient Boosted Trajectory Model score if available
    const mlScore = liveValidation?.mlPrediction?.trajectoryScore;
    if (typeof mlScore === 'number' && !isNaN(mlScore)) {
      score = Math.round(score * 0.55 + mlScore * 0.45);
    }

    return Math.max(5, Math.min(100, score));
  }, [shockIndex, lossNum, pulsePressure, sbpNum, hrNum, selectedSymptoms, liveValidation]);

  // Escalation Debt Formula: ED_t = TR_t * (1 + lambda * D_t)
  const lambda = 0.015;
  const overdueDelayMinutes = activePatient?.escalationDebt?.totalMinutesOverdue || 11;
  const dynamicEscalationDebt = Math.round(dynamicTR * (1 + lambda * overdueDelayMinutes));

  // Dynamic Data Confidence Score (0-100) responsive to field completeness & physiological plausibility
  const dynamicConfidence = useMemo(() => {
    let score = 98;
    const flags: string[] = [];

    // 1. Missingness & Completeness
    if (!bloodLoss || bloodLoss.trim() === '') {
      score -= 25;
      flags.push('Missing blood loss');
    }
    if (!heartRate || heartRate.trim() === '') {
      score -= 20;
      flags.push('Missing heart rate');
    }
    if (!systolicBP || systolicBP.trim() === '') {
      score -= 20;
      flags.push('Missing systolic BP');
    }
    if (!diastolicBP || diastolicBP.trim() === '') {
      score -= 15;
      flags.push('Missing diastolic BP');
    }

    // 2. Physiological plausibility & consistency checks
    if (sbpNum > 0 && dbpNum > 0 && sbpNum <= dbpNum) {
      score -= 45;
      flags.push('Hemodynamic inconsistency: SBP ≤ DBP');
    }
    if (lossNum < 0) {
      score -= 35;
      flags.push('Negative blood loss');
    }
    if (hrNum < 35 || hrNum > 220) {
      score -= 20;
      flags.push('Extreme heart rate boundary');
    }
    if (sbpNum < 50 || sbpNum > 240) {
      score -= 20;
      flags.push('Extreme systolic boundary');
    }

    // 3. Blend with ML Data Confidence Engine if available
    const mlConfScore = liveValidation?.dataConfidence?.score;
    if (typeof mlConfScore === 'number' && !isNaN(mlConfScore) && mlConfScore > 0) {
      score = Math.round(score * 0.6 + mlConfScore * 0.4);
    }

    const clamped = Math.max(12, Math.min(100, score));
    const tier: 'HIGH' | 'MEDIUM' | 'LOW' | 'UNCERTAIN' =
      clamped >= 75 ? 'HIGH' : clamped >= 50 ? 'MEDIUM' : clamped >= 35 ? 'LOW' : 'UNCERTAIN';

    return {
      score: clamped,
      tier,
      flags
    };
  }, [bloodLoss, heartRate, systolicBP, diastolicBP, sbpNum, dbpNum, lossNum, hrNum, liveValidation]);

  const handleSaveObservation = (e: React.FormEvent) => {
    e.preventDefault();

    const mappedSymptoms: SymptomType[] = [];
    if (selectedSymptoms.includes('Dizziness')) mappedSymptoms.push('DIZZINESS');
    if (selectedSymptoms.includes('Increased bleeding')) mappedSymptoms.push('INCREASED_BLEEDING');
    if (selectedSymptoms.includes('Weakness')) mappedSymptoms.push('WEAKNESS_FATIGUE');
    if (selectedSymptoms.includes('Abdominal pain')) mappedSymptoms.push('ABDOMINAL_PAIN');
    if (selectedSymptoms.includes('Fainting / near-fainting')) mappedSymptoms.push('SYNCOPE_PRE_SYNCOPE');
    if (selectedSymptoms.includes('Pallor')) mappedSymptoms.push('PALLOR');
    if (selectedSymptoms.includes('Other')) mappedSymptoms.push('OTHER');

    const formattedLiveTime = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    addObservation(targetPatientId, {
      vitals: {
        systolicBP: sbpNum,
        diastolicBP: dbpNum,
        heartRate: hrNum,
        respiratoryRate: 18,
        oxygenSaturation: 97,
        temperature: 37.0,
        consciousness: 'ALERT'
      },
      bloodLoss: {
        measuredLossMl: lossNum,
        collectionMethod: 'CALIBRATED_DRAPE',
        cumulativeLossMl: lossNum,
        lossRateMlMin: lossVelocity,
        uterineTone: lossNum > 300 ? 'BOGGY_RELAXED' : 'FIRM_CONTRACTED',
        activeBleeding: selectedSymptoms.includes('Increased bleeding')
      },
      symptoms: mappedSymptoms,
      clinicalNotes: notes || `Observation recorded via live telemetry at ${formattedLiveTime}.`,
      recordedBy: nurseName || clinicianName || 'Sister S. Rao, RM'
    });

    setSelectedPatientId(targetPatientId);
    setSaveSuccess(true);
    setTimeout(() => {
      navigate('/command-center');
    }, 900);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ebf5fb] via-[#f3f8fd] to-[#ffffff] flex flex-col justify-between p-4 sm:p-6 lg:p-8 font-sans selection:bg-teal-500/20">
      
      {/* Top Header & Live Clinical Clock Widget */}
      <div className="w-full max-w-3xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/command-center')}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-slate-400" />
            <span>Command Center</span>
          </button>
          <span className="text-slate-300">/</span>
          <span className="text-xs font-bold text-teal-700">Bedside Observation Entry</span>
        </div>

        {/* Live Digital Clock & Shift Tracker */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white font-mono text-xs font-bold shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>LIVE CLOCK: {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 bg-white px-2.5 py-1 rounded-full border border-slate-200">
            <UserCheck className="w-3.5 h-3.5 text-teal-600" />
            <span>{nurseName || 'Sister S. Rao, RM'}</span>
          </div>
        </div>
      </div>

      {/* Main Form Container */}
      <div className="w-full max-w-3xl mx-auto my-4 space-y-4">
        
        {/* Attending Nurse & Ward Context Strip */}
        <div className="bg-gradient-to-r from-teal-50 via-sky-50 to-white border border-teal-200 rounded-xl p-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              EMR
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-teal-800 tracking-wider">
                Shift Midwife On-Duty · Live Telemetry
              </div>
              <div className="text-xs font-extrabold text-slate-800">
                {nurseName || 'Sister S. Rao, RM'} · <span className="text-teal-700">{userFacility || 'Maternal Triage & Recovery'}</span>
              </div>
            </div>
          </div>

          {/* Patient Selector */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-600">Select Patient:</label>
            <select
              value={targetPatientId}
              onChange={(e) => setTargetPatientId(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-teal-300 bg-white text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.id}) · {p.bedNumber || 'Bed'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Observation Entry White Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 p-6 sm:p-7 space-y-6">
          
          {/* Card Header with Badges */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700 flex-shrink-0">
                <Activity className="w-5 h-5 text-teal-600" />
              </div>
              <div className="text-left">
                <h3 className="text-base font-bold text-[#0e2a47] tracking-tight">
                  Bedside Physiological Observation
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time observation intake with automated ML trajectory verification
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                Bed: {activePatient?.bedNumber || 'LDR-04'} · {activePatient?.name}
              </span>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSaveObservation} className="space-y-6">
            
            {/* Section 1: Vital Signs Inputs */}
            <div className="space-y-3 text-left">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#0e2a47]">
                  1. Vital Signs & Quantified Blood Loss
                </h4>
                <span className="text-[11px] text-slate-400 font-medium">
                  Direct drape calibration & MEOWS
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                
                {/* Blood Loss */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Blood Loss (mL) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={bloodLoss}
                    onChange={(e) => setBloodLoss(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all font-mono font-bold"
                  />
                  <span className="text-[10px] text-slate-400">Calibrated drape</span>
                </div>

                {/* Heart Rate */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Heart Rate (bpm) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={heartRate}
                    onChange={(e) => setHeartRate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all font-mono font-bold"
                  />
                  <span className="text-[10px] text-slate-400">Normal: 60-90 bpm</span>
                </div>

                {/* Systolic BP */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Systolic BP (mmHg) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={systolicBP}
                    onChange={(e) => setSystolicBP(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all font-mono font-bold"
                  />
                  <span className="text-[10px] text-slate-400">Normal: 100-125</span>
                </div>

                {/* Diastolic BP */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Diastolic BP (mmHg) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={diastolicBP}
                    onChange={(e) => setDiastolicBP(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all font-mono font-bold"
                  />
                  <span className="text-[10px] text-slate-400">Normal: 60-80</span>
                </div>

              </div>
            </div>

            {/* Section 2: Real-Time Mathematical & ML Validation Panel */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-teal-600" />
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Real-Time Deterministic & ML Verification
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
                  Instantaneous Formula Validation
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs">
                {/* 1. Shock Index */}
                <div className={cn(
                  "p-2.5 rounded-lg border transition-all",
                  isShockElevated ? "bg-rose-50 border-rose-200 text-rose-800" : "bg-white border-slate-200 text-slate-700"
                )}>
                  <div className="text-[10px] font-semibold text-slate-500">Shock Index (HR/SBP)</div>
                  <div className="text-base font-extrabold font-mono mt-0.5 flex items-center justify-between">
                    <span>{shockIndex}</span>
                    <span className={cn(
                      "text-[9px] px-1 py-0.2 rounded font-sans uppercase font-bold",
                      isShockElevated ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-600"
                    )}>
                      {isShockElevated ? '≥ 0.90 HIGH' : 'Normal'}
                    </span>
                  </div>
                  <div className="text-[9px] text-slate-400 mt-0.5 font-mono">Cutoff: 0.90</div>
                </div>

                {/* 2. Pulse Pressure */}
                <div className={cn(
                  "p-2.5 rounded-lg border transition-all",
                  isNarrowPulsePressure ? "bg-amber-50 border-amber-200 text-amber-800" : "bg-white border-slate-200 text-slate-700"
                )}>
                  <div className="text-[10px] font-semibold text-slate-500">Pulse Pressure (ΔBP)</div>
                  <div className="text-base font-extrabold font-mono mt-0.5 flex items-center justify-between">
                    <span>{pulsePressure} <span className="text-[10px] font-normal">mmHg</span></span>
                    <span className={cn(
                      "text-[9px] px-1 py-0.2 rounded font-sans uppercase font-bold",
                      isNarrowPulsePressure ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"
                    )}>
                      {isNarrowPulsePressure ? 'Narrowing' : 'Normal'}
                    </span>
                  </div>
                  <div className="text-[9px] text-slate-400 mt-0.5 font-mono">MAP: {mapValue} mmHg</div>
                </div>

                {/* 3. Trajectory Risk (TR_t) */}
                <div className={cn(
                  "p-2.5 rounded-lg border transition-all",
                  dynamicTR >= 60 ? "bg-rose-50 border-rose-200 text-rose-800" :
                  dynamicTR >= 35 ? "bg-amber-50 border-amber-200 text-amber-800" :
                  "bg-emerald-50 border-emerald-200 text-emerald-800"
                )}>
                  <div className="text-[10px] font-semibold text-slate-500">Trajectory Risk (TR<sub>t</sub>)</div>
                  <div className="text-base font-extrabold font-mono mt-0.5 flex items-center justify-between">
                    <span>{dynamicTR} <span className="text-[10px] font-normal">/100</span></span>
                    <span className={cn(
                      "text-[9px] px-1 py-0.2 rounded font-sans uppercase font-bold",
                      dynamicTR >= 60 ? "bg-rose-100 text-rose-700" :
                      dynamicTR >= 35 ? "bg-amber-100 text-amber-800" :
                      "bg-emerald-100 text-emerald-700"
                    )}>
                      {dynamicTR >= 60 ? 'RED' : dynamicTR >= 35 ? 'AMBER' : 'GREEN'}
                    </span>
                  </div>
                  <div className="text-[9px] text-slate-400 mt-0.5">MEOWS + ML Vector</div>
                </div>

                {/* 4. Escalation Debt (ED_t) */}
                <div className={cn(
                  "p-2.5 rounded-lg border transition-all",
                  dynamicEscalationDebt >= 60 ? "bg-rose-50 border-rose-300 text-rose-800" :
                  dynamicEscalationDebt >= 35 ? "bg-amber-50 border-amber-300 text-amber-800" :
                  "bg-slate-50 border-slate-200 text-slate-700"
                )}>
                  <div className="text-[10px] font-semibold text-rose-600 flex items-center justify-between">
                    <span>Escalation Debt (ED<sub>t</sub>)</span>
                    <span className="text-[9px] font-mono text-slate-400">λ=0.015</span>
                  </div>
                  <div className="text-base font-extrabold font-mono mt-0.5 flex items-center justify-between">
                    <span>{dynamicEscalationDebt} ↑</span>
                    <span className={cn(
                      "text-[9px] px-1 py-0.2 rounded font-sans font-bold",
                      dynamicEscalationDebt >= 60 ? "bg-rose-200/80 text-rose-900" :
                      dynamicEscalationDebt >= 35 ? "bg-amber-200/80 text-amber-900" :
                      "bg-slate-200 text-slate-700"
                    )}>
                      {dynamicEscalationDebt >= 60 ? 'CRITICAL' : dynamicEscalationDebt >= 35 ? 'ELEVATED' : 'STABLE'}
                    </span>
                  </div>
                  <div className="text-[9px] text-slate-500 mt-0.5 font-mono">Delay D<sub>t</sub>: {overdueDelayMinutes}m</div>
                </div>

                {/* 5. Data Confidence (DC_t) */}
                <div className={cn(
                  "p-2.5 rounded-lg border transition-all",
                  dynamicConfidence.tier === 'HIGH' ? "bg-emerald-50 border-emerald-200 text-emerald-800" :
                  dynamicConfidence.tier === 'MEDIUM' ? "bg-amber-50 border-amber-200 text-amber-800" :
                  "bg-purple-50 border-purple-200 text-purple-800"
                )}>
                  <div className="text-[10px] font-semibold text-slate-500">Data Confidence</div>
                  <div className="text-base font-extrabold font-mono mt-0.5 flex items-center justify-between">
                    <span>{dynamicConfidence.score}%</span>
                    <span className={cn(
                      "text-[9px] px-1 py-0.2 rounded font-sans uppercase font-bold",
                      dynamicConfidence.tier === 'HIGH' ? "bg-emerald-100 text-emerald-700" :
                      dynamicConfidence.tier === 'MEDIUM' ? "bg-amber-100 text-amber-800" :
                      "bg-purple-100 text-purple-700"
                    )}>
                      {dynamicConfidence.tier}
                    </span>
                  </div>
                  <div className="text-[9px] text-slate-500 mt-0.5 truncate" title={dynamicConfidence.flags.join(', ') || 'Inputs verified'}>
                    {dynamicConfidence.flags.length > 0 ? dynamicConfidence.flags[0] : 'Inputs verified'}
                  </div>
                </div>

              </div>
            </div>

            {/* Section 3: Symptoms Checklist */}
            <div className="space-y-2.5 text-left">
              <h4 className="text-sm font-bold text-[#0e2a47]">
                2. Symptoms & Clinical Observations <span className="text-xs font-normal text-slate-500">(select all that apply)</span>
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {symptomsList.map((item) => {
                  const isChecked = selectedSymptoms.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      onClick={() => toggleSymptom(item.id)}
                      className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 select-none py-1 hover:text-slate-900"
                    >
                      <div
                        className={cn(
                          'w-4 h-4 rounded border flex items-center justify-center transition-all',
                          isChecked
                            ? 'bg-[#102a43] border-[#102a43] text-white'
                            : 'border-slate-300 bg-white'
                        )}
                      >
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span>{item.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Section 4: Notes */}
            <div className="space-y-1.5 text-left">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#0e2a47]">
                  3. Clinical Midwife Notes <span className="text-xs font-normal text-slate-500">(optional)</span>
                </h4>
                <span className="text-[11px] text-slate-400 font-mono">
                  {notes.length}/500
                </span>
              </div>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value.slice(0, 500))}
                rows={2}
                placeholder="Enter bimanual exam findings, fundal height, drape volume observations..."
                className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all resize-none"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-3 flex items-center justify-between border-t border-slate-100">
              <button
                type="button"
                onClick={() => navigate('/command-center')}
                className="px-5 py-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>

              <div className="flex items-center gap-3">
                {saveSuccess && (
                  <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                    <Check className="w-4 h-4" /> Observation Saved to EMR!
                  </span>
                )}
                <button
                  type="submit"
                  className="bg-[#102a43] hover:bg-[#0c1f35] active:bg-[#0a1829] text-white py-2.5 px-6 rounded-lg font-bold text-xs transition-all shadow-md shadow-slate-900/10 flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Observation & Recalculate Trajectory</span>
                </button>
              </div>
            </div>

          </form>

        </div>
      </div>

      {/* Footer */}
      <div className="w-full max-w-3xl mx-auto pt-3 text-center text-[11px] text-slate-400">
        Clinical Decision-Support Prototype · Calibrated Drape Intake · Live Postpartum Telemetry
      </div>

    </div>
  );
};
