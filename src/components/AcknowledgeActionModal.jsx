import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  ShieldCheck, 
  Stethoscope, 
  AlertTriangle, 
  Clock, 
  ArrowRight,
  FileCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';

export function AcknowledgeActionModal({ isOpen, onClose, onConfirmExecution }) {
  const [selectedOrders, setSelectedOrders] = useState({
    oxytocin: true,
    txa: true,
    iv_fluids: true,
    massage: true,
    catheter: true
  });

  const [clinicianName, setClinicianName] = useState("Nurse Priya S. (Staff Midwife)");
  const [verifying, setVerifying] = useState(false);

  if (!isOpen) return null;

  const handleToggle = (key) => {
    setSelectedOrders(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleExecute = (e) => {
    e.preventDefault();
    setVerifying(true);

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });
    } catch (err) {
      // safe fallback if canvas not available
    }

    setTimeout(() => {
      setVerifying(false);
      onConfirmExecution({
        orders: selectedOrders,
        clinicianName,
        executedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      onClose();
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="bg-teal-900 text-white px-5 py-4 flex items-center justify-between border-b border-teal-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-800 text-teal-200 border border-teal-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Human-in-the-Loop Protocol Execution
              </h3>
              <p className="text-xs text-teal-200">
                Acknowledge Escalation Signal &amp; Order WHO Care Bundle
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-teal-300 hover:text-white hover:bg-teal-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleExecute} className="p-5 space-y-4">
          
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Closing the Escalation Debt Gap:</strong> Executing this protocol immediately halts further debt accumulation and marks care delivery as active in the hospital audit trail.
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Select Interventions Administered (WHO E-MOTIVE PPH Bundle):
            </h4>

            <div className="space-y-2">
              
              <label className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={selectedOrders.oxytocin}
                  onChange={() => handleToggle('oxytocin')}
                  className="mt-0.5 rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                <div className="text-xs">
                  <strong className="text-slate-900 block">Oxytocin 10 IU IV / IM</strong>
                  <span className="text-slate-500">First-line uterotonic for myometrial contraction</span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={selectedOrders.txa}
                  onChange={() => handleToggle('txa')}
                  className="mt-0.5 rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                <div className="text-xs">
                  <strong className="text-slate-900 block">Tranexamic Acid (TXA) 1g IV slow push</strong>
                  <span className="text-slate-500">Antifibrinolytic administered within 3 hours of birth</span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={selectedOrders.iv_fluids}
                  onChange={() => handleToggle('iv_fluids')}
                  className="mt-0.5 rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                <div className="text-xs">
                  <strong className="text-slate-900 block">IV Crystalloid Resuscitation (1000 mL Ringer Lactate)</strong>
                  <span className="text-slate-500">16-gauge wide bore cannula for rapid intravascular expansion</span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={selectedOrders.massage}
                  onChange={() => handleToggle('massage')}
                  className="mt-0.5 rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                <div className="text-xs">
                  <strong className="text-slate-900 block">Uterine Massage &amp; Bimanual Compression</strong>
                  <span className="text-slate-500">Immediate manual maneuver to evacuate intrauterine clots</span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={selectedOrders.catheter}
                  onChange={() => handleToggle('catheter')}
                  className="mt-0.5 rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                <div className="text-xs">
                  <strong className="text-slate-900 block">Foley Catheterization (Bladder Decompression)</strong>
                  <span className="text-slate-500">Facilitates uterine contraction and continuous urine output monitoring</span>
                </div>
              </label>

            </div>
          </div>

          {/* Clinician Signature Field */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Verifying Clinician / Midwife Signature
            </label>
            <input
              type="text"
              value={clinicianName}
              onChange={(e) => setClinicianName(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-200">
            <span className="text-[11px] text-slate-500">
              Logged to SDH Badlapur Maternity Registry
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={verifying}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{verifying ? 'Recording Execution...' : 'Verify & Execute Bundle'}</span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
}
