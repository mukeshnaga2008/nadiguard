import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import { useUIStore } from '../stores/uiStore';
import {
  FileText,
  Printer,
  QrCode,
  ShieldCheck,
  Copy,
  Check,
  Download,
  ArrowRight,
  Ambulance,
  HeartPulse,
  Activity
} from 'lucide-react';
import { Button } from '../components/ui/Button';

export const ContinuityPassportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { patients, getPatientById } = usePatientStore();
  const { clinicianName } = useUIStore();

  const [copied, setCopied] = useState(false);

  const activeId = id || 'NG-024';
  const patient = getPatientById(activeId) || patients[0];
  const observations = patient?.observations || [];
  const latestObs = observations[observations.length - 1];

  const handlePrint = () => {
    window.print();
  };

  const handoverText = `
[NADIGUARD CONTINUITY PASSPORT - SBAR HANDOVER]
Patient ID: ${patient.id} | Name: ${patient.name} | Age: ${patient.age}y
Delivery Time: ${patient.deliveryTimestamp} (${patient.deliveryType})
Current State: ${patient.riskAssessment.tier} / ${patient.trajectory.trajectoryClass}
Data Confidence: ${patient.dataConfidence.verificationStatus} (${patient.dataConfidence.overallScore}%)

SITUATION:
Progressive occult postpartum deterioration. Shock Index: ${patient.riskAssessment.shockIndex.toFixed(2)}, BP: ${latestObs?.vitals.systolicBP}/${latestObs?.vitals.diastolicBP} mmHg, HR: ${latestObs?.vitals.heartRate} bpm, Cumulative Blood Loss: ${latestObs?.bloodLoss.cumulativeLossMl || 0} mL.

BACKGROUND:
Booking baseline BP: ${patient.baseline.bookingSBP}/${patient.baseline.bookingDBP} mmHg, HR: ${patient.baseline.bookingHR} bpm, Hb: ${patient.baseline.hemoglobinGdl} g/dL. Active 3rd stage management performed.

ASSESSMENT:
Primary driver: Blood-loss trajectory acceleration. Secondary driver: Compensatory HR drift. Response modifier: Reassessment delay.

RECOMMENDATION:
Immediate consultant obstetrician bedside reception, 2 units PRBC crossmatched, maintain large-bore IV crystalloid resuscitation.
Referral Clinician: ${clinicianName}
  `.trim();

  const handleCopyHandover = () => {
    navigator.clipboard.writeText(handoverText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportSummary = () => {
    const blob = new Blob([handoverText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NadiGuard_Passport_${patient.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* 1. Header & Quick Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-teal-400" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
              NADIGUARD CONTINUITY PASSPORT
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            “When the patient moves, the story should move with her.”
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={handlePrint}>
            <Printer className="w-3.5 h-3.5 mr-1" />
            <span>PRINT VIEW</span>
          </Button>

          <Button size="sm" variant="outline" onClick={handleCopyHandover}>
            {copied ? <Check className="w-3.5 h-3.5 mr-1 text-teal-400" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
            <span>{copied ? 'COPIED ✓' : 'COPY HANDOVER'}</span>
          </Button>

          <Button size="sm" variant="secondary" onClick={handleExportSummary}>
            <Download className="w-3.5 h-3.5 mr-1" />
            <span>EXPORT DEMO SUMMARY</span>
          </Button>
        </div>
      </div>

      {/* 2. Structured Printable Passport Document */}
      <div className="p-6 sm:p-8 rounded-2xl border border-slate-700 bg-slate-900/95 space-y-6 shadow-2xl print:bg-white print:text-black print:border-black">
        
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-teal-400 font-bold">
              OFFICIAL OBSTETRIC REFERRAL RECORD · NADIGUARD SYSTEM
            </div>
            <h2 className="text-xl font-extrabold text-slate-100 mt-0.5">
              {patient.name} · <span className="font-mono text-teal-300">{patient.id}</span>
            </h2>
            <div className="text-xs text-slate-400 font-mono mt-0.5">
              Age: {patient.age}y · G{patient.gravida}P{patient.para} · Bed {patient.bedNumber} ({patient.wardUnit}) · Delivered: {patient.deliveryTimestamp}
            </div>
          </div>

          {/* Status Badge & Synthetic QR */}
          <div className="flex items-center gap-3 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <QrCode className="w-10 h-10 text-teal-400" />
            <div className="font-mono text-left">
              <div className="text-[9px] text-slate-500 uppercase">OFFLINE PASSPORT QR</div>
              <div className="text-xs font-bold text-slate-200">NG-HASH-{patient.id}</div>
              <div className="text-[9px] text-teal-400 font-medium">Synthetic Verified Payload</div>
            </div>
          </div>
        </div>

        {/* Current State & Trajectory Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
          <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase">Current State</div>
            <div className="text-sm font-bold text-rose-400 mt-0.5">RED / RESPONSE-LAG</div>
          </div>

          <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase">Data Confidence</div>
            <div className="text-sm font-bold text-teal-400 mt-0.5">HIGH (92%)</div>
          </div>

          <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase">Shock Index</div>
            <div className="text-sm font-bold text-rose-400 mt-0.5">{patient.riskAssessment.shockIndex.toFixed(2)}</div>
          </div>

          <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase">Escalation Debt</div>
            <div className="text-sm font-bold text-rose-400 mt-0.5">84 ↑ (OVERDUE)</div>
          </div>
        </div>

        {/* Clinical Story Progression (The Numbers Over Time) */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
          <div className="text-xs font-bold uppercase text-slate-300 font-mono">
            CLINICAL STORY PROGRESSION:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
            <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">BLOOD LOSS:</span>
              <span className="text-rose-400 font-bold">80 → 190 → 310 → 430 mL</span>
            </div>
            <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">HEART RATE:</span>
              <span className="text-amber-400 font-bold">78 → 89 → 99 → 109 bpm</span>
            </div>
            <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">SYSTOLIC BP:</span>
              <span className="text-sky-400 font-bold">116 → 111 → 105 → 99 mmHg</span>
            </div>
          </div>
        </div>

        {/* Response Timeline Log */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
          <div className="text-xs font-bold uppercase text-slate-300 font-mono">
            DOCUMENTED RESPONSE TIMELINE:
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono">
            <div className="p-2 rounded bg-slate-900 border border-teal-500/30 text-teal-300">
              <div className="text-[9px] text-slate-400">ALERT:</div>
              <div className="font-bold">10:15</div>
            </div>
            <div className="p-2 rounded bg-slate-900 border border-teal-500/30 text-teal-300">
              <div className="text-[9px] text-slate-400">ACKNOWLEDGED:</div>
              <div className="font-bold">10:17</div>
            </div>
            <div className="p-2 rounded bg-slate-900 border border-rose-500/30 text-rose-300">
              <div className="text-[9px] text-slate-400">REASSESSMENT:</div>
              <div className="font-bold">10:31 (Delayed)</div>
            </div>
            <div className="p-2 rounded bg-slate-900 border border-teal-500/30 text-teal-300">
              <div className="text-[9px] text-slate-400">NOTIFICATION:</div>
              <div className="font-bold">10:33</div>
            </div>
            <div className="p-2 rounded bg-slate-900 border border-amber-500/30 text-amber-300">
              <div className="text-[9px] text-slate-400">REFERRAL:</div>
              <div className="font-bold">Pending Reception</div>
            </div>
          </div>
        </div>

        {/* What Changed Drivers */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
          <div className="font-bold uppercase text-slate-300 font-mono">
            WHAT CHANGED? CAUSAL EXPLAINABILITY:
          </div>
          <ul className="space-y-1 text-slate-300">
            <li><strong className="text-teal-400">Primary Driver:</strong> Blood-loss trajectory acceleration</li>
            <li><strong className="text-amber-400">Secondary Driver:</strong> Compensatory heart-rate drift (+31 bpm)</li>
            <li><strong className="text-rose-400">Response Modifier:</strong> Reassessment delay (+16 min past window)</li>
          </ul>
        </div>

        {/* Structured SBAR Section */}
        <div className="space-y-3 pt-2 border-t border-slate-800">
          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
            <span className="font-bold font-mono text-teal-400">[S] SITUATION:</span>
            <p className="text-slate-300">
              28yo G2P2 experiencing progressive occult deterioration following vaginal delivery. Shock Index crossed 1.0 threshold with narrowing pulse pressure.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
            <span className="font-bold font-mono text-teal-400">[B] BACKGROUND:</span>
            <p className="text-slate-300">
              Baseline booking BP 110/70, booking HR 74, booking Hb 11.8 g/dL. No prenatal hypertensive disorders. Active 3rd stage management given.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
            <span className="font-bold font-mono text-teal-400">[A] ASSESSMENT:</span>
            <p className="text-slate-300">
              Secondary postpartum atony with compensated hypovolemic shock. Current cumulative loss 680 mL; loss rate 14.7 mL/min.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
            <span className="font-bold font-mono text-teal-400">[R] RECOMMENDATION:</span>
            <p className="text-slate-300">
              Consultant Obstetrician immediate bedside reception, preparation for uterine balloon tamponade, and transfusion support.
            </p>
          </div>
        </div>

        {/* Sign-off Footer */}
        <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-slate-500">
          <div>Referring Clinician: <strong className="text-slate-300">{clinicianName}</strong></div>
          <div>Never encodes real personal health data (Synthetic Demo)</div>
          <div>Generated: {new Date().toLocaleTimeString()}</div>
        </div>

      </div>

    </div>
  );
};
