import React from 'react';
import { 
  User, 
  Baby, 
  Clock, 
  Heart, 
  Activity, 
  AlertTriangle, 
  ShieldAlert, 
  FileText, 
  CheckCircle2, 
  PlusCircle, 
  Flame,
  Stethoscope,
  Info,
  Calendar,
  Layers
} from 'lucide-react';
import { PATIENT_RECORD, HOURLY_TIMELINE } from '../data/clinicalData';
import { EscalationDebtVisualizer } from './EscalationDebtVisualizer';
import { TrajectoryChart } from './TrajectoryChart';
import { ExplainabilityCard } from './ExplainabilityCard';

export function PatientBedDetailView({ 
  currentDebt, 
  onOpenObservationModal, 
  onOpenAcknowledgeModal, 
  onOpenReferralModal,
  selectedTimelinePoint,
  onSelectTimelinePoint,
  isProtocolExecuted = false
}) {
  const currentObs = HOURLY_TIMELINE[selectedTimelinePoint] || HOURLY_TIMELINE[5];

  return (
    <div className="space-y-6">
      
      {/* Patient Clinical Profile Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100">
          
          {/* Patient Bio */}
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold shrink-0">
              <User className="w-6 h-6 text-slate-600" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                  {PATIENT_RECORD.name}
                </h2>
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {PATIENT_RECORD.mrn}
                </span>
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                  {PATIENT_RECORD.bed}
                </span>
                <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                  isProtocolExecuted 
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                    : 'bg-rose-100 text-rose-800 border border-rose-300 animate-pulse'
                }`}>
                  {isProtocolExecuted ? 'CARE BUNDLE ACTIVE (STABILIZING)' : 'TIER 2 ESCALATION ALERT'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
                <span>{PATIENT_RECORD.age} years old</span>
                <span>•</span>
                <span>{PATIENT_RECORD.parity}</span>
                <span>•</span>
                <span>Delivery: <strong>{PATIENT_RECORD.deliveryTime}</strong> ({PATIENT_RECORD.mode})</span>
                <span>•</span>
                <span>Postpartum: <strong className="text-slate-800">{PATIENT_RECORD.hoursPostpartum}</strong></span>
                <span>•</span>
                <span>Infant: {PATIENT_RECORD.babyWeight}</span>
              </div>
            </div>
          </div>

          {/* Quick Bedside Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenObservationModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5 text-teal-600" />
              <span>Log Bedside Vitals</span>
            </button>

            <button
              onClick={onOpenAcknowledgeModal}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold shadow-sm transition cursor-pointer ${
                isProtocolExecuted
                  ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                  : 'bg-teal-600 hover:bg-teal-700 text-white'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isProtocolExecuted ? 'Protocol Verified ✓' : 'Acknowledge & Execute Bundle'}</span>
            </button>

            <button
              onClick={onOpenReferralModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              <span>SBAR Handover</span>
            </button>
          </div>

        </div>

        {/* Real-time Vital Parameter Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3">
          
          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase font-mono block">Heart Rate</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className={`text-xl font-bold font-mono ${currentObs.hr > 100 ? 'text-rose-600' : 'text-slate-800'}`}>
                {currentObs.hr}
              </span>
              <span className="text-[11px] text-slate-500">bpm</span>
            </div>
            <span className="text-[10px] text-slate-400 block mt-0.5">Trend: ↑ +36 bpm</span>
          </div>

          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase font-mono block">Blood Pressure</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-bold font-mono text-slate-800">
                {currentObs.sbp}/{currentObs.dbp}
              </span>
              <span className="text-[11px] text-slate-500">mmHg</span>
            </div>
            <span className="text-[10px] text-slate-400 block mt-0.5">Pulse Press: {currentObs.sbp - currentObs.dbp} (Narrowed)</span>
          </div>

          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase font-mono block">Shock Index (HR/SBP)</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className={`text-xl font-black font-mono ${currentObs.shockIndex >= 1.0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {currentObs.shockIndex}
              </span>
            </div>
            <span className="text-[10px] text-rose-500 font-semibold block mt-0.5">
              {currentObs.shockIndex >= 1.0 ? 'Critical (≥1.00)' : 'Compensated'}
            </span>
          </div>

          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase font-mono block">Lochia Bleed Velocity</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-bold font-mono text-rose-700">
                {currentObs.lochiaPadsPerHour}
              </span>
              <span className="text-[11px] text-slate-500">pads/hr</span>
            </div>
            <span className="text-[10px] text-slate-400 block mt-0.5">Severe pad soak</span>
          </div>

          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase font-mono block">Uterine Tone</span>
            <span className="text-xs font-semibold text-rose-700 block mt-1 truncate">
              {currentObs.uterineTone}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Fundus above umbilicus</span>
          </div>

          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase font-mono block">Escalation Debt</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className={`text-xl font-black font-mono ${currentDebt > 40 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {currentDebt}
              </span>
              <span className="text-[11px] text-slate-500">units</span>
            </div>
            <span className="text-[10px] text-amber-700 font-semibold block mt-0.5">
              {currentDebt > 40 ? 'High Latency Gap' : 'Minimal Gap'}
            </span>
          </div>

        </div>
      </div>

      {/* Main Analysis Section: Unforgettable Escalation Debt & Trajectory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Visualizers (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Signature Feature: Escalation Debt Visualizer */}
          <EscalationDebtVisualizer 
            currentDebt={currentDebt}
            onActionClick={onOpenAcknowledgeModal}
          />

          {/* Longitudinal Multivariate Trajectory */}
          <TrajectoryChart 
            selectedPointIndex={selectedTimelinePoint}
            onSelectPoint={onSelectTimelinePoint}
          />
        </div>

        {/* Right Column: Decision Support & Clinical Guidelines (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <ExplainabilityCard 
            onAcknowledgeClick={onOpenAcknowledgeModal}
            onReferralClick={onOpenReferralModal}
          />
        </div>

      </div>

    </div>
  );
}
