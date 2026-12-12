import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import { useUIStore } from '../stores/uiStore';
import {
  FileText,
  Printer,
  QrCode,
  Copy,
  Check,
  Download,
  ArrowLeft,
  ArrowRight,
  HeartPulse,
  Activity,
  AlertTriangle,
  Clock,
  ShieldAlert
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis
} from 'recharts';

import { cn } from '../lib/utils';
import { evaluatePPHCriteria } from '../lib/pphCriteria';
import { getPatientTrajectoryProfile } from '../data/patientTrajectories';

export const ContinuityPassportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { patients, selectedPatientId, getPatientById } = usePatientStore();
  const { clinicianName, nurseName } = useUIStore();

  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const activeId = id || selectedPatientId || 'NG-024';
  const foundPatient = getPatientById(activeId) || patients.find((p) => p.id === activeId) || patients[0];
  
  const patient = foundPatient || {
    id: activeId,
    name: 'Aaradhya Varma',
    age: 28,
    para: 1,
    deliveryTimestamp: '14:15',
    deliveryType: 'VAGINAL_SPONTANEOUS',
    bedNumber: 'LDR-04',
    observations: [],
    baseline: { bookingSBP: 116, bookingDBP: 74, bookingHR: 78 }
  };

  const profile = getPatientTrajectoryProfile(patient, nurseName);

  const miniChartData = (profile?.chartData || []).map((d) => ({
    t: d.time,
    loss: d.bloodLoss,
    hr: d.hr,
    sbp: d.sbp,
    si: d.shockIndex
  }));

  const handoverText = `
[NADIGUARD CONTINUITY PASSPORT - SBAR HANDOVER]
Patient: ${patient?.id || activeId} (${patient?.name || 'Patient'}, ${patient?.age || 28}y, P${patient?.para || 1}L${patient?.para || 1})
Delivery: ${patient?.deliveryTimestamp || '14:15'} (${patient?.deliveryType?.replace(/_/g, ' ') || 'Vaginal Delivery'})
Postpartum: ${profile?.postpartumDuration || '45m postpartum'}
PPH Criteria Assessment: ${profile?.sbar?.pphCriteria || 'YES'}
Current State: ${profile?.tier || 'RED'} / ${profile?.tierLabel || 'Deteriorating trajectory'}
Situation: ${profile?.sbar?.situation || ''}
Background: ${profile?.sbar?.background || ''}
Assessment: ${profile?.sbar?.assessment || ''}
Recommendation: ${profile?.sbar?.recommendation || ''}
Data Confidence: ${profile?.confidenceTier || 'High'} (${profile?.confidencePct || 85}%)
Escalation Debt: ${profile?.escalationDebt || '0'}
Verified by: ${profile?.sbar?.verifiedRole || nurseName || clinicianName || 'Staff Midwife'}
Safety Notice: Clinical decision-support prototype • Synthetic simulation data • Clinician review required
  `.trim();

  const handleCopy = () => {
    navigator.clipboard.writeText(handoverText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    const blob = new Blob([handoverText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Continuity_Passport_${patient?.id || activeId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 text-left selection:bg-teal-500/20 max-w-5xl mx-auto">
      
      {/* Top Header & Step Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/protocol')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Back to Protocol Fidelity"
          >
            <ArrowLeft className="w-5 h-5 text-[#0e2a47]" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-[#0e2a47] tracking-tight">
              Continuity Passport
            </h2>
            <p className="text-xs text-slate-500 italic">
              “When two people cross, the story should move with her.”
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/simulation')}
          className="bg-[#102a43] hover:bg-[#0c1f35] text-white py-2 px-4 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
        >
          <span>Simulation Lab</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Grid matching Image 4 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* ========================================================= */}
        {/* COLUMN 1: PATIENT IDENTITY CARD */}
        {/* ========================================================= */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 font-bold font-mono text-sm shadow-xs">
              NG
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-slate-900 font-mono text-base">{patient?.id}</span>
                <span className={cn(
                  "px-1.5 py-0.2 rounded text-[9px] font-bold font-mono text-white uppercase",
                  profile?.tier === 'RED' ? "bg-rose-600" :
                  profile?.tier === 'AMBER' ? "bg-amber-500" :
                  profile?.tier === 'UNCERTAIN' ? "bg-purple-600" :
                  "bg-emerald-600"
                )}>
                  {profile?.tier || 'RED'}
                </span>
              </div>
              <div className={cn(
                "text-[11px] font-bold",
                profile?.tier === 'RED' ? "text-rose-600" :
                profile?.tier === 'AMBER' ? "text-amber-600" :
                profile?.tier === 'UNCERTAIN' ? "text-purple-600" :
                "text-emerald-600"
              )}>
                {profile?.tierLabel || 'Trajectory Review'}
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
            <div>
              <span className="text-slate-400 text-[11px]">Patient Name</span>
              <div className="font-semibold text-slate-800">{patient?.name}</div>
            </div>

            <div>
              <span className="text-slate-400 text-[11px]">Delivery Overview</span>
              <div className="font-semibold text-slate-800 font-mono">{patient?.deliveryTimestamp} · {patient?.deliveryType?.replace(/_/g, ' ')}</div>
            </div>

            <div>
              <span className="text-slate-400 text-[11px]">Postpartum Duration</span>
              <div className="font-semibold text-slate-800 font-mono">{profile?.postpartumDuration || '45m postpartum'}</div>
            </div>

            <div>
              <span className="text-slate-400 text-[11px]">Data Confidence</span>
              <div className="font-bold text-emerald-600">{profile?.confidenceTier || 'High'} ({profile?.confidencePct || 85}%)</div>
            </div>

            <div>
              <span className="text-slate-400 text-[11px]">PPH Criteria Assessment</span>
              <div className={cn(
                "font-extrabold font-mono text-xs px-2 py-0.5 rounded border mt-0.5 inline-block",
                profile?.sbar?.pphCriteria === 'YES' ? "text-rose-700 bg-rose-50 border-rose-200" :
                profile?.sbar?.pphCriteria === 'REVIEW' ? "text-amber-700 bg-amber-50 border-amber-200" :
                "text-emerald-700 bg-emerald-50 border-emerald-200"
              )}>
                {profile?.sbar?.pphCriteria || 'YES'} ({profile?.sbar?.pphCriteria === 'YES' ? 'Criteria Met' : profile?.sbar?.pphCriteria === 'REVIEW' ? 'Review Required' : 'Criteria Not Met'})
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* COLUMN 2: TRAJECTORY MINI-CHART */}
        {/* ========================================================= */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#0e2a47] uppercase font-mono">
              Trajectory
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">T+0 to T+90</span>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={miniChartData}>
                <XAxis dataKey="t" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <Line type="monotone" dataKey="loss" stroke="#e11d48" strokeWidth={2} dot={{ r: 2, fill: '#e11d48' }} />
                <Line type="monotone" dataKey="hr" stroke="#10b981" strokeWidth={2} dot={{ r: 2, fill: '#10b981' }} />
                <Line type="monotone" dataKey="sbp" stroke="#0ea5e9" strokeWidth={2} dot={{ r: 2, fill: '#0ea5e9' }} />
                <Line type="monotone" dataKey="si" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 2, fill: '#8b5cf6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-600 pt-1">
            <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-600" /> Blood Loss</div>
            <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Heart Rate</div>
            <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-sky-500" /> SBP</div>
            <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-purple-500" /> Shock Index</div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* COLUMN 3: HANDOVER SUMMARY & PENDING ACTIONS */}
        {/* ========================================================= */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-xs font-bold text-[#0e2a47] uppercase font-mono">
              Handover Summary
            </h3>
            <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 font-mono">
              SBAR FORMAT
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-start gap-2">
              <span className="font-bold text-slate-900 w-16 flex-shrink-0">Situation:</span>
              <span className="text-slate-600">{profile?.sbar?.situation}</span>
            </div>

            <div className="flex items-start gap-2">
              <span className="font-bold text-slate-900 w-16 flex-shrink-0">Background:</span>
              <span className="text-slate-600">{profile?.sbar?.background}</span>
            </div>

            <div className="flex items-start gap-2">
              <span className="font-bold text-slate-900 w-16 flex-shrink-0">Assessment:</span>
              <span className="text-slate-700 font-semibold">{profile?.sbar?.assessment}</span>
            </div>

            <div className="flex items-start gap-2">
              <span className="font-bold text-slate-900 w-16 flex-shrink-0">Plan:</span>
              <span className="text-slate-600">{profile?.sbar?.recommendation}</span>
            </div>
          </div>

          {/* Pending Alerts / Debt */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
            <div className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">
              Clinical Trajectory Indicators
            </div>
            <div className="flex items-center justify-between text-slate-700">
              <span>● Escalation Debt</span>
              <span className="font-mono text-[11px] font-bold text-rose-600">{profile?.escalationDebt || '0'}</span>
            </div>
            <div className="flex items-center justify-between text-slate-700">
              <span>● Attending Midwife</span>
              <span className="font-mono text-[11px] text-teal-800 font-bold">{profile?.sbar?.verifiedRole || nurseName || 'Staff Midwife'}</span>
            </div>
          </div>
        </div>

      </div>

      {/* ========================================================= */}
      {/* BOTTOM ACTION BAR MATCHING IMAGE 4 */}
      {/* ========================================================= */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-2 shadow-2xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span>Print View</span>
          </button>

          <button
            onClick={handleCopy}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-2 shadow-2xs transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
            <span>{copied ? 'Copied SBAR' : 'Copy Handover'}</span>
          </button>

          <button
            onClick={handleExport}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-2 shadow-2xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export Summary</span>
          </button>

          <button
            onClick={() => setShowQR(!showQR)}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-2 shadow-2xs transition-colors"
          >
            <QrCode className="w-3.5 h-3.5 text-slate-500" />
            <span>{showQR ? 'Hide QR' : 'Generate QR'}</span>
          </button>
        </div>

        <button
          onClick={() => navigate('/simulation')}
          className="bg-[#102a43] hover:bg-[#0c1f35] text-white py-2 px-5 rounded-lg text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
        >
          <span>Simulation Lab</span>
          <ArrowRight className="w-4 h-4" />
        </button>

      </div>

      {/* Synthetic QR Card if toggled */}
      {showQR && (
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-md flex items-center justify-between gap-4 max-w-sm">
          <div>
            <div className="text-xs font-bold text-slate-900">Synthetic QR Token</div>
            <div className="text-[11px] text-slate-500">Scan at receiving referral unit</div>
            <div className="font-mono text-[10px] text-teal-800 mt-1">TOKEN: NG-024-CONTINUITY-HASH</div>
          </div>
          <div className="w-20 h-20 bg-slate-100 border border-slate-300 rounded-lg flex items-center justify-center">
            <QrCode className="w-14 h-14 text-slate-800" />
          </div>
        </div>
      )}

      {/* Safety Notice */}
      <div className="text-[11px] text-slate-400 text-center font-mono py-1">
        Clinical decision-support prototype • Synthetic simulation data • Not clinically validated • Clinician review required
      </div>

    </div>
  );
};
