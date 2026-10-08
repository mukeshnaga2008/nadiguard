import React, { useState } from 'react';
import { 
  X, 
  FileText, 
  Share2, 
  Printer, 
  Check, 
  Truck, 
  Phone, 
  QrCode, 
  Clock, 
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { PATIENT_RECORD } from '../data/clinicalData';

export function SbarReferralModal({ isOpen, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const sbarText = `SBAR CLINICAL REFERRAL HANDOVER — NADIGUARD AI
FACILITY: Sub-District Hospital Badlapur (FRU)
REFERRAL TARGET: District Women's Hospital, Thane (Obstetric ICU)
PATIENT: ${PATIENT_RECORD.name} (${PATIENT_RECORD.age}y, ${PATIENT_RECORD.parity}) | MRN: ${PATIENT_RECORD.mrn}

[S] SITUATION:
26-year-old P2L2 at 6.5 hours post-spontaneous delivery presenting with acute secondary atonic postpartum hemorrhage trajectory and high Escalation Debt (84 units).

[B] BACKGROUND:
Delivered 04:15 AM. Placenta complete. Baseline Hb 9.8 g/dL. Uncomplicated labor (2nd stage 48m). No known drug allergies.

[A] ASSESSMENT:
Shock Index drifted from 0.64 to peak 1.21. Estimated ongoing blood loss >850 mL. 
Administered WHO E-MOTIVE bundle: Oxytocin 10 IU IV, Tranexamic Acid 1g IV, 1000mL RL bolus, uterine compression. Partial response; vitals stabilizing at HR 104, BP 100/64.

[R] RECOMMENDATION:
Urgent transfer to District Women's Hospital Thane.
Request: 2 units PRBC cross-matched, maternal ICU bed on standby, uterine balloon tamponade kit prepared.

TRANSPORT:
108 Advanced Life Support Ambulance dispatched. ETA 18 minutes.
Accompanying: Nurse Priya S.`;

  const handleCopy = () => {
    navigator.clipboard.writeText(sbarText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[92vh] overflow-y-auto">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 border border-teal-500/30 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Standardized SBAR Referral Packet
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-600/40">
                  ABDM / FHIR Compliant
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Sub-District Hospital Badlapur → District Women's Hospital Thane
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          
          {/* Ambulance Dispatch & Telemetry Bar */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Truck className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <strong className="text-emerald-950 block font-bold">108 Obstetric ALS Ambulance Dispatched</strong>
                <span className="text-emerald-800">
                  Vehicle #MH-04-AX-8812 · Driver: S. Jadhav · Continuous Telemetry Sync Active
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 font-mono text-emerald-900">
              <span className="flex items-center gap-1 font-semibold">
                <Clock className="w-3.5 h-3.5 text-emerald-700" />
                ETA: 18 min
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-200/80 font-bold text-[11px]">
                ICU Bed Reserved
              </span>
            </div>
          </div>

          {/* SBAR Section Grid */}
          <div className="space-y-3 font-sans">
            
            {/* S: Situation */}
            <div className="bg-slate-50 border-l-4 border-rose-500 rounded-r-lg p-3.5 border-y border-r border-slate-200">
              <div className="flex items-center gap-2 text-xs font-bold text-rose-900 uppercase tracking-wider mb-1">
                <span className="w-5 h-5 rounded-full bg-rose-200 text-rose-800 flex items-center justify-center font-mono">S</span>
                <span>Situation</span>
              </div>
              <p className="text-xs text-slate-800 leading-relaxed">
                <strong>Sunita Devi (26y, P2L2, MRN-884920)</strong> at 6.5 hours post-vaginal delivery with acute secondary atonic postpartum hemorrhage. 
                NadiGuard AI flagged progressive deterioration trajectory and high Escalation Debt (84 units).
              </p>
            </div>

            {/* B: Background */}
            <div className="bg-slate-50 border-l-4 border-amber-500 rounded-r-lg p-3.5 border-y border-r border-slate-200">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900 uppercase tracking-wider mb-1">
                <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center font-mono">B</span>
                <span>Background</span>
              </div>
              <p className="text-xs text-slate-800 leading-relaxed">
                Spontaneous delivery at 04:15 AM today. Placenta expelled complete. Baseline antenatal Hb: 9.8 g/dL (mild anemia). 
                Initial 3rd stage management completed. No known drug allergies.
              </p>
            </div>

            {/* A: Assessment */}
            <div className="bg-slate-50 border-l-4 border-teal-500 rounded-r-lg p-3.5 border-y border-r border-slate-200">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-900 uppercase tracking-wider mb-1">
                <span className="w-5 h-5 rounded-full bg-teal-200 text-teal-800 flex items-center justify-center font-mono">A</span>
                <span>Assessment</span>
              </div>
              <p className="text-xs text-slate-800 leading-relaxed">
                Shock Index peaked at <strong>1.21</strong> (HR 114, BP 94/60, MAP 71). Cumulative blood loss estimated at ~850 mL. 
                WHO E-MOTIVE bundle executed: Oxytocin 10 IU, Tranexamic Acid 1g IV, 1000mL RL bolus, bimanual compression. 
                Vitals improving to HR 104, BP 100/64, fundus firmer but requires continuous tertiary surveillance.
              </p>
            </div>

            {/* R: Recommendation */}
            <div className="bg-slate-50 border-l-4 border-blue-500 rounded-r-lg p-3.5 border-y border-r border-slate-200">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-900 uppercase tracking-wider mb-1">
                <span className="w-5 h-5 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center font-mono">R</span>
                <span>Recommendation</span>
              </div>
              <p className="text-xs text-slate-800 leading-relaxed">
                Immediate tertiary transfer for blood bank access (cross-match 2 units PRBC requested), maternal high-dependency bed, 
                and availability of intrauterine balloon tamponade (Bakri) or second-line surgical intervention if bleeding recurs.
              </p>
            </div>

          </div>

          {/* QR Code Handover & Sign-off Block */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 bg-white border border-slate-300 rounded-md p-1 flex items-center justify-center shadow-xs">
                <QrCode className="w-14 h-14 text-slate-800" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 block">Digital Bedside QR Handshake</span>
                <span className="text-[11px] text-slate-500 block">
                  Scan at receiving triage desk for instant FHIR trajectory sync
                </span>
                <span className="text-[10px] font-mono text-teal-700 font-semibold block mt-1">
                  Auth Token: NG-TRF-Thane-884920
                </span>
              </div>
            </div>

            <div className="text-right text-xs">
              <div className="text-slate-500">Referring Medical Officer:</div>
              <strong className="text-slate-900">Dr. A. Kulkarni, MBBS, DGO</strong>
              <div className="text-[11px] text-slate-400">Duty Obstetrician, SDH Badlapur</div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <span className="text-xs text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              WHO Postpartum Referral Guidelines Compliant
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied SBAR Text!' : 'Copy SBAR'}</span>
              </button>

              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-slate-600" />
                <span>Print Packet</span>
              </button>

              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition cursor-pointer shadow-xs"
              >
                Done
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
